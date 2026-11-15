#!/usr/bin/env node
// A small state server for Terraform's http backend, used by the Terraform shell labs and their challenge twins.
// Plain Node, no packages. Unlike the toolkit's teaching server it keeps locks on disk, so a check script can read them.
//   node state-server.mjs --port 8810 --dir /var/lib/tfstate
// Protocol (Terraform's http backend):
//   GET    /state/<name>   the saved state, or 404          POST /state/<name>   save a state
//   DELETE /state/<name>   delete the state
//   LOCK   /lock/<name>    take the lock; 423 with the current lock record when it is held
//   UNLOCK /lock/<name>    release it (Terraform sends its own lock record, empty on force-unlock)
//   GET    /lock/<name>    read the current lock record, or 404 (for people and checks, not used by Terraform)
// Files: <dir>/<name>.json is the state, <dir>/<name>.lock the lock record, <dir>/requests.log one line per request.
// This is a teaching server: no auth, no encryption. Never put real state on it.
import { createServer } from 'node:http';
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const port = Number(arg('--port', 8810));
const root = resolve(arg('--dir', '/var/lib/tfstate'));
mkdirSync(root, { recursive: true });
const safe = (name) => name.replace(/[^a-zA-Z0-9_\-/]/g, '_');

createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const m = /^\/(state|lock)\/(.+)$/.exec(url.pathname);
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    const body = Buffer.concat(chunks).toString();
    const send = (code, text = '') => {
      appendFileSync(join(root, 'requests.log'), `${new Date().toISOString()} ${req.method} ${url.pathname} ${code}\n`);
      res.writeHead(code, { 'content-type': 'application/json' });
      res.end(text);
    };
    if (!m) return send(404);
    const [, kind, name] = m;
    const base = join(root, safe(name));
    mkdirSync(dirname(base), { recursive: true });
    if (kind === 'lock') {
      const f = `${base}.lock`;
      if (req.method === 'LOCK') {
        if (existsSync(f)) return send(423, readFileSync(f, 'utf8'));
        writeFileSync(f, body);
        return send(200, body);
      }
      if (req.method === 'UNLOCK') { rmSync(f, { force: true }); return send(200); }
      if (req.method === 'GET') return existsSync(f) ? send(200, readFileSync(f, 'utf8')) : send(404);
      return send(405);
    }
    const f = `${base}.json`;
    if (req.method === 'GET') return existsSync(f) ? send(200, readFileSync(f, 'utf8')) : send(404);
    if (req.method === 'POST' || req.method === 'PUT') { writeFileSync(f, body); return send(200); }
    if (req.method === 'DELETE') { rmSync(f, { force: true }); return send(200); }
    return send(405);
  });
}).listen(port, '0.0.0.0', () => console.log(`state server on port ${port}, files in ${root}`));
