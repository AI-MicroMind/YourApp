/**
 * Invite Email Template
 * 
 * Generates branded HTML + plain-text emails for team invitations.
 * Uses inline styles for maximum email client compatibility.
 */

/**
 * Build the invite email HTML and text content.
 * 
 * @param {Object} options
 * @param {string} options.inviteLink    - Full invite URL
 * @param {string} options.orgName       - Organization name
 * @param {string} options.role          - Assigned role (ADMIN, MEMBER, VIEWER)
 * @param {string} options.inviterName   - Name of person who sent the invite
 * @param {string} [options.appName]     - App name (defaults to env APP_NAME or 'YourApp')
 * @returns {{ subject: string, html: string, text: string }}
 */
function buildInviteEmail({ inviteLink, orgName, role, inviterName, appName }) {
    const app = appName || process.env.APP_NAME || 'YourApp';
    const roleLabel = role.charAt(0) + role.slice(1).toLowerCase();

    const subject = `You're invited to join ${orgName} on ${app}`;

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
                            <!-- Greeting -->
                            <h1 style="margin:0 0 8px; font-size:24px; font-weight:700; color:#FFFFFF;">
                                You're Invited! 🎉
                            </h1>
                            <p style="margin:0 0 32px; font-size:15px; color:rgba(255,255,255,0.7); line-height:1.6;">
                                <strong style="color:#E0AA3E;">${inviterName}</strong> has invited you to join 
                                <strong style="color:#FFFFFF;">${orgName}</strong> as a 
                                <strong style="color:#E0AA3E;">${roleLabel}</strong>.
                            </p>
                            
                            <!-- CTA Button -->
                            <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 32px;">
                                <tr>
                                    <td align="center" style="border-radius:10px; background:linear-gradient(135deg,#E0AA3E 0%,#F4C34B 100%);">
                                        <a href="${inviteLink}" target="_blank"
                                           style="display:inline-block; padding:14px 40px; font-size:16px; font-weight:600; color:#0A0A0A; text-decoration:none; border-radius:10px;">
                                            Accept Invitation
                                        </a>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Details card -->
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" 
                                   style="background-color:rgba(224,170,62,0.05); border:1px solid rgba(224,170,62,0.1); border-radius:10px; margin-bottom:32px;">
                                <tr>
                                    <td style="padding:20px;">
                                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="padding:4px 0; font-size:13px; color:rgba(255,255,255,0.5); width:100px;">Organization</td>
                                                <td style="padding:4px 0; font-size:13px; color:#FFFFFF; font-weight:500;">${orgName}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:4px 0; font-size:13px; color:rgba(255,255,255,0.5); width:100px;">Your Role</td>
                                                <td style="padding:4px 0; font-size:13px; color:#E0AA3E; font-weight:500;">${roleLabel}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:4px 0; font-size:13px; color:rgba(255,255,255,0.5); width:100px;">Invited by</td>
                                                <td style="padding:4px 0; font-size:13px; color:#FFFFFF; font-weight:500;">${inviterName}</td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Fallback link -->
                            <p style="margin:0 0 8px; font-size:12px; color:rgba(255,255,255,0.4);">
                                If the button doesn't work, copy and paste this link:
                            </p>
                            <p style="margin:0; font-size:12px; color:#E0AA3E; word-break:break-all;">
                                <a href="${inviteLink}" style="color:#E0AA3E; text-decoration:underline;">${inviteLink}</a>
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="padding:20px 40px; border-top:1px solid rgba(224,170,62,0.1); text-align:center;">
                            <p style="margin:0 0 4px; font-size:11px; color:rgba(255,255,255,0.3);">
                                This invitation expires in 7 days.
                            </p>
                            <p style="margin:0; font-size:11px; color:rgba(255,255,255,0.3);">
                                If you didn't expect this email, you can safely ignore it.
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
        `You're Invited to ${orgName}!`,
        '',
        `${inviterName} has invited you to join ${orgName} as a ${roleLabel}.`,
        '',
        `Accept your invitation here:`,
        inviteLink,
        '',
        `Organization: ${orgName}`,
        `Your Role: ${roleLabel}`,
        `Invited by: ${inviterName}`,
        '',
        `This invitation expires in 7 days.`,
        `If you didn't expect this email, you can safely ignore it.`,
        '',
        `© ${new Date().getFullYear()} ${app} — Powered by MicroMind`
    ].join('\n');

    return { subject, html, text };
}

module.exports = { buildInviteEmail };
