import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";
import { client } from "../agy/client.ts";
import { defaultModel, defaultSeconds, maxSeconds } from "../config.ts";

export function registerSubagent(pi: ExtensionAPI) {
  pi.registerTool({
    name: "subagy",
    label: "Subagy",
    description:
      "Delegate a self-contained task in the current workspace. agy can edit files and run commands without permission prompts. Use only for trusted tasks.",
    promptSnippet:
      "Delegate repetitive bulk work to Gemini Neon (auto-approved edits and commands).",
    promptGuidelines: [
      "Consider subagy for bulk reading, mechanical edits, documentation and basic tests. Keep planning, review and verification with the parent. Specify scope and acceptance criteria and avoid overlapping edits.",
      "Use subagy_info when choosing a model or checking quota. Use exact IDs including reasoning suffixes. Never delegate secrets.",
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
