# Contributing to pi-subagy

Use Node.js 22.19+ on Linux or macOS. Fork the repository and create a branch from `main`.

```sh
npm ci
npm run check
```

The suite uses a fake CLI. Keep CI independent of real accounts and model quota. For a parser change, include a small synthetic example matching the CLI format. For a lifecycle change, test cancellation and cleanup.

Run `npm run format` to apply Biome fixes. Update both READMEs for changes to tool behavior. In your pull request, describe the user-visible result and the checks you ran.

For an optional manual check, run `pi -e ./extensions/subagy/index.ts` from the checkout and ask Pi to call `subagy_info`. A real `subagy` task consumes quota and automatically approves commands. Use a disposable workspace and inspect its changes before retrying.

Keep account details, prompts, credentials and private paths out of logs and fixtures. See [SECURITY.md](SECURITY.md) for private reporting.
