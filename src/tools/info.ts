import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";
import { client } from "../agy/client.ts";

export function registerInfo(pi: ExtensionAPI) {
  pi.registerTool({
    name: "subagy_info",
    label: "Subagy info",
    description:
      "Check local agy login, available model IDs with reasoning variants, shared quota remaining and reset times.",
    parameters: Type.Object({}, { additionalProperties: false }),
    async execute(_id, _params, signal, _update, ctx) {
      const text = await client(ctx.cwd, signal).info();
      return { content: [{ type: "text", text }], details: {} };
    },
  });
}
