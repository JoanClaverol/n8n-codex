import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { resolveN8nUrl } from './docker.js';
import { codexCommand } from './codex-cmd.js';
import { MCP_NAME, docsMcpAddArgs, mcpAddArgs, mcpNeedsFlags, mcpRegistration } from './cli/args.js';

const exec = promisify(execFile);
const ok = (s) => console.log(`  \x1b[32m✓\x1b[0m ${s}`);
const bad = (s) => console.log(`  \x1b[31m✗\x1b[0m ${s}`);
const fix = (s) => console.log(`    \x1b[33m→ ${s}\x1b[0m`);

async function run(cmd, args, opts = {}) {
  const { stdout } = await exec(cmd, args, { maxBuffer: 8 * 1024 * 1024, ...opts });
  return stdout;
}

/** Run codex with the platform-correct launch (see codex-cmd.js). */
function codex(args) {
  const cmd = codexCommand(args);
  return run(cmd.file, cmd.args, { shell: cmd.shell });
}

/** Launch `codex --version` the same way preflight does (shell for the
 *  Windows .cmd shim). Exported so tests can exercise the platform quirk. */
export async function codexVersion() {
  return codex(['--version']);
}

async function n8nReachable(url, tries = 1, delayMs = 1000) {
  for (let i = 0; i < tries; i++) {
    try {
      await fetch(url, { signal: AbortSignal.timeout(2000) });
      return true;
    } catch {
      if (i < tries - 1) await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  return false;
}

/** Check everything a student needs; auto-fix what is safe. Returns false if unusable. */
export async function preflight(cfg) {
  console.log('Checking your setup…');
  let usable = true;

  // 1. Docker + n8n container
  try {
    const state = (await run('docker', ['inspect', '-f', '{{.State.Running}}', cfg.container])).trim();
    if (state === 'true') {
      if (await resolveN8nUrl(cfg)) ok(`n8n is running on ${cfg.n8nUrl} (adopted from the container)`);
      else ok('n8n is running');
    } else {
      console.log(`  … n8n container is stopped — starting it for you`);
      await run('docker', ['start', cfg.container]);
      await resolveN8nUrl(cfg);
      if (await n8nReachable(cfg.n8nUrl, 30)) ok('n8n started');
      else { bad('n8n did not come up'); fix(`check it with: docker logs ${cfg.container}`); usable = false; }
    }
  } catch (err) {
    if (err.code === 'ENOENT') {
      bad('Docker is not installed (or not on PATH)');
      fix('install Docker Desktop, start it, then run n8n-codex again');
      return false;
    }
    // container not found — maybe it has a different name
    let hint = '';
    try {
      const rows = (await run('docker', ['ps', '-a', '--format', '{{.Names}}\t{{.Image}}'])).trim().split('\n');
      const candidate = rows.map((r) => r.split('\t')).find(([, img]) => /n8n/i.test(img || ''));
      if (candidate) hint = candidate[0];
    } catch { /* docker daemon down */ }
    if (hint) {
      bad(`no container named "${cfg.container}", but found one named "${hint}"`);
      fix(`run:  n8n-codex --container=${hint}`);
    } else {
      bad(`no n8n container found (looked for "${cfg.container}")`);
      fix('is Docker Desktop running? Then install n8n with:  docker compose up -d  (from the n8n-codex folder)');
    }
    return false;
  }

  // 2. codex CLI
  try {
    await codexVersion();
    ok('AI assistant (codex) is installed');
  } catch {
    bad('codex is not installed');
    fix('run:  npm install -g @openai/codex   then:  codex login');
    return false;
  }

  // 3. codex login
  // Ask codex itself — it may keep credentials in the OS keychain instead of
  // a file. Older builds without `login status` fall back to the auth file.
  const loggedIn = await codex(['login', 'status']).then(() => true, () =>
    fs.existsSync(path.join(process.env.CODEX_HOME || path.join(os.homedir(), '.codex'), 'auth.json')));
  if (loggedIn) {
    ok('codex is logged in');
  } else {
    bad('codex is not logged in yet');
    fix('run:  codex login   (sign in with the ChatGPT account)');
    usable = false;
  }

  // 4. MCP registration (auto-fix). Non-default --container/--n8n-url must be
  // baked into the registered command — the MCP process codex spawns gets no
  // other way to learn them — so re-register whenever such flags are in play.
  try {
    const listed = await codex(['mcp', 'list']);
    const { registered, legacy } = mcpRegistration(listed);
    // pre-rename installs registered us as "n8n" — drop that duplicate (only
    // when it really is ours; someone else's "n8n" server is not touched)
    if (legacy) await codex(['mcp', 'remove', 'n8n']).catch(() => {});
    if (registered && !mcpNeedsFlags(cfg)) {
      ok('codex can talk to n8n');
    } else {
      if (registered) await codex(['mcp', 'remove', MCP_NAME]).catch(() => {});
      await codex(mcpAddArgs(cfg));
      ok(registered ? 'pointed codex at this n8n (updated for your flags)' : 'connected codex to n8n (first-time setup)');
    }
    // Docs lookup (optional): the free n8n docs MCP server gives the AI real
    // node documentation. Older codex builds lack `mcp add --url`; failure is
    // silent because everything works without it.
    if (!/^n8n-docs\s/m.test(listed)) {
      try {
        await codex(docsMcpAddArgs());
        ok('connected codex to the n8n docs (smarter node suggestions)');
      } catch { /* optional */ }
    }
  } catch {
    bad('could not register the n8n tools with codex');
    fix('run:  n8n-codex setup');
    usable = false;
  }

  console.log('');
  return usable;
}
