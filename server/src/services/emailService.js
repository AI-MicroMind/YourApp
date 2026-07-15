/**
 * Pluggable Email Service
 * 
 * Auto-detects transport from .env:
 *   1. RESEND_API_KEY  → Resend (free: 100/day, no domain needed)
 *   2. SMTP_HOST       → Nodemailer SMTP (Gmail, SendGrid, any provider)
 *   3. (none)          → Console fallback (logs to terminal)
 * 
 * Usage:
 *   const { sendEmail } = require('../services/emailService');
 *   await sendEmail({
 *       to: 'user@example.com',
 *       subject: 'You are invited!',
 *       html: '<h1>Welcome</h1>',
 *       text: 'Welcome'         // optional plain-text fallback
 *   });
 */

let transport = null;
let transportName = 'console';

// ─── Lazy-initialize transport on first call ───────────────────────────────
async function getTransport() {
    if (transport) return transport;

    // Priority 1: Resend
    if (process.env.RESEND_API_KEY) {
        try {
            const { Resend } = require('resend');
            transport = new Resend(process.env.RESEND_API_KEY);
            transportName = 'resend';
            console.log('[Email] ✓ Using Resend transport');
            return transport;
        } catch (err) {
            console.warn('[Email] Resend package not installed — run: npm install resend');
        }
    }

    // Priority 2: SMTP (Nodemailer)
    if (process.env.SMTP_HOST) {
        try {
            const nodemailer = require('nodemailer');
            transport = nodemailer.createTransport({
                host: process.env.SMTP_HOST,
                port: parseInt(process.env.SMTP_PORT || '587', 10),
                secure: process.env.SMTP_SECURE === 'true',
                auth: {
                    user: process.env.SMTP_USER,
                    pass: process.env.SMTP_PASS
                }
            });
            transportName = 'smtp';
            console.log(`[Email] ✓ Using SMTP transport (${process.env.SMTP_HOST})`);
            return transport;
        } catch (err) {
            console.warn('[Email] Nodemailer not available — run: npm install nodemailer');
        }
    }

    // Priority 3: Console fallback
    transport = 'console';
    transportName = 'console';
    console.log('[Email] ⚠ No email provider configured — using console fallback');
    console.log('[Email]   To enable real emails, add RESEND_API_KEY or SMTP_HOST to .env');
    return transport;
}

// ─── Default sender ────────────────────────────────────────────────────────
function getDefaultFrom() {
    // User-configured sender takes priority
    if (process.env.EMAIL_FROM) return process.env.EMAIL_FROM;
    // Resend free tier uses their shared domain
    if (transportName === 'resend') return 'YourApp <onboarding@resend.dev>';
    // SMTP uses configured user
    if (transportName === 'smtp') return process.env.SMTP_USER || 'noreply@yourapp.com';
    // Console fallback
    return 'noreply@yourapp.com';
}

// ─── Send Email ────────────────────────────────────────────────────────────
/**
 * Send an email using the auto-detected transport.
 * 
 * @param {Object} options
 * @param {string} options.to        - Recipient email
 * @param {string} options.subject   - Email subject
 * @param {string} options.html      - HTML body
 * @param {string} [options.text]    - Plain-text fallback
 * @param {string} [options.from]    - Override sender (optional)
 * @returns {Object} { success, messageId, transport }
 */
async function sendEmail({ to, subject, html, text, from }) {
    const sender = from || getDefaultFrom();
    await getTransport();

    try {
        // ── Resend ──
        if (transportName === 'resend') {
            const result = await transport.emails.send({
                from: sender,
                to: Array.isArray(to) ? to : [to],
                subject,
                html,
                text
            });

            if (result.error) {
                console.error('[Email] Resend error:', result.error);
                return { success: false, error: result.error.message, transport: 'resend' };
            }

            console.log(`[Email] ✓ Sent via Resend to ${to} (id: ${result.data?.id})`);
            return { success: true, messageId: result.data?.id, transport: 'resend' };
        }

        // ── SMTP (Nodemailer) ──
        if (transportName === 'smtp') {
            const info = await transport.sendMail({
                from: sender,
                to,
                subject,
                html,
                text
            });

            console.log(`[Email] ✓ Sent via SMTP to ${to} (id: ${info.messageId})`);
            return { success: true, messageId: info.messageId, transport: 'smtp' };
        }

        // ── Console fallback ──
        console.log('─'.repeat(60));
        console.log(`[Email] 📧 EMAIL (console mode)`);
        console.log(`  From:    ${sender}`);
        console.log(`  To:      ${to}`);
        console.log(`  Subject: ${subject}`);
        console.log(`  Body:    ${text || '(HTML only — see logs)'}`);
        console.log('─'.repeat(60));
        return { success: true, messageId: 'console-' + Date.now(), transport: 'console' };

    } catch (error) {
        console.error(`[Email] Failed to send to ${to}:`, error.message);
        return { success: false, error: error.message, transport: transportName };
    }
}

/**
 * Check which transport is active.
 * Useful for UI hints (e.g., show "copy invite link" when in console mode).
 */
async function getTransportInfo() {
    await getTransport();
    return {
        transport: transportName,
        isRealEmail: transportName !== 'console',
        from: getDefaultFrom()
    };
}

module.exports = { sendEmail, getTransportInfo };
