/**
 * Plan Request Email Template
 * 
 * Branded HTML email sent to the app owner when a prospect requests
 * a paid plan (PRO or ENTERPRISE). Uses Executive Gold design.
 */

function buildPlanRequestEmail({ requesterName, requesterEmail, organizationName, planName, planPrice, billingPeriod, companySize, phone, appName = 'YouApp', adminUrl }) {
    const subject = `🔔 New ${planName} Plan Request — ${organizationName}`;

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #0A0A0A; font-family: 'Inter', 'Segoe UI', Arial, sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #0A0A0A;">
        <tr>
            <td align="center" style="padding: 40px 20px;">
                <table role="presentation" width="580" cellpadding="0" cellspacing="0" style="background-color: #141414; border: 1px solid rgba(224, 170, 62, 0.15); border-radius: 12px; overflow: hidden;">
                    <!-- Header -->
                    <tr>
                        <td style="background: linear-gradient(135deg, rgba(224, 170, 62, 0.12) 0%, rgba(20, 20, 20, 1) 100%); padding: 32px 40px; border-bottom: 1px solid rgba(224, 170, 62, 0.1);">
                            <h1 style="margin: 0; font-size: 20px; font-weight: 700; color: #E0AA3E;">
                                New Plan Request
                            </h1>
                            <p style="margin: 6px 0 0; font-size: 13px; color: rgba(255,255,255,0.5);">
                                ${appName} — Subscription Management
                            </p>
                        </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                        <td style="padding: 32px 40px;">
                            <!-- Alert -->
                            <div style="padding: 16px 20px; background-color: rgba(224, 170, 62, 0.06); border: 1px solid rgba(224, 170, 62, 0.15); border-radius: 8px; margin-bottom: 24px;">
                                <p style="margin: 0; font-size: 14px; color: #F2F3EC; line-height: 1.6;">
                                    <strong>${requesterName}</strong> has requested the <strong style="color: #E0AA3E;">${planName}</strong> plan for their organization.
                                </p>
                            </div>

                            <!-- Details Table -->
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                                <tr>
                                    <td style="padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.06); font-size: 13px; color: rgba(255,255,255,0.4); width: 140px;">Name</td>
                                    <td style="padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.06); font-size: 14px; color: #F2F3EC; font-weight: 500;">${requesterName}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.06); font-size: 13px; color: rgba(255,255,255,0.4);">Email</td>
                                    <td style="padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.06); font-size: 14px; color: #F2F3EC;"><a href="mailto:${requesterEmail}" style="color: #E0AA3E; text-decoration: none;">${requesterEmail}</a></td>
                                </tr>
                                <tr>
                                    <td style="padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.06); font-size: 13px; color: rgba(255,255,255,0.4);">Organization</td>
                                    <td style="padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.06); font-size: 14px; color: #F2F3EC; font-weight: 500;">${organizationName}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.06); font-size: 13px; color: rgba(255,255,255,0.4);">Requested Plan</td>
                                    <td style="padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.06); font-size: 14px; color: #E0AA3E; font-weight: 600;">${planName} — $${planPrice}/${billingPeriod || 'mo'}</td>
                                </tr>
                                ${companySize ? `
                                <tr>
                                    <td style="padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.06); font-size: 13px; color: rgba(255,255,255,0.4);">Company Size</td>
                                    <td style="padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.06); font-size: 14px; color: #F2F3EC;">${companySize}</td>
                                </tr>` : ''}
                                ${phone ? `
                                <tr>
                                    <td style="padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.06); font-size: 13px; color: rgba(255,255,255,0.4);">Phone</td>
                                    <td style="padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.06); font-size: 14px; color: #F2F3EC;">${phone}</td>
                                </tr>` : ''}
                            </table>

                            <!-- CTA -->
                            ${adminUrl ? `
                            <div style="text-align: center; margin: 28px 0;">
                                <a href="${adminUrl}" style="display: inline-block; padding: 12px 32px; background: linear-gradient(135deg, #E0AA3E 0%, #F4C34B 100%); color: #0A0A0A; font-size: 14px; font-weight: 600; text-decoration: none; border-radius: 8px;">
                                    Manage in Admin Panel →
                                </a>
                            </div>` : ''}

                            <!-- Next Steps -->
                            <div style="padding: 16px 20px; background-color: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 8px;">
                                <p style="margin: 0 0 8px; font-size: 13px; font-weight: 600; color: rgba(255,255,255,0.6);">NEXT STEPS</p>
                                <ol style="margin: 0; padding-left: 20px; font-size: 13px; color: rgba(255,255,255,0.5); line-height: 1.8;">
                                    <li>Review the request details above</li>
                                    <li>Contact the requester to discuss their needs</li>
                                    <li>Activate their plan from the admin panel</li>
                                </ol>
                            </div>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="padding: 20px 40px; border-top: 1px solid rgba(255,255,255,0.06); text-align: center;">
                            <p style="margin: 0; font-size: 12px; color: rgba(255,255,255,0.3);">
                                This is an automated notification from ${appName}. Do not reply to this email.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;

    const text = `New ${planName} Plan Request — ${organizationName}

${requesterName} has requested the ${planName} plan.

Details:
- Name: ${requesterName}
- Email: ${requesterEmail}
- Organization: ${organizationName}
- Requested Plan: ${planName} — $${planPrice}/${billingPeriod || 'mo'}
${companySize ? `- Company Size: ${companySize}\n` : ''}${phone ? `- Phone: ${phone}\n` : ''}
Next Steps:
1. Review the request details above
2. Contact the requester to discuss their needs
3. Activate their plan from the admin panel
${adminUrl ? `\nAdmin Panel: ${adminUrl}` : ''}

This is an automated notification from ${appName}.`;

    return { subject, html, text };
}

module.exports = { buildPlanRequestEmail };
