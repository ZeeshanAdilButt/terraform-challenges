// Runs a Terraform shell lab on your own machine: the challenge twin of a desktop lab. Plain Node, no packages.
//   node toolkit/shell-lab.mjs setup PART     build PART/work (deletes it first) and start the state server if needed
//   node toolkit/shell-lab.mjs check PART     run every check, print PASS or FAIL
//   node toolkit/shell-lab.mjs solve PART     run the reference solution of every step (reference mode)
//   node toolkit/shell-lab.mjs start PART     start the state server again, for example after a restart
//   node toolkit/shell-lab.mjs stop PART      stop the state server that this part started (by its pid file only)
// The scripts are bash. /root/ in a lab means PART/work/ here.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const toolkit = dirname(fileURLToPath(import.meta.url));

function context(partDir) {
  const part = resolve(partDir);
  const lab = JSON.parse(readFileSync(join(part, 'lab.json'), 'utf8'));
  const work = join(part, 'work');
  const env = {
    ...process.env,
    LAB: work,
    STATE_DIR: join(work, '.state'),
    STATE_LOG: join(work, '.state', 'server.log'),
    TF_STATE_SERVER: `node ${join(toolkit, "lab-state-server.mjs")}`,
    GIT_AUTHOR_NAME: 'Lab learner', GIT_AUTHOR_EMAIL: 'learner@lab.invalid',
    GIT_COMMITTER_NAME: 'Lab learner', GIT_COMMITTER_EMAIL: 'learner@lab.invalid',
  };
  const bash = (script, quiet = true) => spawnSync('bash', ['-c', `${lab.prelude}${script}`], { env, cwd: existsSync(work) ? work : part, encoding: 'utf8', stdio: quiet ? 'pipe' : 'inherit' });
  return { part, lab, work, env, bash };
}

/** Every check of every step that has checks: [{ step, label, ok, fail }]. */
export function runChecks(partDir) {
  const { lab, bash } = context(partDir);
  return lab.steps.filter((s) => !s.quiz).flatMap((s) => s.checks.map((c) => ({ step: s.id, label: c.label, ok: bash(c.run).status === 0, fail: c.fail })));
}

const serverStart = `mkdir -p "$STATE_DIR"
curl -s -o /dev/null http://127.0.0.1:8810/state/ping || { nohup $TF_STATE_SERVER --port 8810 --dir "$STATE_DIR" >"$STATE_LOG" 2>&1 </dev/null & echo $! > "$STATE_DIR/server.pid"; }`;

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, partDir] = process.argv.slice(2);
  if (!cmd || !partDir) {
    console.error('Usage: node toolkit/shell-lab.mjs setup|check|solve|start|stop PART');
    process.exit(2);
  }
  const ctx = context(partDir);
  if (cmd === 'setup') {
    rmSync(ctx.work, { recursive: true, force: true });
    mkdirSync(ctx.work, { recursive: true });
    const r = ctx.bash(ctx.lab.setup, false);
    console.log(r.status === 0 ? `Ready: work in ${ctx.work}` : `Setup failed (exit ${r.status}). Read the lines above.`);
    process.exit(r.status ?? 1);
  } else if (cmd === 'check') {
    const results = runChecks(partDir);
    for (const c of results) console.log(`${c.ok ? 'PASS' : 'FAIL'} ${c.step}: ${c.label}${c.ok ? '' : `\n     ${c.fail}`}`);
    process.exit(results.every((c) => c.ok) ? 0 : 1);
  } else if (cmd === 'solve') {
    for (const s of ctx.lab.steps.filter((x) => x.solution)) {
      console.log(`--- ${s.id}`);
      const r = ctx.bash(s.solution.replaceAll('/root/', '$LAB/'), false);
      if (r.status !== 0) { console.error(`The solution of ${s.id} failed (exit ${r.status}).`); process.exit(1); }
    }
  } else if (cmd === 'start') {
    ctx.bash(serverStart, false);
  } else if (cmd === 'stop') {
    const pidFile = join(ctx.work, '.state', 'server.pid');
    if (!existsSync(pidFile)) { console.log('No state server was started by this part.'); process.exit(0); }
    const pid = Number(readFileSync(pidFile, 'utf8').trim());
    try { process.kill(pid); console.log(`Stopped the state server (pid ${pid}).`); } catch { console.log('The state server had already stopped.'); }
    rmSync(pidFile, { force: true });
  } else {
    console.error(`Unknown command ${cmd}.`);
    process.exit(2);
  }
}
