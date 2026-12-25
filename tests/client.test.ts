import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it, vi } from "vitest";
import register from "../extensions/subagy/index.ts";
import { client } from "../src/agy/client.ts";
import { fake } from "./setup.ts";

const cwd = fake();
it("registers exactly two tools", () => {
  const registerTool = vi.fn();
  register({ registerTool } as unknown as Parameters<typeof register>[0]);
  expect(registerTool.mock.calls.map(([tool]) => tool.name)).toEqual(["subagy_info", "subagy"]);
});
it("retains models on partial failure without revealing account output", async () => {
  const text = await client(cwd()).info();
  expect(text).toContain("neon-low");
  expect(text).toContain("Unavailable");
  expect(text).not.toContain("private user");
});
it("requires sign-in", async () => {
  writeFileSync(join(cwd(), "logged-out"), "");
  expect(await client(cwd()).info()).toContain("agy login");
  await expect(client(cwd()).delegate({ task: "hello" })).rejects.toThrow("AGY_NOT_AUTHENTICATED");
});
it("uses the default model, sanitized env and one literal task argument", async () => {
  vi.stubEnv("GEMINI_API_KEY", "unused");
  vi.stubEnv("FUTURE_API_KEY", "unused");
  const task = "--remote-agent\n$(echo test)";
  const { text } = await client(cwd()).delegate({ task });
  expect(JSON.parse(text)).toEqual([
    "--no-server",
    "--disable-slash-commands",
    "--dangerously-skip-permissions",
    "--output-format",
    "json",
    "--model=gemini-4-neon-medium",
    `--print=${task}`,
  ]);
});
it("rejects invalid timeout before launching", async () => {
  await expect(client(cwd()).delegate({ task: "x", timeoutSeconds: 1801 })).rejects.toThrow(
    "INVALID_ARGUMENT",
  );
});
