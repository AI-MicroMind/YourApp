/**
 * YourApp by MicroMind — Template Integrity Verifier
 *
 * Fails (non-zero exit) if the base template's protected assets have been
 * removed — the guardrail against AI builders stripping core sections, SDKs,
 * or pages when generating a new app.
 *
 * Run:  node scripts/verify-template.js     (or: npm run verify)
 *
 * Source of truth: template.manifest.json + client/src/config/navigation.js
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const MANIFEST = path.join(ROOT, 'template.manifest.json');

const errors = [];
const warnings = [];
let passed = 0;

function exists(relPath) {
    return fs.existsSync(path.join(ROOT, relPath));
}

function dirHasFiles(relPath) {
    const abs = path.join(ROOT, relPath);
    try {
        return fs.statSync(abs).isDirectory() && fs.readdirSync(abs).length > 0;
    } catch {
        return false;
    }
}

console.log('🔒 Template Integrity Check');
console.log('═'.repeat(50));

// Load manifest
if (!fs.existsSync(MANIFEST)) {
    console.error('❌ template.manifest.json not found — cannot verify.');
    process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf-8'));

// 1. Protected paths (files or folders)
for (const p of manifest.protectedPaths || []) {
    if (exists(p)) {
        passed++;
    } else {
        errors.push(`Missing protected path: ${p}`);
    }
}

// 2. SDK folders must be present AND non-empty
for (const sdkDir of ['client/src/sdk', 'server/src/sdk']) {
    if (!dirHasFiles(sdkDir)) {
        errors.push(`SDK folder missing or empty: ${sdkDir} (never delete the SDK)`);
    } else {
        passed++;
    }
}

// 3. SDK barrel files
for (const barrel of manifest.sdkBarrels || []) {
    if (exists(barrel)) {
        passed++;
    } else {
        errors.push(`Missing SDK barrel export: ${barrel}`);
    }
}

// 4. Protected pages
for (const page of manifest.protectedPages || []) {
    if (exists(page)) {
        passed++;
    } else {
        errors.push(`Missing protected page/component: ${page}`);
    }
}

// 5. Core nav ids must still be declared in the nav config
const navRel = manifest.navConfig || 'client/src/config/navigation.js';
if (!exists(navRel)) {
    errors.push(`Missing navigation config: ${navRel}`);
} else {
    const navSrc = fs.readFileSync(path.join(ROOT, navRel), 'utf-8');
    for (const id of manifest.coreNavIds || []) {
        const re = new RegExp(`id:\\s*['"]${id.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}['"]`);
        if (re.test(navSrc)) {
            passed++;
        } else {
            errors.push(`Core nav item removed from ${navRel}: "${id}" (core sections must never be removed)`);
        }
    }
}

// 6. Locale files present (i18n completeness is checked by check-i18n.js)
if (manifest.locales) {
    for (const f of manifest.locales.files || []) {
        if (exists(path.join(manifest.locales.dir, f))) {
            passed++;
        } else {
            errors.push(`Missing locale file: ${manifest.locales.dir}/${f}`);
        }
    }
}

// 7. Version sync: the manifest version must match the root package.json so
//    app.meta.json stamps (init-app) always record the real template version.
try {
    const rootPkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'));
    if (manifest.version && rootPkg.version && manifest.version !== rootPkg.version) {
        errors.push(`Version drift: template.manifest.json is ${manifest.version} but package.json is ${rootPkg.version} — keep them in sync.`);
    } else {
        passed++;
    }
} catch {
    // non-fatal
}

// 8. Soft check: warn if any page imports raw UI instead of the SDK barrel.
//    (Heuristic — does not fail the build.)
try {
    const pagesDir = path.join(ROOT, 'client/src/pages');
    if (fs.existsSync(pagesDir)) {
        for (const file of fs.readdirSync(pagesDir).filter((f) => f.endsWith('.jsx'))) {
            const src = fs.readFileSync(path.join(pagesDir, file), 'utf-8');
            const importsSdk = /from\s+['"][^'"]*\/sdk['"]/.test(src) || /from\s+['"]@sdk['"]/.test(src);
            const looksLikeUi = /<MM[A-Z]/.test(src);
            if (looksLikeUi && !importsSdk) {
                warnings.push(`pages/${file} references MM* components but does not import from the SDK barrel.`);
            }
        }
    }
} catch {
    // non-fatal
}

// Report
console.log('');
if (warnings.length) {
    warnings.forEach((w) => console.log(`⚠️  ${w}`));
    console.log('');
}

if (errors.length === 0) {
    console.log(`✅ Template integrity OK — ${passed} protected assets verified.`);
    process.exit(0);
} else {
    console.log(`❌ Template integrity FAILED — ${errors.length} problem(s):`);
    errors.forEach((e) => console.log(`   - ${e}`));
    console.log('\nThese assets are protected by the base template. Restore them before continuing.');
    process.exit(1);
}
