/**
 * YourApp by MicroMind — .env.example completeness check (zero dependencies)
 *
 * Every environment variable the code actually reads must be documented in the
 * matching .env.example (an active line or a commented `# VAR=` line both
 * count). Catches the "works on my machine, undocumented env var" failure.
 *
 *   server/src/**  process.env.X        → server/.env.example
 *   client/src/**  import.meta.env.X    → client/.env.example
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

// Runtime/platform variables that need no documentation.
const ALLOWLIST = new Set([
    'NODE_ENV',
]);

function collectFiles(dir, out = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.name === 'node_modules') continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) collectFiles(full, out);
        else if (/\.(js|jsx|ts|tsx)$/.test(entry.name)) out.push(full);
    }
    return out;
}

function referencedVars(files, pattern) {
    const vars = new Map(); // name → first file seen
    for (const file of files) {
        const src = fs.readFileSync(file, 'utf8');
        let m;
        const re = new RegExp(pattern, 'g');
        while ((m = re.exec(src)) !== null) {
            if (!vars.has(m[1])) vars.set(m[1], path.relative(ROOT, file));
        }
    }
    return vars;
}

function documentedVars(envExamplePath) {
    if (!fs.existsSync(envExamplePath)) return new Set();
    const out = new Set();
    for (const line of fs.readFileSync(envExamplePath, 'utf8').split('\n')) {
        const m = line.match(/^#?\s*([A-Z][A-Z0-9_]*)=/);
        if (m) out.add(m[1]);
    }
    return out;
}

console.log('📋 .env.example Completeness Check');
console.log('══════════════════════════════════════════════════');

let failures = 0;

const targets = [
    {
        label: 'server',
        srcDir: path.join(ROOT, 'server', 'src'),
        envExample: path.join(ROOT, 'server', '.env.example'),
        pattern: 'process\\.env\\.([A-Z][A-Z0-9_]*)',
        // examples/ are inert reference code — skip them.
        filter: (f) => !f.includes(`${path.sep}examples${path.sep}`),
    },
    {
        label: 'client',
        srcDir: path.join(ROOT, 'client', 'src'),
        envExample: path.join(ROOT, 'client', '.env.example'),
        pattern: 'import\\.meta\\.env\\.([A-Z][A-Z0-9_]*)',
        filter: () => true,
    },
];

for (const t of targets) {
    const files = collectFiles(t.srcDir).filter(t.filter);
    const used = referencedVars(files, t.pattern);
    const documented = documentedVars(t.envExample);
    const missing = [...used.entries()].filter(
        ([name]) => !documented.has(name) && !ALLOWLIST.has(name)
    );
    if (missing.length) {
        failures += missing.length;
        console.error(`❌ ${t.label}: ${missing.length} env var(s) used in code but absent from ${path.relative(ROOT, t.envExample)}:`);
        for (const [name, file] of missing) console.error(`   - ${name}  (first seen in ${file})`);
    } else {
        console.log(`✅ ${t.label}: all ${used.size} referenced env vars are documented.`);
    }
}

console.log('══════════════════════════════════════════════════');
if (failures) {
    console.error(`🚨 check-env-example FAILED (${failures} undocumented var(s)).`);
    process.exit(1);
}
console.log('🎉 .env.example files are complete.');
