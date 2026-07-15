/**
 * YourApp by MicroMind — release check (zero dependencies)
 *
 * Answers the one question `npm run verify` can't: DOES A FRESH COPY OF THIS
 * TEMPLATE ACTUALLY INSTALL, BUILD AND BOOT? (The exact failure class that
 * shipped broken in v1.1.) Run it before publishing a new template version.
 *
 *   node scripts/release-check.js                       DB-less checks
 *   node scripts/release-check.js --with-db "<postgres-url>"
 *                                                       + migrate/seed/login smoke
 *   node scripts/release-check.js --keep                keep the scratch copy
 *
 * Steps:
 *   1. Stage a fresh copy in the OS temp dir (ship-manifest excludes applied)
 *   2. npm ci (client + server; falls back to npm install without lockfiles)
 *   3. prisma generate
 *   4. client production build
 *   5. Boot smoke: server starts with a dummy DATABASE_URL and answers
 *      GET /api/health (no DB required — Prisma connects lazily)
 *   6. npm run verify inside the copy
 *   7. Migration drift: schema.prisma must equal the committed baseline migration
 *   8. (--with-db) migrate deploy + seed + POST /api/auth/login smoke
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const { execSync, spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const KEEP = args.includes('--keep');
const dbIdx = args.indexOf('--with-db');
const DB_URL = dbIdx !== -1 ? args[dbIdx + 1] : null;

const results = [];
function step(name, fn) {
    process.stdout.write(`▶ ${name} ... `);
    const started = Date.now();
    try {
        const detail = fn();
        const secs = ((Date.now() - started) / 1000).toFixed(1);
        console.log(`✅ (${secs}s${detail ? ` — ${detail}` : ''})`);
        results.push({ name, ok: true });
        return true;
    } catch (err) {
        console.log('❌');
        console.error(`   ${String(err.message || err).split('\n')[0]}`);
        results.push({ name, ok: false, error: String(err.message || err) });
        return false;
    }
}

function run(cmd, cwd, env = {}) {
    return execSync(cmd, {
        cwd,
        stdio: 'pipe',
        env: { ...process.env, ...env },
        maxBuffer: 32 * 1024 * 1024,
    }).toString();
}

// ── 1. stage a fresh copy ────────────────────────────────────────────────────
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'ship-manifest.json'), 'utf8'));
const STAGE = fs.mkdtempSync(path.join(os.tmpdir(), 'release-check-'));

// Path-segment exclusion derived from ship-manifest excludes + always-skipped dirs.
const SKIP_SEGMENTS = new Set(['node_modules', '_internal', 'dist', 'website', 'logs', '.git']);
const SKIP_FILES = new Set(['.env', 'settings.local.json', 'app.meta.json']);
function shouldCopy(src) {
    const rel = path.relative(ROOT, src);
    if (!rel) return true;
    const parts = rel.split(path.sep);
    if (parts.some((p) => SKIP_SEGMENTS.has(p))) return false;
    const base = parts[parts.length - 1];
    if (SKIP_FILES.has(base)) return false;
    if (/\.(rar|zip)$/i.test(base)) return false;
    return true;
}

console.log('🚦 Release Check — fresh-copy simulation');
console.log('══════════════════════════════════════════════════');
console.log(`   staging dir: ${STAGE}`);

let ok = step('stage fresh copy (ship-manifest excludes)', () => {
    fs.cpSync(ROOT, STAGE, { recursive: true, filter: shouldCopy });
    return path.basename(STAGE);
});

const CLIENT = path.join(STAGE, 'client');
const SERVER = path.join(STAGE, 'server');

// ── 2. install ───────────────────────────────────────────────────────────────
if (ok) {
    for (const [label, dir] of [['server', SERVER], ['client', CLIENT]]) {
        ok = step(`npm install (${label})`, () => {
            const hasLock = fs.existsSync(path.join(dir, 'package-lock.json'));
            run(hasLock ? 'npm ci' : 'npm install', dir);
            return hasLock ? 'npm ci (lockfile)' : 'npm install (no lockfile!)';
        }) && ok;
    }
}

// ── 3. prisma generate ───────────────────────────────────────────────────────
if (ok) ok = step('prisma generate', () => { run('npx prisma generate', SERVER); });

// ── 4. client build ──────────────────────────────────────────────────────────
if (ok) ok = step('client production build', () => { run('npm run build', CLIENT); });

// ── 5. boot smoke (no DB needed) ─────────────────────────────────────────────
function bootAndProbe({ databaseUrl, port, probe }) {
    return new Promise((resolve, reject) => {
        const child = spawn(process.execPath, ['src/index.js'], {
            cwd: SERVER,
            env: {
                ...process.env,
                PORT: String(port),
                JWT_SECRET: crypto.randomBytes(48).toString('hex'),
                DATABASE_URL: databaseUrl,
                NODE_ENV: 'development',
            },
            stdio: 'pipe',
        });
        let stderr = '';
        child.stderr.on('data', (d) => { stderr += d.toString(); });
        child.stdout.on('data', () => {});
        let settled = false;
        const finish = (fn, arg) => {
            if (settled) return;
            settled = true;
            try { child.kill(); } catch (_) { /* gone */ }
            fn(arg);
        };
        child.on('exit', (code) => {
            if (!settled) finish(reject, new Error(`server exited early (code ${code}): ${stderr.split('\n')[0]}`));
        });
        const deadline = Date.now() + 30000;
        (function poll() {
            if (settled) return;
            if (Date.now() > deadline) return finish(reject, new Error('health probe timed out after 30s'));
            probe(port)
                .then((out) => finish(resolve, out))
                .catch(() => setTimeout(poll, 500));
        })();
    });
}

function getJson(port, pathname) {
    return new Promise((resolve, reject) => {
        http.get({ host: '127.0.0.1', port, path: pathname, timeout: 3000 }, (res) => {
            let body = '';
            res.on('data', (d) => { body += d; });
            res.on('end', () => {
                if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
                try { resolve(JSON.parse(body)); } catch (e) { reject(e); }
            });
        }).on('error', reject);
    });
}

function postJson(port, pathname, payload) {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify(payload);
        const req = http.request(
            { host: '127.0.0.1', port, path: pathname, method: 'POST', timeout: 10000,
              headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } },
            (res) => {
                let body = '';
                res.on('data', (d) => { body += d; });
                res.on('end', () => {
                    try { resolve({ status: res.statusCode, body: JSON.parse(body) }); }
                    catch (e) { reject(e); }
                });
            }
        );
        req.on('error', reject);
        req.write(data);
        req.end();
    });
}

async function main() {
    if (ok) {
        const port = 3900 + Math.floor(Math.random() * 100);
        ok = await (async () => {
            process.stdout.write(`▶ boot smoke (dummy DB, port ${port}) ... `);
            try {
                const health = await bootAndProbe({
                    databaseUrl: 'postgresql://user:pass@localhost:5432/release_check_dummy',
                    port,
                    probe: (p) => getJson(p, '/api/health'),
                });
                console.log(`✅ (status: ${health.status})`);
                results.push({ name: 'boot smoke', ok: true });
                return true;
            } catch (err) {
                console.log('❌');
                console.error(`   ${err.message}`);
                results.push({ name: 'boot smoke', ok: false, error: err.message });
                return false;
            }
        })();
    }

    // ── 6. verify inside the copy ────────────────────────────────────────────
    if (ok) ok = step('npm run verify (inside copy)', () => { run('npm run verify', STAGE); });

    // ── 7. migration drift ───────────────────────────────────────────────────
    if (ok) {
        ok = step('migration drift (schema vs baseline)', () => {
            const generated = run(
                'npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script',
                SERVER
            ).replace(/\r\n/g, '\n').trim();
            const committed = fs
                .readFileSync(path.join(SERVER, 'prisma', 'migrations', '000000000000_init', 'migration.sql'), 'utf8')
                .replace(/\r\n/g, '\n').trim();
            if (generated !== committed) {
                throw new Error('schema.prisma no longer matches the baseline migration — create a new migration (prisma migrate dev) or regenerate the baseline.');
            }
        });
    }

    // ── 8. optional real-DB smoke ────────────────────────────────────────────
    if (ok && DB_URL) {
        ok = step('migrate deploy + seed (real DB)', () => {
            run('npx prisma migrate deploy', SERVER, { DATABASE_URL: DB_URL });
            run('node prisma/seed.js', SERVER, { DATABASE_URL: DB_URL });
        });
        if (ok) {
            const port = 3900 + Math.floor(Math.random() * 100);
            process.stdout.write(`▶ login smoke (real DB, port ${port}) ... `);
            try {
                await bootAndProbe({
                    databaseUrl: DB_URL,
                    port,
                    probe: async (p) => {
                        await getJson(p, '/api/health');
                        const res = await postJson(p, '/api/auth/login', {
                            username: 'admin@acme.com',
                            password: 'admin123',
                        });
                        if (res.status !== 200 || !res.body.token) {
                            throw new Error(`login failed (HTTP ${res.status}): ${JSON.stringify(res.body).slice(0, 120)}`);
                        }
                        return res.body;
                    },
                });
                console.log('✅ (token issued)');
                results.push({ name: 'login smoke', ok: true });
            } catch (err) {
                console.log('❌');
                console.error(`   ${err.message}`);
                results.push({ name: 'login smoke', ok: false, error: err.message });
                ok = false;
            }
        }
    } else if (ok && !DB_URL) {
        console.log('ℹ  skipped real-DB smoke — rerun with --with-db "<postgres-url>" before a release.');
    }

    // ── report ───────────────────────────────────────────────────────────────
    console.log('══════════════════════════════════════════════════');
    for (const r of results) console.log(` ${r.ok ? '✅' : '❌'} ${r.name}`);
    if (!KEEP) {
        try { fs.rmSync(STAGE, { recursive: true, force: true }); } catch (_) { /* Windows file locks */ }
    } else {
        console.log(`   scratch copy kept at: ${STAGE}`);
    }
    if (results.some((r) => !r.ok)) {
        console.error('🚨 RELEASE CHECK FAILED — do not ship this copy.');
        process.exit(1);
    }
    console.log('🎉 Release check passed — a fresh copy installs, builds, boots and verifies.');
}

main().catch((err) => {
    console.error('release-check crashed:', err);
    process.exit(1);
});
