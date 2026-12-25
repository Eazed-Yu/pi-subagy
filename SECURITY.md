# Security

Use [GitHub private vulnerability reporting](https://github.com/Eazed-Yu/pi-subagy/security/advisories/new) for suspected credential exposure, unintended command execution or other security issues. Include the affected revision, OS, Pi and agy versions, expected behavior and a minimal example with synthetic data. Please omit account identifiers, tokens, private files and full logs.

The current main branch is the maintenance target. Fixes are verified against the simulated CLI before release.

## Trust boundary

Delegated tasks run with `--dangerously-skip-permissions` and your OS permissions. Use only trusted repositories and task descriptions. A task can execute commands, access files outside the working directory and send context to online services.

The extension limits inherited environment variables and requires local login. It cannot prevent agy or its tools from reading files accessible to your account. Run in an isolated environment when handling sensitive material.
