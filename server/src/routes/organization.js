/**
 * Organization Management Routes
 * 
 * All endpoints require authentication. organizationId is extracted from JWT.
 * Role-based access: OWNER > ADMIN > MEMBER > VIEWER
 */

const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const { authenticateJWT } = require('../sdk');
const { getPrisma } = require('../sdk/database/client');
const { getUsageStats, checkQuota } = require('../utils/subscriptionPlans');
const { getPresignedUrl } = require('../sdk/services/fileService');
const { validatePassword } = require('../sdk/validators/auth');

const prisma = getPrisma();

/**
 * Best-effort presign of an avatar S3 key. Returns a signed URL, or null if the
 * key is empty or S3/AWS is not configured (so member lists never fail on it).
 */
async function presignAvatar(key) {
    if (!key) return null;
    try {
        const { signedUrl } = await getPresignedUrl(key);
        return signedUrl;
    } catch {
        return null;
    }
}

// ============================================================================
// AUTH MIDDLEWARE — all organization routes require a valid JWT.
// ============================================================================

router.use(authenticateJWT);

/**
 * Helper: Get the current user's role in their organization.
 * Returns null if not a member.
 */
async function getUserOrgRole(userId, organizationId) {
    const membership = await prisma.organizationMember.findUnique({
        where: {
            organizationId_userId: { organizationId, userId }
        }
    });
    return membership?.role || null;
}

/**
 * Helper: Check if user has required role level.
 * OWNER > ADMIN > MEMBER > VIEWER
 */
function hasRoleLevel(userRole, requiredRole) {
    const levels = { VIEWER: 0, MEMBER: 1, ADMIN: 2, OWNER: 3 };
    return (levels[userRole] || 0) >= (levels[requiredRole] || 0);
}

// ============================================================================
// ORGANIZATION DETAILS
// ============================================================================

/**
 * GET /api/organization
 * 
 * Returns organization details + member count + subscription info.
 * Access: All members
 */
router.get('/', async (req, res) => {
    try {
        const { organizationId } = req.user;
        if (!organizationId) {
            return res.status(400).json({ error: 'No organization associated' });
        }

        const organization = await prisma.organization.findUnique({
            where: { id: organizationId },
            include: {
                subscription: true,
                _count: { select: { members: true } }
            }
        });

        if (!organization) {
            return res.status(404).json({ error: 'Organization not found' });
        }

        // Get current user's role
        const userRole = await getUserOrgRole(req.user.id, organizationId);

        return res.json({
            id: organization.id,
            name: organization.name,
            slug: organization.slug,
            logo: organization.logo,
            settings: organization.settings,
            memberCount: organization._count.members,
            subscription: organization.subscription ? {
                plan: organization.subscription.plan,
                status: organization.subscription.status,
                currentPeriodEnd: organization.subscription.currentPeriodEnd,
                cancelAtPeriodEnd: organization.subscription.cancelAtPeriodEnd
            } : null,
            userRole,
            createdAt: organization.createdAt
        });

    } catch (error) {
        console.error('[Organization] Get details error:', error);
        return res.status(500).json({ error: 'Failed to get organization details' });
    }
});

/**
 * PUT /api/organization
 * 
 * Update organization name, logo, or settings.
 * Access: OWNER, ADMIN
 */
router.put('/', async (req, res) => {
    try {
        const { organizationId } = req.user;
        const userRole = await getUserOrgRole(req.user.id, organizationId);

        if (!hasRoleLevel(userRole, 'ADMIN')) {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { name, logo, settings } = req.body;
        const updateData = {};

        if (name) {
            updateData.name = name;
            // Regenerate slug from new name
            const baseSlug = name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '');
            let slug = baseSlug;
            let suffix = 0;
            while (true) {
                const existing = await prisma.organization.findUnique({ where: { slug } });
                if (!existing || existing.id === organizationId) break;
                suffix++;
                slug = `${baseSlug}-${suffix}`;
            }
            updateData.slug = slug;
        }
        if (logo !== undefined) updateData.logo = logo;
        if (settings !== undefined) updateData.settings = settings;

        const updated = await prisma.organization.update({
            where: { id: organizationId },
            data: updateData
        });

        return res.json({
            id: updated.id,
            name: updated.name,
            slug: updated.slug,
            logo: updated.logo,
            settings: updated.settings
        });

    } catch (error) {
        console.error('[Organization] Update error:', error);
        return res.status(500).json({ error: 'Failed to update organization' });
    }
});

// ============================================================================
// TEAM MEMBERS
// ============================================================================

/**
 * GET /api/organization/members
 * 
 * List all organization members with their roles.
 * Access: All members
 */
router.get('/members', async (req, res) => {
    try {
        const { organizationId } = req.user;

        const members = await prisma.organizationMember.findMany({
            where: { organizationId },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        displayName: true,
                        phone: true,
                        region: true,
                        active: true,
                        twoFactorEnabled: true,
                        profilePictureUrl: true,
                        lastLoginAt: true
                    }
                }
            },
            orderBy: { createdAt: 'asc' }
        });

        return res.json(await Promise.all(members.map(async (m) => ({
            id: m.id,
            userId: m.userId,
            role: m.role,
            joinedAt: m.createdAt,
            user: {
                id: m.user.id,
                email: m.user.email,
                displayName: m.user.displayName,
                phone: m.user.phone,
                region: m.user.region,
                active: m.user.active,
                twoFactorEnabled: m.user.twoFactorEnabled,
                profilePictureUrl: await presignAvatar(m.user.profilePictureUrl),
                lastLoginAt: m.user.lastLoginAt
            }
        }))));

    } catch (error) {
        console.error('[Organization] List members error:', error);
        return res.status(500).json({ error: 'Failed to list members' });
    }
});

/**
 * PUT /api/organization/members/:id/role
 * 
 * Change a member's role.
 * Access: OWNER only (cannot demote yourself)
 */
router.put('/members/:id/role', async (req, res) => {
    try {
        const { organizationId } = req.user;
        const { id } = req.params;
        const { role } = req.body;

        const userRole = await getUserOrgRole(req.user.id, organizationId);
        if (!hasRoleLevel(userRole, 'OWNER')) {
            return res.status(403).json({ error: 'Owner access required' });
        }

        // Prevent changing own role
        const targetMember = await prisma.organizationMember.findUnique({
            where: { id }
        });

        if (!targetMember || targetMember.organizationId !== organizationId) {
            return res.status(404).json({ error: 'Member not found' });
        }

        if (targetMember.userId === req.user.id) {
            return res.status(400).json({ error: 'Cannot change your own role' });
        }

        // Validate role
        const validRoles = ['OWNER', 'ADMIN', 'MEMBER', 'VIEWER'];
        if (!validRoles.includes(role)) {
            return res.status(400).json({ error: `Invalid role. Must be one of: ${validRoles.join(', ')}` });
        }

        const updated = await prisma.organizationMember.update({
            where: { id },
            data: { role }
        });

        return res.json({ id: updated.id, role: updated.role, message: 'Role updated successfully' });

    } catch (error) {
        console.error('[Organization] Change role error:', error);
        return res.status(500).json({ error: 'Failed to change member role' });
    }
});

/**
 * DELETE /api/organization/members/:id
 * 
 * Remove a member from the organization.
 * Access: OWNER, ADMIN (cannot remove OWNER, cannot remove self)
 */
router.delete('/members/:id', async (req, res) => {
    try {
        const { organizationId } = req.user;
        const { id } = req.params;

        const userRole = await getUserOrgRole(req.user.id, organizationId);
        if (!hasRoleLevel(userRole, 'ADMIN')) {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const targetMember = await prisma.organizationMember.findUnique({
            where: { id },
            include: { user: { select: { email: true, displayName: true } } }
        });

        if (!targetMember || targetMember.organizationId !== organizationId) {
            return res.status(404).json({ error: 'Member not found' });
        }

        // Cannot remove yourself
        if (targetMember.userId === req.user.id) {
            return res.status(400).json({ error: 'Cannot remove yourself from the organization' });
        }

        // Cannot remove OWNER
        if (targetMember.role === 'OWNER') {
            return res.status(403).json({ error: 'Cannot remove the organization owner' });
        }

        await prisma.organizationMember.delete({ where: { id } });

        return res.json({ message: `${targetMember.user.displayName} has been removed` });

    } catch (error) {
        console.error('[Organization] Remove member error:', error);
        return res.status(500).json({ error: 'Failed to remove member' });
    }
});

// ============================================================================
// ADMIN USER LIFECYCLE (create / edit / reset password / status / 2FA)
// All endpoints: OWNER/ADMIN only, scoped to the caller's organization. The
// :id is an OrganizationMember id and is always verified to belong to the org.
// ============================================================================

/**
 * Helper: load a member of the caller's org by membership id, or null.
 */
async function getOrgMember(id, organizationId) {
    const member = await prisma.organizationMember.findUnique({
        where: { id },
        include: { user: true }
    });
    if (!member || member.organizationId !== organizationId) return null;
    return member;
}

/**
 * POST /api/organization/members
 *
 * Provision a brand-new user account AND add it to the caller's organization.
 * Email is the login identity (the template has no separate username).
 * Access: OWNER, ADMIN. Respects the member quota.
 */
router.post('/members', async (req, res) => {
    try {
        const { organizationId } = req.user;
        const userRole = await getUserOrgRole(req.user.id, organizationId);
        if (!hasRoleLevel(userRole, 'ADMIN')) {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { email, displayName, role, phone, region, password } = req.body;
        if (!email || !displayName) {
            return res.status(400).json({ error: 'Email and display name are required' });
        }

        const validRoles = ['ADMIN', 'MEMBER', 'VIEWER'];
        const orgRole = validRoles.includes(role) ? role : 'MEMBER';

        // Quota check (counts existing members)
        const quota = await checkQuota(prisma, organizationId, 'members');
        if (!quota.allowed) {
            return res.status(403).json({
                error: 'Member limit reached',
                message: `Your plan allows up to ${quota.limit} members. Please upgrade to add more.`
            });
        }

        // Email must be free — this flow provisions NEW accounts (use Invite to
        // add an existing account).
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            return res.status(409).json({ error: 'A user with this email already exists. Use Invite instead.' });
        }

        // Default password: email local-part + "12345678" (min 8). Returned to
        // the admin to share; the user should change it after first login.
        const localPart = (email.split('@')[0] || 'user').toLowerCase().replace(/[^a-z0-9]/g, '');
        const initialPassword = (password && password.length >= 8) ? password : `${localPart}12345678`;
        const passwordHash = await bcrypt.hash(initialPassword, 10);

        const created = await prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    email,
                    displayName,
                    passwordHash,
                    phone: phone || null,
                    region: region || null,
                    currentOrganizationId: organizationId
                }
            });
            const membership = await tx.organizationMember.create({
                data: { organizationId, userId: user.id, role: orgRole }
            });
            return { user, membership };
        });

        return res.status(201).json({
            id: created.membership.id,
            userId: created.user.id,
            role: created.membership.role,
            user: {
                id: created.user.id,
                email: created.user.email,
                displayName: created.user.displayName,
                phone: created.user.phone,
                region: created.user.region,
                active: created.user.active,
                twoFactorEnabled: created.user.twoFactorEnabled
            },
            initialPassword: (password && password.length >= 8) ? undefined : initialPassword,
            message: (password && password.length >= 8)
                ? `${displayName} has been added.`
                : `${displayName} created. Initial password: ${initialPassword}`
        });

    } catch (error) {
        console.error('[Organization] Create member error:', error);
        return res.status(500).json({ error: 'Failed to create user' });
    }
});

/**
 * PUT /api/organization/members/:id
 *
 * Edit a member's user details (displayName, email, phone, region).
 * Access: OWNER, ADMIN.
 */
router.put('/members/:id', async (req, res) => {
    try {
        const { organizationId } = req.user;
        const userRole = await getUserOrgRole(req.user.id, organizationId);
        if (!hasRoleLevel(userRole, 'ADMIN')) {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const member = await getOrgMember(req.params.id, organizationId);
        if (!member) return res.status(404).json({ error: 'Member not found' });

        const { displayName, email, phone, region } = req.body;
        const data = {};
        if (displayName !== undefined) data.displayName = displayName;
        if (phone !== undefined) data.phone = phone || null;
        if (region !== undefined) data.region = region || null;
        if (email !== undefined && email !== member.user.email) {
            const clash = await prisma.user.findUnique({ where: { email } });
            if (clash) return res.status(409).json({ error: 'Another user already uses this email' });
            data.email = email;
        }

        const updated = await prisma.user.update({ where: { id: member.userId }, data });

        return res.json({
            id: member.id,
            user: {
                id: updated.id,
                email: updated.email,
                displayName: updated.displayName,
                phone: updated.phone,
                region: updated.region,
                active: updated.active,
                twoFactorEnabled: updated.twoFactorEnabled
            },
            message: 'User updated'
        });

    } catch (error) {
        console.error('[Organization] Edit member error:', error);
        return res.status(500).json({ error: 'Failed to update user' });
    }
});

/**
 * POST /api/organization/members/:id/reset-password
 *
 * Set a member's password to a new value (admin-driven reset).
 * Access: OWNER, ADMIN. Cannot reset your own account here (use Change Password).
 */
router.post('/members/:id/reset-password', async (req, res) => {
    try {
        const { organizationId } = req.user;
        const userRole = await getUserOrgRole(req.user.id, organizationId);
        if (!hasRoleLevel(userRole, 'ADMIN')) {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const member = await getOrgMember(req.params.id, organizationId);
        if (!member) return res.status(404).json({ error: 'Member not found' });
        if (member.userId === req.user.id) {
            return res.status(400).json({ error: 'Use Change Password for your own account' });
        }

        const { newPassword } = req.body;
        const passwordCheck = validatePassword(newPassword);
        if (!passwordCheck.valid) {
            return res.status(400).json({ error: passwordCheck.error });
        }

        const passwordHash = await bcrypt.hash(newPassword, 10);
        await prisma.user.update({ where: { id: member.userId }, data: { passwordHash } });

        return res.json({ message: `Password reset for ${member.user.displayName}. Share the new password.` });

    } catch (error) {
        console.error('[Organization] Reset password error:', error);
        return res.status(500).json({ error: 'Failed to reset password' });
    }
});

/**
 * PUT /api/organization/members/:id/status
 *
 * Activate / deactivate a member's account (soft toggle of User.active).
 * Access: OWNER, ADMIN. Cannot deactivate yourself or the OWNER.
 */
router.put('/members/:id/status', async (req, res) => {
    try {
        const { organizationId } = req.user;
        const userRole = await getUserOrgRole(req.user.id, organizationId);
        if (!hasRoleLevel(userRole, 'ADMIN')) {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const member = await getOrgMember(req.params.id, organizationId);
        if (!member) return res.status(404).json({ error: 'Member not found' });
        if (member.userId === req.user.id) {
            return res.status(400).json({ error: 'Cannot change your own status' });
        }
        if (member.role === 'OWNER') {
            return res.status(403).json({ error: 'Cannot deactivate the organization owner' });
        }

        const { active } = req.body;
        const updated = await prisma.user.update({
            where: { id: member.userId },
            data: { active: Boolean(active) }
        });

        return res.json({
            id: member.id,
            active: updated.active,
            message: updated.active ? 'User reactivated' : 'User deactivated'
        });

    } catch (error) {
        console.error('[Organization] Set status error:', error);
        return res.status(500).json({ error: 'Failed to update status' });
    }
});

/**
 * PUT /api/organization/members/:id/toggle-2fa
 *
 * Force-enable or force-disable a member's 2FA. Disabling clears the secret;
 * forcing enable on a user with no secret yet just flags it (they complete
 * setup on next login via the Settings flow).
 * Access: OWNER, ADMIN.
 */
router.put('/members/:id/toggle-2fa', async (req, res) => {
    try {
        const { organizationId } = req.user;
        const userRole = await getUserOrgRole(req.user.id, organizationId);
        if (!hasRoleLevel(userRole, 'ADMIN')) {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const member = await getOrgMember(req.params.id, organizationId);
        if (!member) return res.status(404).json({ error: 'Member not found' });

        const { enabled } = req.body;
        const data = enabled
            ? { twoFactorEnabled: true }
            : { twoFactorEnabled: false, twoFactorSecret: null };
        const updated = await prisma.user.update({ where: { id: member.userId }, data });

        return res.json({
            id: member.id,
            twoFactorEnabled: updated.twoFactorEnabled,
            message: updated.twoFactorEnabled ? '2FA enabled for user' : '2FA disabled for user'
        });

    } catch (error) {
        console.error('[Organization] Toggle 2FA error:', error);
        return res.status(500).json({ error: 'Failed to toggle 2FA' });
    }
});

// ============================================================================
// INVITATIONS
// ============================================================================

/**
 * POST /api/organization/invite
 * 
 * Create an invitation, send invite email (or log to console if no provider).
 * Access: OWNER, ADMIN
 */
router.post('/invite', async (req, res) => {
    try {
        const { organizationId } = req.user;
        const { email, role } = req.body;

        const userRole = await getUserOrgRole(req.user.id, organizationId);
        if (!hasRoleLevel(userRole, 'ADMIN')) {
            return res.status(403).json({ error: 'Admin access required' });
        }

        if (!email) {
            return res.status(400).json({ error: 'Email is required' });
        }

        // Validate role
        const validRoles = ['ADMIN', 'MEMBER', 'VIEWER'];
        const inviteRole = validRoles.includes(role) ? role : 'MEMBER';

        // Check quota
        const quota = await checkQuota(prisma, organizationId, 'members');
        if (!quota.allowed) {
            return res.status(403).json({
                error: 'Member limit reached',
                message: `Your plan allows up to ${quota.limit} members. Please upgrade to add more.`
            });
        }

        // Check if user is already a member
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            const existingMembership = await prisma.organizationMember.findUnique({
                where: {
                    organizationId_userId: {
                        organizationId,
                        userId: existingUser.id
                    }
                }
            });
            if (existingMembership) {
                return res.status(409).json({ error: 'This user is already a member of your organization' });
            }
        }

        // Check for existing pending invitation
        const existingInvite = await prisma.invitation.findFirst({
            where: {
                organizationId,
                email,
                acceptedAt: null,
                expiresAt: { gt: new Date() }
            }
        });
        if (existingInvite) {
            return res.status(409).json({ error: 'A pending invitation already exists for this email' });
        }

        // Generate token and create invitation
        const token = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7); // 7 day expiry

        const invitation = await prisma.invitation.create({
            data: {
                organizationId,
                email,
                role: inviteRole,
                token,
                expiresAt,
                invitedBy: req.user.id
            }
        });

        // Build invite link
        const baseUrl = process.env.CLIENT_URL || 'http://localhost:5173';
        const inviteLink = `${baseUrl}/invite/${token}`;

        // ── Send invite email ──────────────────────────────────────────
        const { sendEmail } = require('../services/emailService');
        const { buildInviteEmail } = require('../templates/inviteEmail');

        // Get org name and inviter name for the email
        const org = await prisma.organization.findUnique({
            where: { id: organizationId },
            select: { name: true }
        });
        const inviter = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: { displayName: true, email: true }
        });

        const emailContent = buildInviteEmail({
            inviteLink,
            orgName: org?.name || 'Your Organization',
            role: inviteRole,
            inviterName: inviter?.displayName || inviter?.email || 'A team member'
        });

        const emailResult = await sendEmail({
            to: email,
            subject: emailContent.subject,
            html: emailContent.html,
            text: emailContent.text
        });
        // ────────────────────────────────────────────────────────────────

        return res.status(201).json({
            id: invitation.id,
            email: invitation.email,
            role: invitation.role,
            expiresAt: invitation.expiresAt,
            inviteLink,
            emailSent: emailResult.success,
            emailTransport: emailResult.transport,
            message: emailResult.success && emailResult.transport !== 'console'
                ? `Invitation emailed to ${email}.`
                : `Invitation created for ${email}. Share the invite link.`
        });

    } catch (error) {
        console.error('[Organization] Invite error:', error);
        return res.status(500).json({ error: 'Failed to create invitation' });
    }
});

/**
 * GET /api/organization/invitations
 * 
 * List pending invitations.
 * Access: OWNER, ADMIN
 */
router.get('/invitations', async (req, res) => {
    try {
        const { organizationId } = req.user;

        const userRole = await getUserOrgRole(req.user.id, organizationId);
        if (!hasRoleLevel(userRole, 'ADMIN')) {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const invitations = await prisma.invitation.findMany({
            where: {
                organizationId,
                acceptedAt: null
            },
            orderBy: { createdAt: 'desc' }
        });

        // Build invite links and mark expired
        const baseUrl = process.env.CLIENT_URL || 'http://localhost:5173';
        const now = new Date();

        return res.json(invitations.map(inv => ({
            id: inv.id,
            email: inv.email,
            role: inv.role,
            inviteLink: `${baseUrl}/invite/${inv.token}`,
            expiresAt: inv.expiresAt,
            expired: now > inv.expiresAt,
            createdAt: inv.createdAt
        })));

    } catch (error) {
        console.error('[Organization] List invitations error:', error);
        return res.status(500).json({ error: 'Failed to list invitations' });
    }
});

/**
 * DELETE /api/organization/invitations/:id
 * 
 * Revoke a pending invitation.
 * Access: OWNER, ADMIN
 */
router.delete('/invitations/:id', async (req, res) => {
    try {
        const { organizationId } = req.user;
        const { id } = req.params;

        const userRole = await getUserOrgRole(req.user.id, organizationId);
        if (!hasRoleLevel(userRole, 'ADMIN')) {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const invitation = await prisma.invitation.findUnique({ where: { id } });
        if (!invitation || invitation.organizationId !== organizationId) {
            return res.status(404).json({ error: 'Invitation not found' });
        }

        if (invitation.acceptedAt) {
            return res.status(400).json({ error: 'Cannot revoke an already-accepted invitation' });
        }

        await prisma.invitation.delete({ where: { id } });

        return res.json({ message: `Invitation to ${invitation.email} revoked` });

    } catch (error) {
        console.error('[Organization] Revoke invitation error:', error);
        return res.status(500).json({ error: 'Failed to revoke invitation' });
    }
});

// ============================================================================
// SUBSCRIPTION
// ============================================================================

/**
 * GET /api/organization/subscription
 * 
 * Returns subscription plan, usage stats, and limits.
 * Access: All members
 */
router.get('/subscription', async (req, res) => {
    try {
        const { organizationId } = req.user;

        if (!organizationId) {
            return res.status(400).json({ error: 'No organization associated' });
        }

        const subscription = await prisma.subscription.findUnique({
            where: { organizationId }
        });

        const usage = await getUsageStats(prisma, organizationId);

        return res.json({
            subscription: subscription ? {
                id: subscription.id,
                plan: subscription.plan,
                status: subscription.status,
                currentPeriodStart: subscription.currentPeriodStart,
                currentPeriodEnd: subscription.currentPeriodEnd,
                cancelAtPeriodEnd: subscription.cancelAtPeriodEnd
            } : null,
            usage
        });

    } catch (error) {
        console.error('[Organization] Get subscription error:', error);
        return res.status(500).json({ error: 'Failed to get subscription info' });
    }
});

module.exports = router;
