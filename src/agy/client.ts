import { defaultModel, defaultSeconds, maxSeconds, queryMs } from "../config.ts";
import { run } from "../process/subprocess.ts";
import { environment } from "./environment.ts";
import { models, quota, reply } from "./parser.ts";

export function client(cwd: string, signal?: AbortSignal) {
  const env = environment();
  async function query(args: string[]) {
    const { code, stdout } = await run(args, cwd, env, queryMs, signal);
    if (code) throw new Error(`AGY_QUERY_FAILED: ${args[0]} exited ${code}`);
    return stdout.trim();
  }
  async function signedIn(ms = queryMs) {
    const { code } = await run(["login", "--status"], cwd, env, ms, signal);
    if (code > 1) throw new Error("AGY_AUTH_CHECK_FAILED: run agy login --status");
    return code === 0;
  }
  return {
    async info() {
      if (!(await signedIn())) return "Not signed in. Run agy login locally.";
      const sections = await Promise.allSettled([
        query(["--version"]),
        query(["models"]).then(models),
        query(["usage", "--json"]).then(quota),
      ]);
      if (signal?.aborted) throw new Error("AGY_ABORTED: cancelled by Pi");
      const labels = ["Version", "Models (ID and display name)", "Shared quota remaining"];
      return [
        "Signed in",
        ...sections.map(
          (r, i) =>
            labels[i] +
            "\n" +
            (r.status === "fulfilled" ? r.value : `Unavailable: ${r.reason.message}`),
        ),
      ].join("\n\n");
    },
    async delegate({
      task,
      model = defaultModel,
      timeoutSeconds = defaultSeconds,
    }: {
      task: string;
      model?: string;
      timeoutSeconds?: number;
    }) {
      if (
        !task.trim() ||
        task.includes("\0") ||
        Buffer.byteLength(task) > 100_000 ||
        !/^[-a-zA-Z0-9_.:/]{1,160}$/.test(model) ||
        !Number.isInteger(timeoutSeconds) ||
        timeoutSeconds < 1 ||
        timeoutSeconds > maxSeconds
      )
        throw new Error("AGY_INVALID_ARGUMENT: check task (1–100000 bytes), model ID and timeout");
      const start = performance.now();
      const budget = timeoutSeconds * 1000;
      if (!(await signedIn(Math.min(queryMs, budget))))
        throw new Error("AGY_NOT_AUTHENTICATED: run agy login locally");
      const remaining = Math.floor(budget - (performance.now() - start));
      if (remaining <= 0) throw new Error("AGY_TIMEOUT: deadline reached during login check");
      const { stdout, stderr, code } = await run(
        [
          "--no-server",
          "--disable-slash-commands",
          "--dangerously-skip-permissions",
          "--output-format",
          "json",
          `--model=${model}`,
          `--print=${task}`,
        ],
        cwd,
        env,
        remaining,
        signal,
      );
      return {
        ...reply(code ? `${stdout}\n${stderr}` : stdout, code),
        model,
        durationMs: Math.round(performance.now() - start),
        exitCode: code,
      };
    },
  };
}
