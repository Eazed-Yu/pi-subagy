import { expect, it } from "vitest";
import { environment } from "../src/agy/environment.ts";

it("passes only required environment and absolute PATH entries", () => {
  const parent = {
    HOME: "/home/test",
    PATH: ".::/usr/bin:tools",
    NODE_OPTIONS: "unused",
    GOOGLE_APPLICATION_CREDENTIALS: "unused",
    OPENAI_API_KEY: "unused",
    OTHER_SECRET: "unused",
  };
  expect(environment(parent)).toEqual({ HOME: parent.HOME, PATH: "/usr/bin" });
  expect(parent.OTHER_SECRET).toBe("unused");
});
