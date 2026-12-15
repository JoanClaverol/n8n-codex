// CLI argument validation: beginners must get one clear line, never a stack.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { codexCommand } from '../src/codex-cmd.js';
import { docsMcpAddArgs, mcpAddArgs, mcpRegistration, parseArgs } from '../src/cli/args.js';
const cli = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'bin', 'cli.js');

function run(args) {
  return new Promise((resolve) => {
    execFile(process.execPath, [cli, ...args], (err, stdout, stderr) =>
      resolve({ code: err?.code ?? 0, stdout, stderr }));
  });
}

test('--help exits 0 and lists the options', async () => {
  const r = await run(['--help']);
  assert.equal(r.code, 0);
  assert.match(r.stdout, /--container=<name>/);
});

test('invalid ports are rejected with a clear message', async () => {
  for (const bad of ['--port=abc', '--port=0', '--port=70000', '--port=5.5']) {
    const r = await run([bad, 'list']);
    assert.equal(r.code, 1, `${bad} must exit 1`);
    assert.match(r.stderr, /Invalid --port value/);
    assert.ok(!r.stderr.includes('at '), 'no stack trace for beginners');
  }
});

test('https n8n URLs are rejected up front', async () => {
  const r = await run(['--n8n-url=https://example.com', 'list']);
  assert.equal(r.code, 1);
  assert.match(r.stderr, /http:\/\//);
});

test('unknown options are rejected with usage help', async () => {
  const r = await run(['--bogus']);
  assert.equal(r.code, 1);
  assert.match(r.stderr, /Unknown option: --bogus/);
});

test('an explicit --n8n-url is marked so port discovery never overrides it', () => {
  const auto = parseArgs(['list']);
  assert.equal(auto.cfg.n8nUrlExplicit, false);
  assert.equal(auto.cfg.n8nUrl, 'http://localhost:5678');
  const pinned = parseArgs(['--n8n-url=http://localhost:9999/', 'list']);
  assert.equal(pinned.cfg.n8nUrlExplicit, true);
  assert.equal(pinned.cfg.n8nUrl, 'http://localhost:9999', 'trailing slash stripped');
});

test('MCP registration carries non-default container/url flags', () => {
  const def = parseArgs(['list']);
  assert.deepEqual(mcpAddArgs(def.cfg), ['mcp', 'add', 'n8n-codex', '--', 'n8n-codex', 'mcp'],
    'defaults registered without flags');
  const custom = parseArgs(['--container=my-n8n', '--n8n-url=http://localhost:9999', 'list']);
  assert.deepEqual(mcpAddArgs(custom.cfg), [
    'mcp', 'add', 'n8n-codex', '--', 'n8n-codex', 'mcp', '--container=my-n8n', '--n8n-url=http://localhost:9999',
  ], 'chat tool calls must hit the same n8n the dashboard shows');
});

test('docs MCP registration targets the official GitBook server', () => {
  assert.deepEqual(docsMcpAddArgs(), ['mcp', 'add', 'n8n-docs', '--url', 'https://docs.n8n.io/~gitbook/mcp']);
});

// Regression: preflight used to accept ANY server named "n8n" — including
// n8n's own built-in MCP server — as ours, so the chat got the wrong tools.
test('only our own MCP entry counts as registered', () => {
  const builtIn = 'Name  Url  Status\nn8n       http://localhost:5678/mcp-server/http  enabled\nn8n-docs  https://docs.n8n.io/~gitbook/mcp  enabled\n';
  assert.deepEqual(mcpRegistration(builtIn), { registered: false, legacy: false }, 'a foreign "n8n" server is neither ours nor removable');
  const ours = 'Name       Command    Args  Env\nn8n-codex  n8n-codex  mcp   -\n';
  assert.deepEqual(mcpRegistration(ours), { registered: true, legacy: false });
  const preRename = 'Name  Command    Args                    Env\nn8n   n8n-codex  mcp --container=my-n8n  -\n';
  assert.deepEqual(mcpRegistration(preRename), { registered: false, legacy: true }, 'old installs are migrated');
});

// Windows launches codex through cmd.exe (it is a .cmd shim). Node warns
// (DEP0190) when an args array is combined with a shell, so the command line
// is pre-built and quoted — a tmpdir like "C:\Users\Ana Maria\..." survives.
test('codex launch: plain argv on POSIX, one quoted command line on Windows', () => {
  assert.deepEqual(codexCommand(['mcp', 'list'], 'darwin'), { file: 'codex', args: ['mcp', 'list'], shell: false });
  assert.deepEqual(codexCommand(['exec', '--cd', 'C:\\Users\\Ana Maria\\tmp', '-'], 'win32'),
    { file: 'codex "exec" "--cd" "C:\\Users\\Ana Maria\\tmp" "-"', args: [], shell: true });
  assert.throws(() => codexCommand(['--container=a" & calc "'], 'win32'), /Unsupported character/);
  assert.throws(() => codexCommand(['%PATH%'], 'win32'), /Unsupported character/);
});
