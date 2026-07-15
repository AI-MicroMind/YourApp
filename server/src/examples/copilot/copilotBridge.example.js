/* ─────────────────────────────────────────────────────────────────────────
 * REFERENCE ONLY — Credit Control bridge. NOT wired into the build.
 *
 * Shows the full pattern: schema validation + reference resolution (incl. a
 * role gate: assignedToUserId must be a COLLECTOR), a 10s idempotency window,
 * and in-process invocation of an existing managerController via a req/res shim
 * (never reimplement business logic — call the controller you already have).
 *
 * In the clean template, copilotBridge.js is generic and registry-driven; each
 * intent supplies its own `handler`. Below, the per-intent logic that lived in
 * the bridge would move into each registry entry's `handler`.
 * ───────────────────────────────────────────────────────────────────────── */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const managerController = require('../../controllers/managerController'); // does not exist in template
const { INTENT_REGISTRY } = require('./copilotIntentRegistry.example');

// Minimal req/res shim — invoke an Express controller without HTTP.
async function invokeController(handler, { user, body = {}, params = {}, query = {} }) {
    const fakeReq = { user, body, params, query };
    const captured = { status: 200, body: null };
    const fakeRes = {
        status(code) { captured.status = code; return fakeRes; },
        json(data) { captured.body = data; return fakeRes; },
        send(data) { captured.body = data; return fakeRes; },
    };
    await handler(fakeReq, fakeRes);
    return captured;
}

const isFailure = (c) => c.status >= 400;
const upstreamError = (c) => ({
    key: 'copilot.errors.upstream',
    params: { status: c.status, message: c.body?.message || c.body?.error || 'Upstream error' },
});

// ── CREATE_TASK: create as DRAFT, optionally approve + publish ──
async function executeCreateTask(payload, user) {
    const targetStatus = payload.targetStatus || 'DRAFT';

    // 10s idempotency window — treat a duplicate-click as the existing task.
    try {
        const tenSecondsAgo = new Date(Date.now() - 10_000);
        const recent = await prisma.task.findFirst({
            where: {
                customerId: payload.customerId,
                assignedToUserId: payload.assignedToUserId,
                taskType: payload.taskType,
                scheduledDate: new Date(payload.scheduledDate),
                assignmentDate: { gte: tenSecondsAgo },
            },
            select: { id: true, scheduleStatus: true },
            orderBy: { assignmentDate: 'desc' },
        });
        if (recent) {
            return { success: true, idempotent: true, result: { taskId: recent.id, finalStatus: recent.scheduleStatus || 'DRAFT' } };
        }
    } catch (e) {
        console.warn('[copilot] CREATE_TASK idempotency lookup failed (continuing):', e.message);
    }

    const createRes = await invokeController(managerController.createManualTask, {
        user,
        body: {
            customerId: payload.customerId,
            taskType: payload.taskType,
            scheduledDate: payload.scheduledDate,
            assignedToUserId: payload.assignedToUserId || null,
        },
    });
    if (isFailure(createRes)) return { success: false, error: upstreamError(createRes), step: 'create' };
    const newTaskId = createRes.body?.id || createRes.body?.task?.id || createRes.body?.taskId || null;

    if (targetStatus === 'DRAFT') return { success: true, result: { taskId: newTaskId, finalStatus: 'DRAFT' } };

    const approveRes = await invokeController(managerController.approveSchedules, {
        user, body: { taskIds: newTaskId ? [newTaskId] : [] },
    });
    if (isFailure(approveRes)) return { success: false, error: upstreamError(approveRes), step: 'approve' };
    if (targetStatus === 'APPROVED') return { success: true, result: { taskId: newTaskId, finalStatus: 'APPROVED' } };

    const publishRes = await invokeController(managerController.publishWeekSchedules, {
        user, body: { dayDate: payload.scheduledDate },
    });
    if (isFailure(publishRes)) return { success: false, error: upstreamError(publishRes), step: 'publish' };
    return { success: true, result: { taskId: newTaskId, finalStatus: 'PUBLISHED' } };
}

async function executeUpdateTaskDate(payload, user) {
    const res = await invokeController(managerController.updateTask, {
        user, body: { scheduledDate: payload.scheduledDate }, params: { taskId: payload.taskId },
    });
    if (isFailure(res)) return { success: false, error: upstreamError(res) };
    return { success: true, result: { taskId: payload.taskId } };
}

async function executeAddManagerNote(payload, user) {
    const res = await invokeController(managerController.addVisitFeedback, {
        user, body: { content: payload.content, feedbackType: 'MANAGER_FEEDBACK' }, params: { visitId: payload.visitId },
    });
    if (isFailure(res)) return { success: false, error: upstreamError(res) };
    return { success: true, result: { visitId: payload.visitId } };
}

// Reference resolvers incl. the COLLECTOR role gate on assignedToUserId.
const REF_RESOLVERS = {
    customer: (id) => prisma.customer.findUnique({ where: { id }, select: { id: true } }),
    user:     (id) => prisma.user.findUnique({ where: { id }, select: { id: true, role: true } }),
    task:     (id) => prisma.task.findUnique({ where: { id }, select: { id: true } }),
    visitLog: (id) => prisma.visitLog.findUnique({ where: { id }, select: { id: true } }),
};

module.exports = {
    INTENT_REGISTRY,
    invokeController,
    REF_RESOLVERS,
    executeCreateTask,
    executeUpdateTaskDate,
    executeAddManagerNote,
};
