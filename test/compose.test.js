// The shipped docker-compose.yml must keep the course installation contract
// (WBS Module 3): container n8n, loopback port 5678, n8n_data volume at
// /home/node/.n8n, and the three required environment variables — plus the
// Module 6 Python runner, and it must install on a fresh machine with no .env.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import os from 'node:os';
import { N8N_IMAGE, exec, hasCompose } from './helpers.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const compose = await hasCompose();

test('compose file matches the course installation contract', { skip: !compose && 'docker compose unavailable' }, async () => {
  const { stdout } = await exec('docker', ['compose', 'config', '--format', 'json'], { cwd: root });
  const cfg = JSON.parse(stdout);
  const svc = cfg.services.n8n;

  assert.equal(svc.container_name, 'n8n');
  assert.match(svc.image, /^docker\.n8n\.io\/n8nio\/n8n:/);
  assert.equal(svc.restart, 'unless-stopped');

  const [port] = svc.ports;
  assert.equal(String(port.published), '5678');
  assert.equal(port.target, 5678);
  assert.equal(port.host_ip, '127.0.0.1', 'editor must not be exposed to the LAN');

  assert.equal(svc.environment.N8N_ENFORCE_SETTINGS_FILE_PERMISSIONS, 'true');
  assert.ok(svc.environment.GENERIC_TIMEZONE, 'GENERIC_TIMEZONE set');
  assert.ok(svc.environment.TZ, 'TZ set');

  const [vol] = svc.volumes;
  assert.equal(vol.type, 'volume');
  assert.equal(vol.source, 'n8n_data');
  assert.equal(vol.target, '/home/node/.n8n');
  assert.equal(cfg.volumes.n8n_data.name, 'n8n_data',
    'volume name must stay unprefixed so hand-made course installs are adopted');
});

test('fresh install needs no .env and ships a matching Python runner', { skip: !compose && 'docker compose unavailable' }, async (t) => {
  // a copy outside the repo: no .env next to it, and none of the variables set
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'compose-fresh-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.copyFileSync(path.join(root, 'docker-compose.yml'), path.join(dir, 'docker-compose.yml'));
  const env = { ...process.env };
  for (const k of ['N8N_VERSION', 'N8N_RUNNERS_AUTH_TOKEN', 'GENERIC_TIMEZONE', 'TZ', 'COMPOSE_PROJECT_NAME']) delete env[k];
  const { stdout } = await exec('docker', ['compose', 'config', '--format', 'json'], { cwd: dir, env });
  const cfg = JSON.parse(stdout);
  const { n8n, 'n8n-runner': runner } = cfg.services;

  assert.ok(!cfg.volumes.n8n_data.external, 'the volume must be created on a fresh machine');
  assert.equal(n8n.image, N8N_IMAGE, 'tests run against the version students install');
  const tag = (image) => image.split(':').pop();
  assert.match(tag(n8n.image), /^\d+\.\d+\.\d+$/, 'pinned, never latest');
  assert.equal(tag(runner.image), tag(n8n.image), 'n8n and runner versions must match');

  assert.equal(n8n.environment.N8N_RUNNERS_MODE, 'external');
  assert.ok(n8n.environment.N8N_RUNNERS_AUTH_TOKEN, 'a default token exists');
  assert.equal(runner.environment.N8N_RUNNERS_AUTH_TOKEN, n8n.environment.N8N_RUNNERS_AUTH_TOKEN);
  assert.equal(runner.environment.N8N_RUNNERS_TASK_BROKER_URI, 'http://n8n:5679');
  assert.equal(n8n.ports.length, 1, 'only the editor port is published — never the task broker');
  assert.ok(!runner.ports, 'the runner publishes nothing');
});
