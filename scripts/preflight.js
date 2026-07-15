/**
 * YourApp by MicroMind — Server Preflight
 *
 * Catches the class of bug that lets a broken template ship but crash on boot:
 *   1. Syntax errors in any server/src JS  (zero-dep — always runs)
 *   2. The SDK failing to load             (only if server deps are installed)
 *
 * `npm run verify` only checks that protected files EXIST — this checks the
 * server actually parses and its SDK barrel loads. Run: node scripts/preflight.js
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SERVER_SRC = path.join(ROOT, 'server', 'src');

console.log('🚦 Server Preflight');
console.log('══════════════════════════════════════════════════');

let failed = 0;

// ── Stage 1: node --check every server/src/**/*.js (no deps needed) ──────────
function collectJs(dir, out = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            if (entry.name === 'node_modules') continue;
            collectJs(full, out);
        } else if (entry.name.endsWith('.js')) {
            out.push(full);
        }
    }
    return out;
}

if (!fs.existsSync(SERVER_SRC)) {
    console.error(`❌ Not found: ${path.relative(ROOT, SERVER_SRC)}`);
    process.exit(1);
}

const files = collectJs(SERVER_SRC);
let syntaxErrors = 0;
for (const file of files) {
    try {
        execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    } catch (err) {
        syntaxErrors++;
        failed++;
        const msg = (err.stderr ? err.stderr.toString() : err.message).trim().split('\n')[0];
        console.error(`  ✗ ${path.relative(ROOT, file)}\n      ${msg}`);
    }
}
if (syntaxErrors === 0) {
    console.log(`✅ Syntax OK — ${files.length} server files parse cleanly.`);
} else {
    console.error(`❌ ${syntaxErrors} file(s) with syntax errors.`);
}

// ── Stage 2: SDK load-test (only when server deps are installed) ─────────────
const expressInstalled = fs.existsSync(path.join(ROOT, 'server', 'node_modules', 'express'));
if (!expressInstalled) {
    console.log("⏭️  Skipped SDK load-test — run `npm install` in server/ to enable it.");
} else {
    try {
        require(path.join(SERVER_SRC, 'sdk'));
        require(path.join(SERVER_SRC, 'sdk', 'services'));
        console.log('✅ SDK barrel loads (require(\'../sdk\') + services) without error.');
    } catch (err) {
        failed++;
        console.error('❌ SDK failed to load:\n      ' + String(err.message).split('\n')[0]);
    }
}

console.log('══════════════════════════════════════════════════');
if (failed > 0) {
    console.error(`🚨 Preflight FAILED (${failed} issue${failed === 1 ? '' : 's'}).`);
    process.exit(1);
}
console.log('🎉 Preflight passed.');
