import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { registerInfo } from "../../src/tools/info.ts";
import { registerSubagent } from "../../src/tools/subagent.ts";

export default function (pi: ExtensionAPI) {
  registerInfo(pi);
  registerSubagent(pi);
}
