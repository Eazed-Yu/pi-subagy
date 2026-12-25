#!/usr/bin/env node
import { existsSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
if (process.env.GEMINI_API_KEY || process.env.FUTURE_API_KEY) process.exit(5);
switch (args[0]) {
  case "login":
    console.log("private user");
    process.exit(existsSync("logged-out") ? 1 : 0);
    break;
  case "--version":
    console.log("1.6.4");
    break;
  case "models":
    console.log("neon-low\tNeon (Low)");
    break;
  case "usage":
    process.exit(2);
    break;
  case "hang":
    setInterval(() => {}, 10000);
    break;
  case "ignore":
    process.on("SIGTERM", () => {});
    writeFileSync("ready", String(process.pid));
    setInterval(() => {}, 10000);
    break;
  case "large":
    process.stdout.write("x".repeat(2100000));
    break;
  default:
    console.log(JSON.stringify({ status: "SUCCESS", response: JSON.stringify(args) }));
}
