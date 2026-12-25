import { maxReply } from "../config.ts";

function invalid(): never {
  throw new Error("AGY_INVALID_OUTPUT: unexpected CLI response, check agy version");
}
function parse(raw: string) {
  try {
    return JSON.parse(raw);
  } catch {
    invalid();
  }
}
export function models(raw: string) {
  const rows = raw.trim().split(/\r?\n/);
  if (!rows.every((line) => /^\S+\t.+/.test(line))) invalid();
  return rows.join("\n");
}

export function quota(raw: string) {
  const groups = parse(raw)?.command?.data?.groups;
  if (!Array.isArray(groups) || !groups.length) invalid();
  return groups
    .map((group) => {
      if (typeof group?.name !== "string" || !Array.isArray(group.buckets) || !group.buckets.length)
        invalid();
      const lines = group.buckets.map((bucket: Record<string, unknown>) => {
        const fraction = bucket?.remaining_fraction;
        if (
          typeof bucket?.window !== "string" ||
          typeof fraction !== "number" ||
          !(fraction >= 0 && fraction <= 1)
        )
          invalid();
        const reset =
          typeof bucket.reset_time === "string" && bucket.reset_time
            ? ` (reset ${bucket.reset_time})`
            : "";
        const percent = fraction > 0 && fraction < 0.0001 ? "<0.01" : (fraction * 100).toFixed(2);
        return `${bucket.window} ${percent}%${reset}`;
      });
      return `${group.name} — ${lines.join(", ")}\n${group.description ?? ""}`;
    })
    .join("\n");
}

export function reply(raw: string, code: number) {
  const result = code === 0 ? parse(raw) : undefined;
  if (code !== 0 || result?.status !== "SUCCESS") {
    if (/quota (?:is )?(?:exhausted|exceeded)|quota_exhausted|usage limit reached/i.test(raw))
      throw new Error("AGY_QUOTA_EXHAUSTED: check subagy_info before trying another model");
    if (!code && !result?.status) invalid();
    throw new Error(
      `AGY_EXECUTION_FAILED: agy exit ${code}, check model, account and quota via subagy_info`,
    );
  }
  const text = result.response;
  if (typeof text !== "string" || !text.trim()) invalid();
  const data = Buffer.from(text);
  const truncated = data.length > maxReply;
  return {
    text: truncated
      ? new TextDecoder().decode(data.subarray(0, maxReply), { stream: true }) +
        "\n[Response truncated]"
      : text,
    truncated,
  };
}
