/**
 * YourApp by MicroMind — new-app initializer (zero dependencies)
 *
 * Turns a fresh copy of the template into YOUR app:
 *   1. Renames the npm packages (root/client/server package.json)
 *   2. Replaces the "YourApp by MicroMind" product string (index.html title,
 *      server boot banner/health text, README, locale strings)
 *   3. Sets `appName` in client/src/config/branding.js
 *   4. Sets APP_NAME in server/.env.example
 *   5. Deletes template-internal files (_internal/, machine-local configs)
 *   6. Stamps app.meta.json  → records which template version you started from
 *   7. Runs `npm run verify`
 *
 * Usage (from the copied folder's root):
 *   node scripts/init-app.js --name "My App" [--slug my-app] [--dry-run]
 *
 * Idempotent: after a successful run the template tokens no longer exist and
 * app.meta.json marks the app as initialized — re-running is a no-op.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.join(__dirname, '..');

// ─── args ────────────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
function argValue(flag) {
    const i = args.indexOf(flag);
    return i !== -1 && args[i + 1] ? args[i + 1] : null;
}
const DRY = args.includes('--dry-run');
const NAME = argValue('--name');
const SLUG = (argValue('--slug') || (NAME || ''))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

if (!NAME) {
    console.error('Usage: node scripts/init-app.js --name "My App" [--slug my-app] [--dry-run]');
    process.exit(1);
}

// ─── already initialized? ────────────────────────────────────────────────────
const META_PATH = path.join(ROOT, 'app.meta.json');
if (fs.existsSync(META_PATH)) {
    const meta = JSON.parse(fs.readFileSync(META_PATH, 'utf8'));
    console.log(`✅ Already initialized as "${meta.appName}" (template v${meta.basedOnTemplateVersion}). Nothing to do.`);
    process.exit(0);
}

console.log(`🚀 Initializing "${NAME}" (slug: ${SLUG})${DRY ? ' — DRY RUN' : ''}`);
console.log('══════════════════════════════════════════════════');

const changes = [];
function planned(desc) { changes.push(desc); console.log(`  • ${desc}`); }

// ─── 1. package names ────────────────────────────────────────────────────────
const PKG_RENAMES = [
    ['package.json', 'yourapp-by-micromind', SLUG],
    [path.join('client', 'package.json'), 'yourapp-by-micromind-client', `${SLUG}-client`],
    [path.join('server', 'package.json'), 'yourapp-by-micromind-server', `${SLUG}-server`],
];
for (const [rel, from, to] of PKG_RENAMES) {
    const file = path.join(ROOT, rel);
    const pkg = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (pkg.name === from) {
        planned(`${rel}: name "${from}" → "${to}"`);
        if (!DRY) {
            pkg.name = to;
            fs.writeFileSync(file, JSON.stringify(pkg, null, 4) + '\n');
        }
    }
}

// ─── 2. product display string ───────────────────────────────────────────────
const PRODUCT_TOKEN = 'YourApp by MicroMind';
const TOKEN_FILES = [
    path.join('client', 'index.html'),
    path.join('server', 'src', 'index.js'),
    'README.md',
    ...['en', 'ar', 'fr', 'de', 'sw'].map((l) => path.join('client', 'src', 'locales', `${l}.json`)),
];
for (const rel of TOKEN_FILES) {
    const file = path.join(ROOT, rel);
    if (!fs.existsSync(file)) continue;
    const src = fs.readFileSync(file, 'utf8');
    const count = src.split(PRODUCT_TOKEN).length - 1;
    if (count > 0) {
        planned(`${rel}: ${count}× "${PRODUCT_TOKEN}" → "${NAME}"`);
        if (!DRY) fs.writeFileSync(file, src.split(PRODUCT_TOKEN).join(NAME));
    }
}

// ─── 3. branding config ──────────────────────────────────────────────────────
const BRANDING = path.join(ROOT, 'client', 'src', 'config', 'branding.js');
{
    const src = fs.readFileSync(BRANDING, 'utf8');
    const from = "appName: 'YourApp',";
    if (src.includes(from)) {
        planned(`client/src/config/branding.js: appName → '${NAME.replace(/'/g, "\\'")}'`);
        if (!DRY) fs.writeFileSync(BRANDING, src.replace(from, `appName: '${NAME.replace(/'/g, "\\'")}',`));
    }
}

// ─── 4. .env.example APP_NAME ────────────────────────────────────────────────
const ENV_EXAMPLE = path.join(ROOT, 'server', '.env.example');
if (fs.existsSync(ENV_EXAMPLE)) {
    const src = fs.readFileSync(ENV_EXAMPLE, 'utf8');
    // APP_NAME ships commented out — activate it with the app's name.
    const next = src.replace(/^#?\s*APP_NAME=.*$/m, `APP_NAME="${NAME}"`);
    if (next !== src) {
        planned(`server/.env.example: APP_NAME → "${NAME}"`);
        if (!DRY) fs.writeFileSync(ENV_EXAMPLE, next);
    }
}

// ─── 5. strip template-internal files ────────────────────────────────────────
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'ship-manifest.json'), 'utf8'));
for (const rel of [...manifest.internalFiles, '.claude/settings.local.json']) {
    const target = path.join(ROOT, rel);
    if (fs.existsSync(target)) {
        planned(`delete ${rel}`);
        if (!DRY) fs.rmSync(target, { recursive: true, force: true });
    }
}

// ─── 6. stamp app.meta.json ──────────────────────────────────────────────────
const templateManifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'template.manifest.json'), 'utf8')
);
const meta = {
    appName: NAME,
    slug: SLUG,
    basedOnTemplateVersion: templateManifest.version,
    initializedAt: new Date().toISOString(),
};
planned(`write app.meta.json (template v${templateManifest.version})`);
if (!DRY) fs.writeFileSync(META_PATH, JSON.stringify(meta, null, 4) + '\n');

// ─── 7. sync docs + verify ───────────────────────────────────────────────────
console.log('══════════════════════════════════════════════════');
if (DRY) {
    console.log(`🔎 Dry run complete — ${changes.length} change(s) planned. Run without --dry-run to apply.`);
    process.exit(0);
}

// The rename touched root docs (README.md); propagate to the in-app copies.
console.log('📚 Syncing in-app docs...');
execSync('node scripts/sync-docs.js', { cwd: ROOT, stdio: 'inherit' });

console.log('🔍 Running npm run verify...');
try {
    execSync('npm run verify', { cwd: ROOT, stdio: 'inherit' });
} catch (err) {
    console.error('🚨 verify failed after initialization — inspect the output above.');
    process.exit(1);
}

console.log('');
console.log(`🎉 "${NAME}" initialized. Next steps:`);
console.log('   1. npm run setup                 (install client + server deps)');
console.log('   2. copy server/.env.example → server/.env and fill DATABASE_URL + JWT_SECRET');
console.log('   3. npm run db:setup              (migrate + seed)');
console.log('   4. npm run dev                   (login: admin@acme.com / admin123)');
console.log('   5. Fill client/src/config/branding.js with your contacts/socials.');
