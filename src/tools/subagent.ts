import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";
import { client } from "../agy/client.ts";
import { defaultModel, defaultSeconds, maxSeconds } from "../config.ts";

export function registerSubagent(pi: ExtensionAPI) {
  pi.registerTool({
    name: "subagy",
    label: "Subagy",
    description:
      "Delegate a self-contained task in the current workspace to an agy subagent with its own context. It can explore code, edit files, and run commands without confirmation. Use only for trusted tasks.",
    promptSnippet:
      "Delegate codebase exploration, bulk reading, and repetitive work to an independent agy subagent.",
    promptGuidelines: [
      "Prefer subagy for broad searches, tracing dependencies, and reading many files when a summary can save context. For exploration, request read-only investigation and concise findings with file paths and line numbers.",
      "Delegate well-defined repetitive edits and documentation with clear scope and acceptance criteria. Avoid overlapping edits. Keep planning, complex reasoning, and final verification with the main agent.",
      "When delegating tests, specify the behavior and regression each test should catch. Avoid tests that merely mirror the implementation or increase coverage.",
      "Use subagy_info to discover models or check quota when needed. Use exact model IDs. Never delegate secrets.",
    ],
    parameters: Type.Object(
      {
        task: Type.String({
          minLength: 1,
          maxLength: 100000,
          description:
            "Self-contained instructions, scope and expected result. Maximum 100000 UTF-8 bytes.",
        }),
        model: Type.Optional(
          Type.String({ description: `Exact agy model ID. Defaults to ${defaultModel}` }),
        ),
        timeoutSeconds: Type.Optional(
          Type.Integer({
            minimum: 1,
            maximum: maxSeconds,
            description: `Total timeout in seconds. Defaults to ${defaultSeconds}`,
          }),
        ),
      },
      { additionalProperties: false },
    ),
    async execute(_id, params, signal, update, ctx) {
      update?.({
        content: [{ type: "text", text: `Delegating to ${params.model ?? defaultModel}…` }],
        details: {},
      });
      const { text, ...details } = await client(ctx.cwd, signal).delegate(params);
      return { content: [{ type: "text", text }], details };
    },
  });
}
