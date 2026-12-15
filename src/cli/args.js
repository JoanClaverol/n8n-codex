/**
 * Parse CLI argv (already sliced past node + script). Pure — no printing,
 * no exiting. Returns one of:
 *   { help: true }                       — user asked for help
 *   { error, usage? }                    — bad input; usage: true appends HELP
 *   { cfg, cmd, arg }                    — ready to dispatch
 */
export function parseArgs(argv) {
  const cfg = {
    container: 'n8n',
    n8nUrl: 'http://localhost:5678', // course convention — adopted from docker when it differs (resolveN8nUrl)
    n8nUrlExplicit: false,
    dir: './n8n-workflows',
    port: 5680,
    codex: true,
    open: true,
  };

  const rest = [];
  for (const a of argv) {
    if (a === '--no-codex') cfg.codex = false;
    else if (a === '--no-open') cfg.open = false;
    else if (a.startsWith('--container=')) cfg.container = a.slice('--container='.length);
    else if (a.startsWith('--n8n-url=')) {
      cfg.n8nUrl = a.slice('--n8n-url='.length).replace(/\/$/, '');
      cfg.n8nUrlExplicit = true;
    }
    else if (a.startsWith('--dir=')) cfg.dir = a.slice('--dir='.length);
    else if (a.startsWith('--port=')) {
      cfg.port = Number(a.slice('--port='.length));
      if (!Number.isInteger(cfg.port) || cfg.port < 1 || cfg.port > 65535) {
        return { error: `Invalid --port value: ${a.slice('--port='.length)} (use a number between 1 and 65535)` };
      }
    }
    else if (a === '-h' || a === '--help') return { help: true };
    else if (a.startsWith('-')) return { error: `Unknown option: ${a}`, usage: true };
    else rest.push(a);
  }

  if (!cfg.n8nUrl.startsWith('http://')) {
    return { error: '--n8n-url must start with http:// — the dashboard proxy does not support https URLs.' };
  }

  const [cmd, arg] = rest;
  return { cfg, cmd, arg };
}

/** Name our MCP server is registered under in codex. Deliberately NOT "n8n":
 * that name is commonly taken by n8n's own built-in MCP server, and a name
 * clash made the chat talk to the wrong server. */
export const MCP_NAME = 'n8n-codex';

/** Read `codex mcp list` (text table): is our server registered, and is the
 * pre-rename entry (name "n8n", command `n8n-codex mcp`) still around? A
 * server named "n8n" that is NOT ours (e.g. n8n's built-in one) is left alone. */
export function mcpRegistration(listed) {
  return {
    registered: new RegExp(`^${MCP_NAME}\\s+n8n-codex\\s+mcp\\b`, 'm').test(listed),
    legacy: /^n8n\s+n8n-codex\s+mcp\b/m.test(listed),
  };
}

/** argv for `codex mcp add`: the registered server must target the same
 * container/URL as this invocation, or every chat tool call would silently
 * talk to the default container. Defaults are omitted to keep it short. */
export function mcpAddArgs(cfg) {
  const args = ['mcp', 'add', MCP_NAME, '--', 'n8n-codex', 'mcp'];
  if (cfg.container !== 'n8n') args.push(`--container=${cfg.container}`);
  if (cfg.n8nUrlExplicit) args.push(`--n8n-url=${cfg.n8nUrl}`);
  return args;
}

/** The free, no-auth n8n documentation MCP server (GitBook). Lets the AI look
 * up real node parameters instead of guessing. */
export const DOCS_MCP_URL = 'https://docs.n8n.io/~gitbook/mcp';

/** argv for `codex mcp add` of the docs server. Needs a codex build with
 * `--url` support — callers must treat failure as optional. */
export function docsMcpAddArgs() {
  return ['mcp', 'add', 'n8n-docs', '--url', DOCS_MCP_URL];
}

/** True when cfg carries MCP-relevant flags that differ from the defaults. */
export function mcpNeedsFlags(cfg) {
  return cfg.container !== 'n8n' || cfg.n8nUrlExplicit === true;
}
