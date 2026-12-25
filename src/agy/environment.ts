import { delimiter, isAbsolute } from "node:path";

// Build a new environment. Never copy credentials or provider settings from Pi.
export function environment(source = process.env): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {};
  for (const key of [
    "HOME",
    "USER",
    "LANG",
    "LC_ALL",
    "TMPDIR",
    "XDG_CONFIG_HOME",
    "XDG_DATA_HOME",
    "XDG_CACHE_HOME",
  ]) {
    if (source[key]) env[key] = source[key];
  }
  env.PATH =
    (source.PATH ?? "")
      .split(delimiter)
      .filter((p) => isAbsolute(p))
      .join(delimiter) || "/usr/bin:/bin";
  return env;
}
