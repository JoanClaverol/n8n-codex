/**
 * How to launch the codex CLI on this platform — the one place that knows
 * about the Windows quirk.
 *
 * npm installs codex on Windows as a `codex.cmd` shim, which Node refuses to
 * start without a shell (CVE-2024-27980 hardening). With a shell, Node no
 * longer accepts an args array quietly: it concatenates it unescaped and
 * prints a DEP0190 "can lead to security vulnerabilities" warning on every
 * call. So on Windows we build the command line ourselves — every argument
 * quoted — and pass no args array.
 *
 * Callers must only pass arguments that are safe inside double quotes: flags,
 * ids, paths, model names. Free-form text (a student's chat message) goes over
 * stdin, never through here.
 *
 * Returns { file, args, shell } for spawn / execFile / execFileSync.
 */
export function codexCommand(args = [], platform = process.platform) {
  if (platform !== 'win32') return { file: 'codex', args, shell: false };
  for (const a of args) {
    if (/["%\r\n]/.test(a)) throw new Error(`Unsupported character in codex argument: ${a}`);
  }
  return { file: ['codex', ...args.map((a) => `"${a}"`)].join(' '), args: [], shell: true };
}
