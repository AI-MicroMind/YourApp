/**
 * YourApp by MicroMind — template hygiene check (zero dependencies)
 *
 * Guards the promises the template makes to people who copy it:
 *   1. No template-internal working files outside _internal/
 *      (in an INITIALIZED app — app.meta.json present — even _internal/ must be gone)
 *   2. No company/personal contact details hardcoded in client/src
 *      (they belong in client/src/config/branding.js)
 *   3. No theme-token DEFINITIONS outside the single source
 *      (client/src/sdk/styles/theme.css)
 *   4. No hardcoded hex colors in JSX (CSS variables only), with a small
 *      documented allowlist (chart palettes, var() fallbacks)
 *   5. Theme palette contract — every palette registered in
 *      client/src/config/themes.js defines the full token contract in
 *      theme.css for BOTH modes (and vice versa), below the base blocks
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const CLIENT_SRC = path.join(ROOT, 'client', 'src');
const isInitializedApp = fs.existsSync(path.join(ROOT, 'app.meta.json'));

let failures = 0;
function fail(msg) { failures++; console.error(`❌ ${msg}`); }

function collect(dir, exts, out = []) {
    if (!fs.existsSync(dir)) return out;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.name === 'node_modules') continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) collect(full, exts, out);
        else if (exts.some((e) => entry.name.endsWith(e))) out.push(full);
    }
    return out;
}

console.log('🧹 Template Hygiene Check');
console.log('══════════════════════════════════════════════════');

// ── 1. internal working files ───────────────────────────────────────────────
const INTERNAL_BLOCKLIST = [
    'SESSION_HANDOFF.md',
    'TEMPLATE_FIXES_NEEDED.md',
    'YOUR STARTING COMMANDS',
    'docs/business-context',
    'docs/technical-context',
];
for (const rel of INTERNAL_BLOCKLIST) {
    if (fs.existsSync(path.join(ROOT, rel))) {
        fail(`internal file/folder outside _internal/: ${rel}`);
    }
}
if (isInitializedApp && fs.existsSync(path.join(ROOT, '_internal'))) {
    fail('_internal/ still present in an initialized app (init-app should have removed it)');
}

// ── 2. hardcoded contact details in client/src ──────────────────────────────
// Contacts belong in config/branding.js. These patterns catch emails, social
// URLs and chat invites hardwired anywhere else.
const CONTACT_PATTERNS = [
    /[A-Za-z0-9._%+-]+@(?!example\.com)[A-Za-z0-9.-]+\.[A-Za-z]{2,}/, // emails (example.com allowed for placeholders)
    /discord\.gg\//i,
    /linkedin\.com\/(company|in)\//i,
    /facebook\.com\//i,
    /youtube\.com\/@/i,
];
const contactFiles = collect(CLIENT_SRC, ['.jsx', '.js']).filter(
    (f) => !f.endsWith(path.join('config', 'branding.js'))
);
for (const file of contactFiles) {
    const src = fs.readFileSync(file, 'utf8');
    for (const re of CONTACT_PATTERNS) {
        const m = src.match(re);
        if (m) {
            fail(`hardcoded contact "${m[0]}" in ${path.relative(ROOT, file)} — move it to client/src/config/branding.js`);
            break;
        }
    }
}

// ── 3. theme tokens defined outside theme.css ───────────────────────────────
const THEME_SOURCE = path.join(CLIENT_SRC, 'sdk', 'styles', 'theme.css');
const TOKEN_DEF = /^\s*(--(?:bg|primary|text|border|danger|warning|success|info|accent|overlay|shadow|radius|spacing|font|heading|z|on)[a-z0-9-]*)\s*:/;
for (const file of collect(CLIENT_SRC, ['.css'])) {
    if (file === THEME_SOURCE) continue;
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, i) => {
        const m = line.match(TOKEN_DEF);
        if (m) {
            fail(`theme token "${m[1]}" defined outside theme.css: ${path.relative(ROOT, file)}:${i + 1}`);
        }
    });
}

// ── 4. hex colors in JSX ────────────────────────────────────────────────────
// Allowlist: chart palettes / serialized SVG markers need literal colors —
// CSS variables cannot resolve inside exported or data-URI-encoded SVG.
const HEX_ALLOWLIST = new Set([
    path.join('client', 'src', 'components', 'analytics', 'SmartChart.jsx'),
    path.join('client', 'src', 'sdk', 'modules', 'map', 'MMMap.jsx'),
]);
const HEX = /#[0-9a-fA-F]{3,8}\b/;
for (const file of collect(CLIENT_SRC, ['.jsx'])) {
    const rel = path.relative(ROOT, file);
    if (HEX_ALLOWLIST.has(rel)) continue;
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, i) => {
        if (!HEX.test(line)) return;
        // var(--token, #fallback) is fine — it still uses the token.
        if (/var\(--[a-z0-9-]+\s*,\s*#[0-9a-fA-F]{3,8}\)/.test(line)) return;
        // SVG path data / viewBox noise.
        if (/(<path|viewBox=|xmlns=)/.test(line)) return;
        fail(`hardcoded hex color in ${rel}:${i + 1} — use a CSS variable (theme.css)`);
    });
}

// ── 5. theme palette contract (theme.css ↔ config/themes.js) ────────────────
// Every registered palette must define these tokens for BOTH modes; every
// palette present in CSS must be registered. Prevents half-finished themes.
const CONTRACT_TOKENS = [
    '--bg-page', '--bg-surface', '--bg-card', '--bg-input', '--bg-hover', '--bg-sidebar',
    '--primary', '--primary-light', '--primary-bright', '--primary-disabled',
    '--on-primary', '--primary-rgb', '--text-main', '--text-muted', '--border', '--accent-color',
];
const REGISTRY_PATH = path.join(CLIENT_SRC, 'config', 'themes.js');
if (!fs.existsSync(REGISTRY_PATH)) {
    fail('theme contract: client/src/config/themes.js not found');
} else if (!fs.existsSync(THEME_SOURCE)) {
    fail('theme contract: theme.css not found');
} else {
    const registrySrc = fs.readFileSync(REGISTRY_PATH, 'utf8');
    const registryIds = [...registrySrc.matchAll(/\{\s*id:\s*'([a-z]+)'/g)].map((m) => m[1]);
    const defaultMatch = registrySrc.match(/DEFAULT_PALETTE\s*=\s*'([a-z]+)'/);
    const defaultPalette = defaultMatch ? defaultMatch[1] : null;
    if (!registryIds.length) fail('theme contract: no literal palette ids found in themes.js (ids must stay literal strings)');
    if (!defaultPalette) fail('theme contract: DEFAULT_PALETTE not found in themes.js');
    else if (!registryIds.includes(defaultPalette)) fail(`theme contract: DEFAULT_PALETTE "${defaultPalette}" is not a registered palette`);

    // Parse theme.css into selector→tokens blocks (comments stripped — the
    // header comment contains example [data-palette] selectors).
    const themeCssRaw = fs.readFileSync(THEME_SOURCE, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const cssBlocks = [];
    const blockRe = /([^{}]+)\{([^{}]*)\}/g;
    let blockMatch;
    while ((blockMatch = blockRe.exec(themeCssRaw))) {
        const tokens = new Set();
        for (const line of blockMatch[2].split('\n')) {
            const tok = line.match(/^\s*(--[a-z0-9-]+)\s*:/i);
            if (tok) tokens.add(tok[1]);
        }
        cssBlocks.push({ selector: blockMatch[1].trim(), tokens, index: blockMatch.index });
    }

    const requireContract = (block, label) => {
        const absent = CONTRACT_TOKENS.filter((t) => !block.tokens.has(t));
        if (absent.length) fail(`theme contract: ${label} is missing ${absent.join(', ')}`);
    };

    const darkBase = cssBlocks.find((b) => b.selector.includes(':root'));
    const lightBase = cssBlocks.find((b) => b.selector.includes('[data-theme="light"]') && !b.selector.includes('data-palette'));
    if (!darkBase) fail('theme contract: base dark block (:root, [data-theme="dark"]) not found');
    else requireContract(darkBase, 'base dark block');
    if (!lightBase) fail('theme contract: base light block ([data-theme="light"]) not found');
    else requireContract(lightBase, 'base light block');

    // Registered palettes (except the default, which IS the base) need both mode blocks.
    for (const id of registryIds) {
        if (id === defaultPalette) continue;
        for (const modeSel of ['dark', 'light']) {
            const block = cssBlocks.find((b) =>
                b.selector.includes(`[data-theme="${modeSel}"]`) && b.selector.includes(`[data-palette="${id}"]`));
            if (!block) fail(`theme contract: palette "${id}" has no [data-theme="${modeSel}"][data-palette="${id}"] block in theme.css`);
            else requireContract(block, `palette "${id}" (${modeSel})`);
        }
    }

    // Every palette id referenced in CSS must be registered.
    const cssIds = new Set();
    for (const b of cssBlocks) {
        for (const pm of b.selector.matchAll(/\[data-palette="([a-z]+)"\]/g)) cssIds.add(pm[1]);
    }
    for (const id of cssIds) {
        if (!registryIds.includes(id)) {
            fail(`theme contract: palette "${id}" exists in theme.css but is not registered in themes.js`);
        }
    }

    // Ordering guard: equal specificity means palette blocks must come AFTER
    // both base blocks, or the bases silently win.
    const firstPalette = cssBlocks.find((b) => b.selector.includes('data-palette'));
    if (firstPalette && lightBase && firstPalette.index < lightBase.index) {
        fail('theme contract: [data-palette] blocks must come AFTER the [data-theme="light"] base block (equal specificity — file order decides)');
    }
}

console.log('══════════════════════════════════════════════════');
if (failures) {
    console.error(`🚨 Hygiene check FAILED (${failures} issue(s)).`);
    process.exit(1);
}
console.log(`🎉 Hygiene OK${isInitializedApp ? ' (initialized app)' : ' (template master)'}.`);
