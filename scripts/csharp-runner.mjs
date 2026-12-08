#!/usr/bin/env node
/**
 * Baut den C#-Hilfsdienst (csharp-runner), falls er fehlt oder seine Quelltexte neuer sind.
 * Ohne .NET-SDK gibt es nur eine Warnung: Der SQL-Teil funktioniert trotzdem.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const project = path.join(root, "csharp-runner");
const dll = path.join(project, "bin", "Release", "net10.0", "CSharpRunner.dll");
const force = process.argv.includes("--force");

function newestSource(dir) {
  let newest = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "bin" || entry.name === "obj") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) newest = Math.max(newest, newestSource(full));
    else if (/\.(cs|csproj)$/.test(entry.name)) newest = Math.max(newest, statSync(full).mtimeMs);
  }
  return newest;
}

if (!force && existsSync(dll) && statSync(dll).mtimeMs >= newestSource(project)) process.exit(0);

const dotnet = process.env.DOTNET_PATH ?? "dotnet";
const probe = spawnSync(dotnet, ["--version"], { encoding: "utf8" });
if (probe.status !== 0) {
  console.warn("⚠ .NET-SDK nicht gefunden – der C#-Bereich ist ohne SDK nicht nutzbar (https://dotnet.microsoft.com/download).");
  process.exit(0);
}

console.log("• C#-Dienst wird gebaut …");
const res = spawnSync(dotnet, ["build", project, "-c", "Release", "--nologo", "-v", "quiet"], {
  stdio: "inherit",
  env: { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: "1", DOTNET_NOLOGO: "1" },
});
if (res.status !== 0) {
  console.error("✖ Der C#-Dienst konnte nicht gebaut werden.");
  process.exit(process.argv.includes("--strict") ? 1 : 0);
}
console.log("• C#-Dienst gebaut");
