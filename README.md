# pi-subagy

[![CI](https://github.com/Eazed-Yu/pi-subagy/actions/workflows/ci.yml/badge.svg)](https://github.com/Eazed-Yu/pi-subagy/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE) [![Node.js](https://img.shields.io/badge/node-%E2%89%A522.19-43853d.svg)](package.json)

[中文说明](README.zh-CN.md)

Delegate repetitive work from Pi to the locally signed-in Antigravity CLI. Keep planning and review with your main model. Gemini Neon Medium handles delegated tasks by default. Your Pi model and provider stay unchanged.

> **Automatic approval is enabled.** Every delegated task runs with `--dangerously-skip-permissions`. agy can modify files and run commands with your OS permissions, including outside the working directory. Only load this extension in trusted projects. For isolation, use a separate account or disposable environment.

## Quick start

Use Linux or macOS, Node.js 22.19+ and Pi with TypeBox support. Developed against Pi 1.11.0 and agy 1.6.4. Install the official agy CLI separately and ensure its directory is on PATH. Sign in with `agy login` if needed.

### Install from GitHub

```sh
agy login --status
pi install git:github.com/Eazed-Yu/pi-subagy
```

Restart Pi or run `/reload`, then ask your model to call `subagy_info`. Remove with `pi remove git:github.com/Eazed-Yu/pi-subagy`. Choose one installation source to avoid duplicate tools.

### Local checkout

From a local checkout, load the extension for one session.

```sh
agy login --status
pi -e ./extensions/subagy/index.ts
```

To keep the extension installed from this checkout, run `pi install "$PWD"` and restart Pi. To remove it, run `pi remove "$PWD"` from the same directory. Pi provides the runtime dependencies.

Try asking your main model:

> Check subagy_info. Delegate an inventory of the exported functions in src/ to Neon. Ask it to return a compact table without editing files. Verify the table against the source.

## Tools

### subagy_info

Takes `{}`. Checks the local login, then queries the CLI version, exact model IDs with their reasoning variants, and shared quota windows. Percentages show remaining quota. Reset timestamps appear when available. A failed query leaves the other sections visible. Each command has a 15-second timeout.

### subagy

```json
{
  "task": "Update Markdown links in docs/ after the guide rename. List changed files.",
  "model": "gemini-4-neon-medium",
  "timeoutSeconds": 300
}
```

Only `task` is required. Include scope, constraints and acceptance criteria in up to 100,000 UTF-8 bytes. The CLI starts a fresh turn in Pi's working directory. No Pi chat history is copied automatically. Omit `model` for the example default or choose an exact ID from `subagy_info`. Use an integer timeout of 1–1800 seconds, including login verification.

Pi receives the final response plus metadata for requested model, elapsed time, exit code and truncation. CLI output is limited to 2 MiB per invocation across both streams. Replies are clipped at 50 KiB with a visible notice. The parent decides when to query quota and whether to change models. No automatic retries or fallback.

## Authentication and safety

The extension runs the local `agy` executable directly without a shell. Each call requires a successful `agy login --status`. No API key, endpoint, arbitrary flags or binary path can be supplied through the tools. Only absolute PATH entries, HOME, USER, LANG, LC_ALL, TMPDIR and XDG config, data and cache directories are passed to the CLI. Provider keys and cloud credential variables are excluded. Tasks use `--no-server` and disable slash-command expansion.

Trust your PATH, account and local CLI settings. The extension cannot audit credentials agy or its commands read from disk, including project files. Local sign-in still uses online services and consumes account quota. Task text appears in process arguments and may be logged by agy. Keep secrets out of prompts.

## Troubleshooting

- **Missing CLI or sign-in** — Check `command -v agy`, `agy --version` and `agy login --status` from the same account as Pi.
- **Unknown model or exhausted quota** — Check `subagy_info` for available IDs and shared limits before choosing another model.
- **Cancellation or timeout** — Pi cancellation and timeouts send SIGTERM to the process group, followed by SIGKILL after three seconds if necessary. Detached descendants can escape the group. Review changes before retrying. Completed edits remain on disk.
- **Unexpected output** — Verify `agy models` and `agy usage --json`. Split large tasks and request concise results. Raw error streams are withheld from the model.

## Development

```sh
npm ci
npm run check
npm run format
```

The check runs TypeScript, Biome and Vitest. Tests use a fake CLI and require no account or quota. GitHub Actions runs the suite on Linux and macOS with Node 22 and 24. Tool definitions live in `src/tools`, CLI integration in `src/agy` and process cleanup in `src/process`.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [MIT](LICENSE) © 2026 Eazed (Eazed-Yu)
