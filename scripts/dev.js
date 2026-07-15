/**
 * YourApp by MicroMind — dev runner (zero dependencies)
 *
 * Starts the API server (server/, port 3000) and the Vite client (client/,
 * port 5173) together, prefixing each line of output. Ctrl+C stops both.
 *
 * Run: npm run dev   (from the repo root)
 */

const { spawn } = require('child_process');
const path = require('path');

const ROOT = path.join(__dirname, '..');

const PROCS = [
    { name: 'server', dir: path.join(ROOT, 'server') },
    { name: 'client', dir: path.join(ROOT, 'client') },
];

const children = [];
let shuttingDown = false;

function prefixPipe(stream, tag, out) {
    let buffer = '';
    stream.on('data', (chunk) => {
        buffer += chunk.toString();
        const lines = buffer.split('\n');
        buffer = lines.pop();
        for (const line of lines) out.write(`[${tag}] ${line}\n`);
    });
    stream.on('end', () => {
        if (buffer) out.write(`[${tag}] ${buffer}\n`);
    });
}

function start({ name, dir }) {
    // shell:true keeps `npm run dev` working across Windows/macOS/Linux.
    const child = spawn('npm run dev', { cwd: dir, shell: true });
    prefixPipe(child.stdout, name, process.stdout);
    prefixPipe(child.stderr, name, process.stderr);
    child.on('exit', (code) => {
        if (shuttingDown) return;
        console.log(`[dev] ${name} exited with code ${code} — stopping the other process.`);
        shutdown(code ?? 1);
    });
    children.push(child);
}

function shutdown(code = 0) {
    if (shuttingDown) return;
    shuttingDown = true;
    for (const child of children) {
        try { child.kill(); } catch (_) { /* already gone */ }
    }
    // Give children a moment to die before exiting.
    setTimeout(() => process.exit(code), 300).unref();
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

console.log('[dev] starting server (http://localhost:3000) + client (http://localhost:5173) — Ctrl+C stops both.');
PROCS.forEach(start);
