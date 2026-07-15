/**
 * Password Reset Email Template
 * 
 * Generates branded HTML + plain-text emails for password reset requests.
 * Uses inline styles for maximum email client compatibility.
 * Matches the Executive Gold design system used in inviteEmail.js.
 */

/**
 * Build the password reset email HTML and text content.
 * 
 * @param {Object} options
 * @param {string} options.resetLink     - Full reset URL with token
 * @param {string} options.userName      - User's display name or email
 * @param {string} [options.appName]     - App name (defaults to env APP_NAME or 'YourApp')
 * @param {number} [options.expiryMinutes] - Token expiry in minutes (default: 60)
 * @returns {{ subject: string, html: string, text: string }}
 */
function buildResetEmail({ resetLink, userName, appName, expiryMinutes = 60 }) {
    const app = appName || process.env.APP_NAME || 'YourApp';
    const expiryLabel = expiryMinutes >= 60 ? `${expiryMinutes / 60} hour${expiryMinutes > 60 ? 's' : ''}` : `${expiryMinutes} minutes`;

    const subject = `Reset your ${app} password`;

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${subject}</title>
</head>
<body style="margin:0; padding:0; background-color:#0A0A0A; font-family:'Inter','Segoe UI',Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#0A0A0A; padding:40px 20px;">
        <tr>
            <td align="center">
                <table role="presentation" width="560" cellpadding="0" cellspacing="0" 
                       style="background-color:#141414; border:1px solid rgba(224,170,62,0.15); border-radius:16px; overflow:hidden;">
                    
                    <!-- Header -->
                    <tr>
                        <td style="padding:32px 40px 24px; border-bottom:1px solid rgba(224,170,62,0.1);">
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td>
                                        <span style="font-size:20px; font-weight:700; color:#E0AA3E;">${app}</span>
                                        <span style="font-size:12px; color:rgba(255,255,255,0.4); margin-left:8px;">by MicroMind</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    
                    <!-- Body -->
                    <tr>
                        <td style="padding:40px;">
                            <!-- Icon -->
                            <div style="text-align:center; margin-bottom:24px;">
                                <div style="display:inline-block; width:64px; height:64px; border-radius:50%; background:rgba(224,170,62,0.1); border:2px solid rgba(224,170,62,0.2); line-height:64px; font-size:28px;">
                                    🔐
                                </div>
                            </div>
                            
                            <!-- Greeting -->
                            <h1 style="margin:0 0 8px; font-size:24px; font-weight:700; color:#FFFFFF; text-align:center;">
                                Reset Your Password
                            </h1>
                            <p style="margin:0 0 32px; font-size:15px; color:rgba(255,255,255,0.7); line-height:1.6; text-align:center;">
                                Hi <strong style="color:#FFFFFF;">${userName}</strong>, we received a request to reset your password. 
                                Click the button below to choose a new one.
                            </p>
                            
                            <!-- CTA Button -->
                            <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 32px;">
                                <tr>
                                    <td align="center" style="border-radius:10px; background:linear-gradient(135deg,#E0AA3E 0%,#F4C34B 100%);">
                                        <a href="${resetLink}" target="_blank"
                                           style="display:inline-block; padding:14px 40px; font-size:16px; font-weight:600; color:#0A0A0A; text-decoration:none; border-radius:10px;">
                                            Reset Password
                                        </a>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Expiry warning -->
                            <div style="background-color:rgba(234,179,8,0.08); border:1px solid rgba(234,179,8,0.15); border-radius:10px; padding:16px 20px; margin-bottom:32px;">
                                <p style="margin:0; font-size:13px; color:rgba(255,255,255,0.6); line-height:1.5;">
                                    ⏱ This link expires in <strong style="color:#E0AA3E;">${expiryLabel}</strong>. 
                                    After that, you'll need to request a new reset.
                                </p>
                            </div>
                            
                            <!-- Security note -->
                            <div style="background-color:rgba(220,38,38,0.05); border:1px solid rgba(220,38,38,0.1); border-radius:10px; padding:16px 20px; margin-bottom:32px;">
                                <p style="margin:0; font-size:13px; color:rgba(255,255,255,0.5); line-height:1.5;">
                                    🛡️ <strong style="color:rgba(255,255,255,0.7);">Didn't request this?</strong> 
                                    If you didn't request a password reset, you can safely ignore this email. 
                                    Your password will remain unchanged.
                                </p>
                            </div>
                            
                            <!-- Fallback link -->
                            <p style="margin:0 0 8px; font-size:12px; color:rgba(255,255,255,0.4);">
                                If the button doesn't work, copy and paste this link:
                            </p>
                            <p style="margin:0; font-size:12px; color:#E0AA3E; word-break:break-all;">
                                <a href="${resetLink}" style="color:#E0AA3E; text-decoration:underline;">${resetLink}</a>
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="padding:20px 40px; border-top:1px solid rgba(224,170,62,0.1); text-align:center;">
                            <p style="margin:0 0 4px; font-size:11px; color:rgba(255,255,255,0.3);">
                                This is an automated security email from ${app}.
                            </p>
                            <p style="margin:0; font-size:11px; color:rgba(255,255,255,0.3);">
                                If you didn't request this, no action is needed.
                            </p>
                        </td>
                    </tr>
                    
                </table>
                
                <!-- Below-card footer -->
                <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="margin-top:24px;">
                    <tr>
                        <td align="center">
                            <p style="margin:0; font-size:11px; color:rgba(255,255,255,0.2);">
                                © ${new Date().getFullYear()} ${app} — Powered by MicroMind
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`.trim();

    const text = [
        `Reset Your ${app} Password`,
        '',
        `Hi ${userName},`,
        '',
        `We received a request to reset your password.`,
        `Click the link below to choose a new one:`,
        '',
        resetLink,
        '',
        `This link expires in ${expiryLabel}.`,
        '',
        `If you didn't request this, you can safely ignore this email.`,
        `Your password will remain unchanged.`,
        '',
        `© ${new Date().getFullYear()} ${app} — Powered by MicroMind`
    ].join('\n');

    return { subject, html, text };
}

module.exports = { buildResetEmail };
