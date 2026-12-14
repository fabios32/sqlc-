#!/usr/bin/env node
/**
 * Richtet die Übungsdatenbanken in einer MySQL-kompatiblen Cloud-Datenbank ein (getestet für TiDB Cloud).
 *
 *   1. Zugangsdaten des Admin-Kontos in .env.remote eintragen (Datei wird nicht eingecheckt):
 *        REMOTE_DB_HOST=gateway01.eu-central-1.prod.aws.tidbcloud.com
 *        REMOTE_DB_PORT=4000
 *        REMOTE_DB_USER=xxxxxxxx.root
 *        REMOTE_DB_PASSWORD=…
 *   2. npm run db:remote
 *
 * Das Skript lädt ByceDB, ByceDB_Pruef, Busunternehmen und Busunternehmen_Pruef, legt ein Leser-Konto mit
 * reinem SELECT-Recht an und schreibt die Werte für Vercel in .env.vercel (ebenfalls nicht eingecheckt).
 *
 *   npm run db:remote -- --nur-bus
 *     lädt nur die Busunternehmen-Datenbanken neu und gibt dem bestehenden Leser-Konto Leserechte darauf.
 *     Passwort und Vercel-Werte bleiben unverändert.
 */
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envFile = path.join(root, ".env.remote");
const DB_NAME = "ByceDB";
const DB_CHECK_NAME = "ByceDB_Pruef";
const BUS_NAME = "Busunternehmen";
const BUS_CHECK_NAME = "Busunternehmen_Pruef";
const onlyBus = process.argv.includes("--nur-bus");

function readEnv(file) {
  const env = {};
  if (!existsSync(file)) return env;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return env;
}

const env = { ...readEnv(envFile), ...process.env };
const missing = ["REMOTE_DB_HOST", "REMOTE_DB_USER", "REMOTE_DB_PASSWORD"].filter((k) => !env[k]);
if (missing.length) {
  console.error(`✖ In .env.remote fehlt: ${missing.join(", ")} (siehe Kommentar oben in scripts/db-remote.mjs).`);
  process.exit(1);
}

// TiDB Cloud Serverless verlangt für alle Benutzer dasselbe Präfix wie beim Admin-Konto ("xxxx.root").
const prefix = env.REMOTE_DB_USER.includes(".") ? env.REMOTE_DB_USER.split(".")[0] + "." : "";
const reader = `${prefix}sqltrainer`;
const readerPassword = randomBytes(18).toString("base64url");

const c = await mysql.createConnection({
  host: env.REMOTE_DB_HOST,
  port: Number(env.REMOTE_DB_PORT ?? 4000),
  user: env.REMOTE_DB_USER,
  password: env.REMOTE_DB_PASSWORD,
  ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true },
  multipleStatements: true,
  charset: "utf8mb4",
});

async function loadBus() {
  const bus = readFileSync(path.join(root, "db", "busunternehmen.sql"), "utf8");
  const busPruef = readFileSync(path.join(root, "db", "busunternehmen_pruef.sql"), "utf8");
  console.log(`• Lade ${BUS_NAME} und ${BUS_CHECK_NAME} …`);
  await c.query(`DROP DATABASE IF EXISTS \`${BUS_NAME}\``);
  await c.query(bus);
  await c.query(`DROP DATABASE IF EXISTS \`${BUS_CHECK_NAME}\``);
  await c.query(bus.replace(/\bBusunternehmen\b/g, BUS_CHECK_NAME));
  await c.query(`USE \`${BUS_CHECK_NAME}\`;\n${busPruef}`);
  await c.query(`GRANT SELECT ON \`${BUS_NAME}\`.* TO '${reader}'@'%'`);
  await c.query(`GRANT SELECT ON \`${BUS_CHECK_NAME}\`.* TO '${reader}'@'%'`);
  const [[n]] = await c.query(`SELECT (SELECT COUNT(*) FROM \`${BUS_NAME}\`.fahrt) AS sichtbar, (SELECT COUNT(*) FROM \`${BUS_CHECK_NAME}\`.fahrt) AS pruef`);
  console.log(`• Kontrolle: ${n.sichtbar} Fahrten in ${BUS_NAME}, ${n.pruef} in ${BUS_CHECK_NAME}`);
}

if (onlyBus) {
  try {
    await loadBus();
  } finally {
    await c.end();
  }
  console.log("✔ Busunternehmen geladen. Leser-Konto und Vercel-Werte sind unverändert.");
  process.exit(0);
}

try {
  const dump = readFileSync(path.join(root, "db", "byce_komplett.sql"), "utf8");
  const pruef = readFileSync(path.join(root, "db", "pruefdaten.sql"), "utf8");

  console.log(`• Lade ${DB_NAME} …`);
  await c.query(`DROP DATABASE IF EXISTS \`${DB_NAME}\``);
  await c.query(dump);
  console.log(`• Lade ${DB_CHECK_NAME} (Beispieldaten + Prüfdaten) …`);
  await c.query(`DROP DATABASE IF EXISTS \`${DB_CHECK_NAME}\``);
  await c.query(dump.replace(/\bByceDB\b/g, DB_CHECK_NAME));
  await c.query(`USE \`${DB_CHECK_NAME}\`;\n${pruef}`);

  console.log(`• Lege Leser-Konto '${reader}' an (nur SELECT) …`);
  await c.query(`DROP USER IF EXISTS '${reader}'@'%'`);
  await c.query(`CREATE USER '${reader}'@'%' IDENTIFIED BY ?`, [readerPassword]);
  await c.query(`GRANT SELECT ON \`${DB_NAME}\`.* TO '${reader}'@'%'`);
  await c.query(`GRANT SELECT ON \`${DB_CHECK_NAME}\`.* TO '${reader}'@'%'`);

  const [[counts]] = await c.query(
    `SELECT (SELECT COUNT(*) FROM \`${DB_NAME}\`.Kunden) AS kunden, (SELECT COUNT(*) FROM \`${DB_CHECK_NAME}\`.Kunden) AS kundenPruef`,
  );
  console.log(`• Kontrolle: ${counts.kunden} Kunden in ${DB_NAME}, ${counts.kundenPruef} in ${DB_CHECK_NAME}`);
  await loadBus();
} finally {
  await c.end();
}

const out = [
  "# Werte für Vercel → Project Settings → Environment Variables (nicht einchecken)",
  `DB_HOST=${env.REMOTE_DB_HOST}`,
  `DB_PORT=${env.REMOTE_DB_PORT ?? 4000}`,
  `DB_USER=${reader}`,
  `DB_PASSWORD=${readerPassword}`,
  `DB_NAME=${DB_NAME}`,
  `DB_CHECK_NAME=${DB_CHECK_NAME}`,
  "DB_SSL=true",
  "",
].join("\n");
writeFileSync(path.join(root, ".env.vercel"), out);
console.log("✔ Fertig. Die Werte für Vercel stehen in .env.vercel.");
