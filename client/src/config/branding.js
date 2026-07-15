/**
 * ───────────────────────────────────────────────────────────────────────────
 *  BRANDING CONFIG — single source of truth for app identity & contacts.
 * ───────────────────────────────────────────────────────────────────────────
 *
 *  Everything user-facing that identifies YOUR company lives here: the app
 *  name shown while loading, and the contact/social links rendered on the
 *  Campus page. Fill these in for your app — empty strings hide the item.
 *
 *  `node scripts/init-app.js` sets appName automatically when you start a new
 *  app from the template; the contact fields are yours to complete.
 */
export const branding = {
    appName: 'YourApp',
    tagline: 'Business Suite',
    logoPath: '/assets/logo.png',

    // Contact block (Campus page). Empty string hides the row.
    supportEmail: '',
    websiteUrl: '',
    websiteLabel: '',
    communityUrl: '',       // e.g. your Discord/Slack invite link

    // Social links (Campus page). Empty string shows "coming soon".
    socials: {
        linkedin: '',
        facebook: '',
        youtube: '',
        x: '',
    },
};

export default branding;
