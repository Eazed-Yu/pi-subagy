import { expect, it } from "vitest";
import { models, quota, reply } from "../src/agy/parser.ts";

it("keeps full model IDs", () => expect(models("a-high\tA (High)\n")).toContain("a-high"));
it("displays zero and absent reset correctly", () => {
  const groups = [
    {
      name: "Shared",
      buckets: [
        { window: "5h", remaining_fraction: 0 },
        { window: "weekly", remaining_fraction: 0.9754, reset_time: "tomorrow" },
      ],
    },
  ];
  expect(quota(JSON.stringify({ command: { data: { groups } } }))).toContain(
    "5h 0.00%, weekly 97.54% (reset tomorrow)",
  );
});
it("rejects malformed output", () => {
  for (const parse of [models, quota, (s: string) => reply(s, 0)])
    expect(() => parse("bad")).toThrow("INVALID_OUTPUT");
});
it("distinguishes quota failures", () =>
  expect(() => reply("quota exceeded", 1)).toThrow("QUOTA_EXHAUSTED"));
it("limits reply without breaking unicode", () => {
  const r = reply(JSON.stringify({ status: "SUCCESS", response: "中".repeat(30000) }), 0);
  expect(r.truncated).toBe(true);
  expect(r.text).not.toContain("�");
});
