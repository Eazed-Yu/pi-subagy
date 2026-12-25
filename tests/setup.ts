import { chmodSync, copyFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, vi } from "vitest";
export function fake() {
  let cwd: string;
  beforeEach(() => {
    cwd = mkdtempSync(join(tmpdir(), "pi-agy-"));
    const file = join(cwd, "agy");
    copyFileSync(new URL("./fixtures/fake-agy.mjs", import.meta.url), file);
    chmodSync(file, 0o700);
    vi.stubEnv("PATH", [cwd, dirname(process.execPath)].join(":"));
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    rmSync(cwd, { recursive: true, force: true });
  });
  return () => cwd;
}
