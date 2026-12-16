# n8n-codex

Build [n8n](https://n8n.io) workflows by chatting with an AI — and watch the canvas
update live while you talk.

![The chat next to the live n8n canvas — you type what you want, the AI edits the workflow and the canvas updates](docs/screenshots/chat.webp)

## What you need (every operating system)

| Tool | Why | Check it works |
|---|---|---|
| [Git](https://git-scm.com/downloads) | downloads this repo | `git --version` |
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) — on Linux, [Docker Engine](https://docs.docker.com/engine/install/) | runs n8n | `docker compose version` |
| [Node.js](https://nodejs.org) **18 or newer** (pick the LTS installer) | runs this tool and the AI | `node --version` |
| A [ChatGPT](https://chatgpt.com) account | signs the AI in | — |

Each "check" command should print a version number, not an error. Two rules
that prevent most install problems:

- **New installs need a new terminal.** If a command is "not found" right after
  you installed it, close the terminal and open a fresh one — installers only
  update the PATH of *new* windows.
- **Docker Desktop must be running.** Installing it is not enough: start the
  app and wait until it says "Engine running" (whale icon steady) before typing
  any `docker` command.

Everything is typed into a **terminal**: *Terminal* on macOS, *PowerShell* on
Windows. Paste one line, press Enter, wait for it to finish, then the next.
The setup creates a folder called `n8n-codex` wherever your terminal is when
you run `git clone` (normally your home folder) — remember where it is, you
need it again for updates.

## One-time setup (~10 min)

> **Do you already have n8n in Docker?** If you installed n8n before (for
> example in a course), **skip the `docker compose up -d` step** below. You
> don't need a second n8n: this tool works with the one you have, as long as it
> is version 3.x.
>
> Not sure? Run `docker ps -a` and look for `n8nio/n8n` in the IMAGE column. If
> it is there, you have one. Its name is in the last column; if that is not
> `n8n`, start the tool with `n8n-codex --container=<its name>`.
>
> Already ran it and got *"container name "/n8n" is already in use"*? Nothing is
> broken. **Do not remove that container, your workflows may be inside it.**
> Continue with the step after `docker compose up -d`.

Open the section for your operating system and follow it top to bottom.

<details>
<summary><b>macOS</b> — Apple Silicon or Intel</summary>

1. Install **Docker Desktop for Mac** — the download page offers two builds.
   Check yours under  → *About This Mac*: "Apple M1/M2/M3/M4" → **Apple
   Silicon**; "Intel" → **Intel chip**. Open Docker Desktop once and wait for
   "Engine running".
2. Install **Node.js LTS** from [nodejs.org](https://nodejs.org) (the `.pkg`
   installer). Git is already on macOS (the first `git` run may install the
   command-line tools — accept it).
3. Open **Terminal** (⌘-Space, type "Terminal") and paste one line at a time:

```sh
git clone https://github.com/JoanClaverol/n8n-codex.git && cd n8n-codex
```

Only if you **don't** have n8n in Docker yet, install and start it:

```sh
docker compose up -d
```

Then install the AI assistant, sign in with your ChatGPT account, and install
this tool:

```sh
npm install -g @openai/codex
codex login
npm install -g .
```

If an `npm install -g` line fails with `EACCES` / "permission denied", run the
same line with `sudo ` in front (it will ask for your Mac password).

</details>

<details>
<summary><b>Windows</b> — PowerShell (the standard way)</summary>

1. Install **[Git for Windows](https://git-scm.com/download/win)** (default
   options are fine), **Docker Desktop for Windows** (it sets up WSL 2 for
   you — say yes and reboot if asked), and **Node.js LTS** from
   [nodejs.org](https://nodejs.org) (the `.msi` installer).
2. Start Docker Desktop and wait for "Engine running".
3. Open **PowerShell** (Start menu, type "PowerShell") and paste one line at a
   time — on Windows each line must be run separately:

```powershell
git clone https://github.com/JoanClaverol/n8n-codex.git
cd n8n-codex
```

Only if you **don't** have n8n in Docker yet, install and start it:

```powershell
docker compose up -d
```

Then install the AI assistant, sign in with your ChatGPT account, and install
this tool:

```powershell
npm install -g @openai/codex
codex login
npm install -g .
```

Windows quirks, in the order you may hit them:

- *"'git' is not recognized"* (or npm/node/codex) right after installing →
  close PowerShell and open a new one.
- *"running scripts is disabled on this system"* → run
  `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`,
  answer `Y`, and retry the failed command. One time only.
- Docker Desktop shows *"WSL update required"* / *"WSL 2 is not installed"* →
  open PowerShell **as Administrator** (right-click → *Run as administrator*),
  run `wsl --update`, reboot, start Docker Desktop again.
- Docker Desktop complains that *virtualization is not enabled* → it has to be
  switched on in the PC's BIOS/UEFI; ask your instructor, it is a one-time
  setting that differs per laptop brand.
- Windows Firewall may ask whether to allow Docker or Node — allow it on
  *private* networks. Nothing here is reachable from other computers anyway.
- Prefer **Git Bash**? The same commands work there unchanged.

</details>

<details>
<summary><b>Windows</b> — inside WSL 2 (if you prefer a Linux shell)</summary>

1. Install **Docker Desktop for Windows**, then enable it for your distro:
   Settings → *Resources* → *WSL integration* → toggle your distro on.
2. In your WSL terminal, install Node 18+ — Ubuntu's default `apt` Node is too
   old, so use [nvm](https://github.com/nvm-sh/nvm):

```sh
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.7/install.sh | bash
exec bash                         # reload the shell so nvm is available
nvm install --lts
```

3. Then the same steps as everywhere:

```sh
git clone https://github.com/JoanClaverol/n8n-codex.git && cd n8n-codex
```

Only if you **don't** have n8n in Docker yet, install and start it:

```sh
docker compose up -d
```

Then install the AI assistant, sign in with your ChatGPT account, and install
this tool:

```sh
npm install -g @openai/codex
codex login                       # if no browser opens, copy the printed URL into your Windows browser
npm install -g .
```

WSL shares ports with Windows, so the dashboard still opens at
http://localhost:5680 in your normal Windows browser.

</details>

<details>
<summary><b>Linux</b></summary>

1. Install **Docker Engine + the compose plugin** for your distro:
   https://docs.docker.com/engine/install/ (no Docker Desktop needed). Then
   either add yourself to the docker group — `sudo usermod -aG docker $USER`,
   log out and back in — or prefix every `docker` command with `sudo`.
2. Install Node 18+. Distro packages are often too old — check with
   `node --version`; if in doubt use [nvm](https://github.com/nvm-sh/nvm):

```sh
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.7/install.sh | bash
exec bash
nvm install --lts
```

3. Then:

```sh
git clone https://github.com/JoanClaverol/n8n-codex.git && cd n8n-codex
```

Only if you **don't** have n8n in Docker yet, install and start it:

```sh
docker compose up -d
```

Then install the AI assistant, sign in with your ChatGPT account, and install
this tool:

```sh
npm install -g @openai/codex
codex login                       # if no browser opens, copy the printed URL into one
npm install -g .
```

If `npm install -g` fails with `EACCES`, you installed Node system-wide: rerun
with `sudo`, or switch to nvm (above), which never needs sudo.

</details>

### Check that it worked (all systems)

`docker compose up -d` downloads n8n the first time — a few minutes on a slow
connection; wait until you get your prompt back. Then:

```sh
docker ps --format "{{.Names}}: {{.Status}}"
```

must list both containers as `Up` (the first can say `health: starting` for
half a minute):

```text
n8n_python_runner: Up 20 seconds
n8n: Up 50 seconds (healthy)
```

If you kept the n8n you already had, you only see your own container, without
`n8n_python_runner`. That is fine.

And `n8n-codex --help` must print a list of commands. If it says "not found",
open a new terminal and try again.

### First time only: your n8n account and a first workflow

1. Open http://localhost:5678 and create the n8n owner account (email, name,
   password with 8+ characters, a number, and a capital letter). The account
   lives only on your computer.
2. In n8n, create a new workflow, give it a name, and add any first node (a
   manual trigger is enough) so it gets saved.
   n8n-codex lists the workflows that exist in n8n; with none, the dashboard has
   nothing to show yet.

Timezone or version overrides go in `.env` (copy `.env.example`) — optional.

`docker compose up -d` starts two containers: **n8n** itself and a small
**Python runner** next to it. The runner is what lets a Code node run Python
(pick *Python* as the language in the node) — nothing to configure.

### Already have n8n in Docker?

**The simple way: keep it.** If your n8n is version 3.x, skip
`docker compose up -d`, here and when updating. n8n-codex works with the
container you have (if it is not called `n8n`, start the tool with
`n8n-codex --container=<its name>`).

**To switch to the n8n from this repo** (it adds the Python runner), first check
where your workflows are stored. `docker ps -a` shows the container's name; if
it is not `n8n`, use that name in the commands below:

```sh
docker inspect -f "{{range .Mounts}}{{.Name}} {{.Destination}} {{end}}" n8n
```

- It prints `n8n_data /home/node/.n8n` → your workflows are in the `n8n_data`
  volume, and the new n8n will use them. Put the old container aside and start
  the new one, one line at a time:

  ```sh
  docker stop n8n
  docker rename n8n n8n-old
  docker compose up -d
  ```

- It prints **anything else, or nothing** → **stop here.** Your workflows are
  somewhere the new n8n will not look, possibly only inside the container. Keep
  using the n8n you have, or ask your instructor.

**Never run `docker rm` on your old n8n to fix an error.** If your workflows are
only inside that container, it deletes them, your credentials and the encryption
key, with no way back. Renaming it deletes nothing.

## Every day after that

Make sure Docker Desktop is running (macOS/Windows — on Linux the daemon starts
itself), then:

```sh
n8n-codex
```

That's it. It checks everything (and starts n8n for you if it's stopped):

```text
Checking your setup…
  ✓ n8n is running
  ✓ AI assistant (codex) is installed
  ✓ codex is logged in
  ✓ connected codex to n8n (first-time setup)
  ✓ connected codex to the n8n docs (smarter node suggestions)

Ready! Open http://localhost:5680 in your browser  (keep this window open; Ctrl-C stops it)
```

A red `✗` means something is missing — the yellow `→` line right under it is the
exact command that fixes it; run it, then run `n8n-codex` again.

Your browser then opens http://localhost:5680 — a list of your workflows:

![The dashboard: your workflows with a Chat button on each](docs/screenshots/dashboard.webp)

The first time you open a workflow here, the canvas shows n8n's sign-in page: use
the same email and password as on http://localhost:5678. It is the same n8n, but
each address keeps its own login, so signing in on one never signs you out of the
other.

Click **Chat** on a workflow and just say what you want:

> add an HTTP Request node that fetches a random joke from
> https://official-joke-api.appspot.com/random_joke and connect it after the trigger

The n8n canvas sits right next to the chat and refreshes itself every time the AI
saves. You can say things like "actually, undo that" or "explain what this workflow
does" — the conversation remembers context.
The model picker in each workflow chat is loaded from your installed Codex CLI, so it
only shows models currently available to Codex. Your choice is remembered for that
workflow in the browser and can be changed between messages.

Keep the terminal window open while you work; Ctrl-C stops the tool.

Two addresses, two jobs — both only reachable from your own computer:

| Address | What it is |
|---|---|
| http://localhost:5680 | **n8n-codex** — the dashboard and the chat (only while `n8n-codex` runs in a terminal) |
| http://localhost:5678 | **n8n** itself — always on while Docker runs |

### Python in Code nodes

Add a **Code** node, set its *Language* to **Python**, and write normal Python —
or ask the chat: "add a Code node in Python that keeps only the items where
price is above 10". It runs in the `n8n_python_runner` container that
`docker compose up -d` started for you; there is nothing to install.

### Stopping, and removing everything

```sh
docker compose down          # stop n8n (run in the n8n-codex folder) — workflows are kept
docker compose up -d         # start it again
```

To remove it all for good: `npm uninstall -g n8n-codex`, then
`docker compose down -v` in the folder — **`-v` deletes your n8n workflows and
credentials**, so only do it when you really want a clean slate.

### Active workflows (the status badge)

Every workflow on the dashboard shows an **active** / **inactive** badge — click
it to flip the switch. Here's what it means:

- **Active** = the workflow's *triggers are armed*. A Schedule trigger fires on
  its own, a Webhook trigger answers calls from the internet — no clicking
  needed. **Inactive** = the workflow only runs when you test it manually in the
  editor. Nothing is deleted either way; it's just on/off.
- **You can have as many active workflows as you like.** Each one listens
  independently — a daily report, a webhook, and a mail poller can all be active
  at once without getting in each other's way. (The only clash n8n refuses: two
  active workflows listening on the *same* webhook URL.)
- **It needs a trigger.** n8n refuses to activate a workflow that has no trigger
  node (schedule, webhook, …) — the dashboard shows n8n's reason when that happens.
- **Edits keep it on.** When the AI (or `push` / `restore`) changes an active
  workflow, n8n-codex publishes the new version right away, so it keeps running —
  no restart, no off/on dance; n8n picks the change up in about 10 seconds. If
  the edited version can't be activated (say the trigger was removed), the change
  is still saved, the workflow is switched **off**, and you are told so.

n8n-codex targets **n8n 3.x** (it uses n8n's `publish:workflow` /
`unpublish:workflow` commands).

## Updating

Got told there's a new version? Updating takes a minute and never touches your
workflows or backups (workflows live in Docker's `n8n_data` volume, backups in
`~/.n8n-codex/backups/` — neither is affected).

1. If `n8n-codex` is running in a terminal, stop it with **Ctrl-C**.
2. Go to the folder you cloned during setup:

   ```sh
   cd path/to/n8n-codex        # e.g. cd ~/n8n-codex
   ```

3. Download the new version and reinstall the command from it — on Windows
   PowerShell run the lines one at a time:

   ```sh
   git pull --ff-only
   npm install -g .
   docker compose up -d        # applies n8n changes (e.g. adds the Python runner)
   ```

   Using an n8n you installed yourself? Skip the last line — see
   [Already have n8n in Docker?](#already-have-n8n-in-docker)

4. Start it again: `n8n-codex`. Done.

These commands are safe to run as often as you like — if there's nothing new,
they simply do nothing.

If a command complains:

| Message | Fix |
|---|---|
| `fatal: not a git repository` | You're not in the right folder — `cd` into the folder where you ran `git clone` during setup |
| `git pull` refuses because of local changes | You edited files inside the folder. Keep your edits out of the way with `git stash`, run `git pull --ff-only` again, then `git stash pop` |
| `EACCES` / permission denied | Rerun as `sudo npm install -g .` (macOS/Linux) |

The Codex CLI and n8n itself are updated separately, whenever you want:

```sh
npm install -g @openai/codex@latest   # newest Codex CLI
```

The n8n version is pinned in `docker-compose.yml` (n8n and its Python runner
must always be the same version), so it moves when you update this repo. To try
another 3.x version yourself, set `N8N_VERSION=<version>` in `.env` and run
`docker compose up -d` — your data is kept.

Run `n8n-codex` afterward — its setup check verifies the Codex MCP registration
automatically and repairs it when needed.

## How it works (for the curious)

n8n stores workflows in a database, not files. `n8n-codex` exposes them to the
[Codex CLI](https://github.com/openai/codex) two ways:

- **MCP tools** (`list_workflows`, `get_workflow`, `update_workflow`) — registered
  automatically with codex as a server named `n8n-codex` (so it never collides
  with n8n's own built-in MCP server, usually registered as `n8n`); any codex conversation can edit your workflows, including the
  dashboard chat, which drives `codex exec` behind the scenes. The official
  [n8n docs MCP server](https://docs.n8n.io/connect/connect-to-n8n-docs-mcp-server)
  is registered too (when your codex version supports it), so the AI can look up
  real node documentation instead of guessing.
- **A file bridge** — `n8n-codex <workflow-id>` pulls a workflow to
  `./n8n-workflows/<name>-<id>/workflow.json`, opens codex there, and auto-deploys
  every save. Useful when you want to see or hand-edit the JSON.

The dashboard also proxies n8n through its own port so the canvas can live in an
iframe beside the chat and reload after each save.

### Other ways to edit (optional)

- **Plain codex in a terminal** — codex has the n8n tools everywhere, so any codex
  conversation can say "add a Set node to my workflow <id>".
- **File-based session** — `n8n-codex <workflow-id>` (the id is in the n8n URL) pulls
  the workflow to `./n8n-workflows/<name>-<id>/workflow.json`, opens codex there, and
  auto-deploys every save. Good for inspecting or hand-editing the JSON.

### All commands

```sh
n8n-codex list          # all workflows with ids
n8n-codex pull <id>     # just download workflow.json
n8n-codex push <id>     # deploy your local workflow.json
n8n-codex watch <id>    # auto-deploy on save, use your own editor instead of codex
n8n-codex --help        # all options (custom container name, ports, folders)
n8n-codex setup         # register the n8n MCP server with codex (run once)
n8n-codex mcp           # the MCP server itself (codex launches this; not for humans)
```

## Security: what this can and cannot touch

- **Nothing is exposed to the network.** n8n (5678) and the dashboard (5680)
  listen on `127.0.0.1` only — other people on the same Wi-Fi cannot open
  them. The dashboard also refuses any change (chat message, on/off switch)
  that some other web page in your browser tries to send to it behind your back.
- **n8n-codex gives the AI three tools:** list workflows, read a workflow, save
  a workflow. None of them can read your n8n credentials (they are never part
  of workflow JSON) or delete a workflow, and every save is backed up first.
  In the dashboard chat, Codex otherwise runs inside its own sandbox in an
  empty temporary folder — not in your documents.
- **What the AI *can* do is change workflows** — in the dashboard chat it is
  told to stay on the one workflow you opened, but treat that as a strong
  habit, not a lock. Read what it changed before you activate a workflow that
  sends email, spends money, or calls paid APIs.
- **Your prompts and workflow JSON go to OpenAI** (that is how Codex works,
  under your own ChatGPT account). Don't paste passwords or API keys into the
  chat — put them in n8n *Credentials*, which stay on your machine.
- **`.env` and `n8n-workflows/` are never committed** (they are in
  `.gitignore`). If you back up the `n8n_data` Docker volume, keep that file
  private: it contains your credentials and the key that decrypts them.

## Safety

- **The canvas locks while the AI works.** During a chat turn the embedded editor is
  covered by a lock screen, and any save you attempt to that workflow is rejected
  until the AI finishes — no more two-writers accidents.
- **Every AI change is backed up first.** Before each save, the previous state is
  snapshotted to `~/.n8n-codex/backups/<workflow-id>/` (the newest 30 are kept).
- **Undo from the terminal:** `n8n-codex restore <id>` puts back the state before the
  last saved change; run it again to go further back.
- You can hide the chat with the ⟩ button — the AI keeps working, the canvas keeps
  updating, and the 💬 rail blinks when there's a new reply.
- **Start over with ↻.** The refresh button wipes the conversation (the AI forgets
  everything, even mid-reply) and re-homes the chat onto whatever saved workflow the
  canvas is currently showing — handy after navigating the embedded editor somewhere
  else. If the canvas isn't on a saved workflow, the chat stays on its current one.
- Invalid workflow JSON is never deployed — it's rejected with an error instead.
- An **active** workflow stays active after an edit — see
  [Active workflows](#active-workflows-the-status-badge).
- Credentials are never stored in workflow JSON (only credential *references*), so
  the files are safe to share or commit.

### Tests (for maintainers)

`npm test` runs the suite with Node's built-in runner (no dependencies). Codex
is faked by a recording shim, so the tests verify exactly what n8n-codex passes
(argv + stdin) without spending quota; Docker-based tests spin up a throwaway
n8n container and never touch your real one. CI runs everything on every
commit (Ubuntu + Windows). `REAL_CODEX=1 npm test` adds one true-integration
smoke test against the real codex CLI (needs `codex login`, costs quota).
Tests are not part of the installed package — students never download them.


## Troubleshooting

| Symptom | Fix |
|---|---|
| `Docker CLI not found` | Install/start Docker Desktop |
| `no n8n container found` | `docker compose up -d` in this folder; or `n8n-codex --container=<your-name>` |
| Chat says codex is not logged in | Run `codex login` once |
| `Port 5680 is already in use` | Dashboard already running — just open http://localhost:5680 |
| `codex not found on PATH` | `npm install -g @openai/codex` (session keeps watching meanwhile) |
| Dashboard says "No workflows yet" | Create and name a workflow in n8n (http://localhost:5678) first, then reload |
| `docker compose up -d`: *"port is already allocated"* (5678) | Another n8n is probably already running. Do not delete it — see [Already have n8n in Docker?](#already-have-n8n-in-docker) |
| `docker compose up -d`: *"container name "/n8n" is already in use"* | You already have an n8n container. Do not delete it — see [Already have n8n in Docker?](#already-have-n8n-in-docker) |
| `n8n-codex` worked before, now "not found" / "Cannot find module" | You moved or deleted the `n8n-codex` folder — `cd` into where it is now and run `npm install -g .` again |
| Changes not visible in n8n | Refresh the browser tab |
| Python Code node fails or never finishes | The runner isn't up: `docker compose up -d` in this folder, then `docker logs n8n_python_runner` |
| `command not found` / `not recognized` right after an install | Close the terminal and open a new one — PATH updates only reach new windows |
| `EACCES` / permission denied during `npm install -g` | Rerun with `sudo` (macOS/Linux), or install Node via [nvm](https://github.com/nvm-sh/nvm) |
| PowerShell: "running scripts is disabled on this system" | `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`, answer `Y`, retry |
| `Cannot connect to the Docker daemon` | Start Docker Desktop and wait for "Engine running"; Linux: `sudo systemctl start docker` |
| WSL: `docker: command not found` | Docker Desktop → Settings → Resources → WSL integration → enable your distro |
| `node --version` shows v17 or older | Install the LTS from [nodejs.org](https://nodejs.org) (or `nvm install --lts`), then reopen the terminal |
