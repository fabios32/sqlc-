#!/usr/bin/env node
/** Kopiert den Monaco-Editor nach public/monaco, damit er ohne CDN (offline) geladen werden kann. */
import { cpSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "node_modules", "monaco-editor", "min", "vs");
const dest = path.join(root, "public", "monaco", "vs");
const stamp = path.join(root, "public", "monaco", ".version");
const version = JSON.parse(readFileSync(path.join(root, "node_modules", "monaco-editor", "package.json"), "utf8")).version;

if (existsSync(stamp) && readFileSync(stamp, "utf8") === version) process.exit(0);
cpSync(src, dest, { recursive: true });
writeFileSync(stamp, version);
console.log(`• Monaco ${version} nach public/monaco kopiert`);
