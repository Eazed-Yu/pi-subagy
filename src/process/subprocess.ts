import { spawn } from "node:child_process";
import { maxOutput } from "../config.ts";

export function run(
  args: string[],
  cwd: string,
  env: NodeJS.ProcessEnv,
  timeoutMs: number,
  signal?: AbortSignal,
) {
  return new Promise<{ stdout: string; stderr: string; code: number }>((resolve, reject) => {
    if (signal?.aborted) return reject(new Error("AGY_ABORTED: cancelled before launch"));
    const child = spawn("agy", args, {
      cwd,
      env,
      detached: true,
      stdio: ["ignore", "pipe", "pipe"],
    });
    const chunks: Buffer[] = [];
    const diagnostics: Buffer[] = [];
    let bytes = 0;
    let failure: Error | undefined;
    let grace: NodeJS.Timeout | undefined;
    let closed = false;
    function killGroup(sig: NodeJS.Signals) {
      if (!child.pid) return false;
      try {
        process.kill(-child.pid, sig);
        return true;
      } catch {
        return child.kill(sig);
      }
    }
    function finish() {
      clearTimeout(deadline);
      signal?.removeEventListener("abort", abort);
      if (failure) reject(failure);
      else if (child.exitCode === null)
        reject(new Error(`AGY_EXECUTION_FAILED: terminated by ${child.signalCode}`));
      else
        resolve({
          stdout: Buffer.concat(chunks).toString("utf8"),
          stderr: Buffer.concat(diagnostics).toString("utf8"),
          code: child.exitCode,
        });
    }
    function stop(message: string) {
      if (failure) return;
      failure = new Error(message);
      if (killGroup("SIGTERM")) {
        grace = setTimeout(() => {
          killGroup("SIGKILL");
          grace = undefined;
          child.stdout.destroy();
          child.stderr.destroy();
          if (closed) finish();
        }, 3000);
      }
    }
    const abort = () => stop("AGY_ABORTED: cancelled by Pi");
    const deadline = setTimeout(() => stop(`AGY_TIMEOUT: exceeded ${timeoutMs} ms`), timeoutMs);
    signal?.addEventListener("abort", abort, { once: true });
    // Drain stderr without forwarding login identifiers or raw CLI diagnostics.
    for (const stream of [child.stdout, child.stderr]) {
      stream.on("data", (data: Buffer) => {
        if (failure) return;
        bytes += data.length;
        if (bytes > maxOutput) stop("AGY_OUTPUT_LIMIT: CLI output exceeded 2 MiB");
        else (stream === child.stdout ? chunks : diagnostics).push(data);
      });
      stream.on("error", () => stop("AGY_EXECUTION_FAILED: cannot read CLI output"));
    }
    child.on("error", (err: NodeJS.ErrnoException) => {
      failure ??= new Error(
        err.code === "ENOENT"
          ? "AGY_NOT_FOUND: check agy in PATH and working directory"
          : `AGY_SPAWN_FAILED: ${err.code}`,
      );
    });
    child.once("close", () => {
      closed = true;
      if (grace && child.pid) {
        try {
          process.kill(-child.pid, 0);
          return;
        } catch {
          clearTimeout(grace);
        }
      }
      finish();
    });
  });
}
