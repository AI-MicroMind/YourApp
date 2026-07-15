/**
 * YourApp by MicroMind — docs synchronizer (zero dependencies)
 *
 * The in-app Documentation viewer (client/src/pages/DocsViewer.jsx) serves
 * markdown from client/public/docs/. Most of those files are COPIES of the
 * root-level docs; this script keeps them in sync so they can't drift.
 *
 *   node scripts/sync-docs.js          copy root docs → client/public/docs
 *   node scripts/sync-docs.js --check  exit 1 if any copy differs (no writes)
 *
 * Files listed in PUBLIC_ONLY exist solely in client/public/docs (their
 * source of truth is there) and are never touched.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DEST = path.join(ROOT, 'client', 'public', 'docs');

// Root file → in-app copy (same basename).
const SYNCED = [
    'AI_AGENTS_GUIDE.md',
    'BACKEND_SDK_AGENTS_GUIDE.md',
    'BRANDING.md',
    'DEPLOYMENT.md',
    'DEPLOYMENT_INSTRUCTIONS.md',
    'EXAMPLE_APP_CREDIT_CONTROL.md',
    'EXAMPLE_APP_ORDER_CYCLE.md',
    'EXAMPLE_APP_OTAX.md',
    'EXAMPLE_INTEGRATION_ORACLE_EBS.md',
    'QUICK_START.md',
    'README.md',
    'SAAS.md',
    'SETUP.md',
    'V4_SDK_REFERENCE.md',
];

// Source of truth lives in client/public/docs — listed for completeness.
const PUBLIC_ONLY = [
    'EXAMPLE_APP_TEAMSYNC.md',
    'EXTENDING_YOUR_APP.md',
    'SALES_FLYERS.md',
    'WEBSITE_AND_MARKETING.md',
];

const checkOnly = process.argv.includes('--check');
let drifted = 0;
let missing = 0;

for (const name of SYNCED) {
    const src = path.join(ROOT, name);
    const dst = path.join(DEST, name);

    if (!fs.existsSync(src)) {
        console.error(`✗ missing root doc: ${name}`);
        missing++;
        continue;
    }

    const srcContent = fs.readFileSync(src, 'utf8');
    const dstContent = fs.existsSync(dst) ? fs.readFileSync(dst, 'utf8') : null;

    if (srcContent === dstContent) continue;

    if (checkOnly) {
        console.error(`✗ drift: client/public/docs/${name} differs from root ${name} — run \`npm run sync-docs\``);
        drifted++;
    } else {
        fs.writeFileSync(dst, srcContent);
        console.log(`↻ synced ${name}`);
        drifted++;
    }
}

for (const name of PUBLIC_ONLY) {
    if (!fs.existsSync(path.join(DEST, name))) {
        console.error(`✗ missing public-only doc: client/public/docs/${name}`);
        missing++;
    }
}

if (checkOnly) {
    if (drifted || missing) {
        console.error(`🚨 Docs out of sync (${drifted} drifted, ${missing} missing).`);
        process.exit(1);
    }
    console.log(`✅ Docs in sync — ${SYNCED.length} synced + ${PUBLIC_ONLY.length} public-only files OK.`);
} else {
    if (missing) {
        console.error(`🚨 ${missing} doc(s) missing.`);
        process.exit(1);
    }
    console.log(drifted ? `✅ Synced ${drifted} file(s) to client/public/docs.` : '✅ Already in sync — nothing copied.');
}
