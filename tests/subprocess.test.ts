import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it, vi } from "vitest";
import { environment } from "../src/agy/environment.ts";
import { run } from "../src/process/subprocess.ts";
import { fake } from "./setup.ts";

const cwd = fake();
it("reports missing CLI", async () => {
  await expect(run([], cwd(), { PATH: "/missing" }, 500)).rejects.toThrow("NOT_FOUND");
});
it("handles cancellation before spawn", async () => {
  await expect(run([], cwd(), environment(), 500, AbortSignal.abort())).rejects.toThrow("ABORTED");
});
it("times out", async () => {
  await expect(run(["hang"], cwd(), environment(), 100)).rejects.toThrow("TIMEOUT");
});
it("limits output", async () => {
  await expect(run(["large"], cwd(), environment(), 3000)).rejects.toThrow("OUTPUT_LIMIT");
});
it("force stops a process ignoring TERM on cancellation", async () => {
  const controller = new AbortController();
  const result = run(["ignore"], cwd(), environment(), 8000, controller.signal);
  const ready = join(cwd(), "ready");
  await vi.waitFor(() => expect(existsSync(ready)).toBe(true), { timeout: 2500 });
  const pid = Number(readFileSync(ready, "utf8"));
  controller.abort();
  await expect(result).rejects.toThrow("ABORTED");
  expect(() => process.kill(pid, 0)).toThrow();
}, 10000);
