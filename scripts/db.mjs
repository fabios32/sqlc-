#!/usr/bin/env node
/**
 * Verwaltet eine projektlokale MySQL-8-Instanz für den SQL-Trainer.
 *
 *   node scripts/db.mjs setup   – Instanz anlegen (falls nötig), starten, Datenbanken laden, Leser-Konto anlegen
 *   node scripts/db.mjs start   – Instanz starten
 *   node scripts/db.mjs stop    – Instanz herunterfahren
 *   node scripts/db.mjs status  – Zustand anzeigen
 *   node scripts/db.mjs ensure  – wie setup, aber nur das Nötige (wird vor `npm run dev` ausgeführt)
 *   node scripts/db.mjs reload  – Datenbanken neu aus db/*.sql laden
 *
 * Die Instanz nutzt das installierte mysqld (MySQL Server 8.0), aber ein eigenes Datenverzeichnis
 * (.mysql/data bzw. %LOCALAPPDATA%\sqltrainer-mysql\data) und einen eigenen Port (Standard 3399, nur 127.0.0.1). Ein bestehender MySQL-Server
 * auf dem Rechner wird nicht verändert.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envFile = path.join(root, ".env.local");
// mysqld kann unter Windows keine Pfade mit Umlauten (z. B. "SQLÜben") verarbeiten.
// Liegt das Projekt in so einem Pfad, kommt das Datenverzeichnis nach %LOCALAPPDATA%\sqltrainer-mysql.
const isAscii = (p) => /^[ -~]*$/.test(p);
const mysqlDir =
  process.env.MYSQL_DIR ??
  (isAscii(root)
    ? path.join(root, ".mysql")
    : path.join(process.env.LOCALAPPDATA ?? os.homedir(), "sqltrainer-mysql"));
const dataDir = path.join(mysqlDir, "data");
const iniFile = path.join(mysqlDir, "my.ini");

const DB_NAME = "ByceDB";
const DB_CHECK_NAME = "ByceDB_Pruef";
const BUS_NAME = "Busunternehmen";
const BUS_CHECK_NAME = "Busunternehmen_Pruef";
const READER = "sqltrainer";

function readEnv() {
  const env = {};
  if (existsSync(envFile)) {
    for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m) env[m[1]] = m[2];
    }
  }
  return env;
}

function writeEnv(env) {
  const lines = [
    "# Automatisch von scripts/db.mjs erzeugt – nicht einchecken.",
    ...Object.entries(env).map(([k, v]) => `${k}=${v}`),
    "",
  ];
  writeFileSync(envFile, lines.join("\n"), "utf8");
}

function findMysqld() {
  const candidates = [
    process.env.MYSQLD_PATH,
    "C:/Program Files/MySQL/MySQL Server 8.4/bin/mysqld.exe",
    "C:/Program Files/MySQL/MySQL Server 8.0/bin/mysqld.exe",
    "/usr/sbin/mysqld",
    "/usr/local/bin/mysqld",
    "/opt/homebrew/bin/mysqld",
  ].filter(Boolean);
  for (const c of candidates) if (existsSync(c)) return c;
  const which = spawnSync(process.platform === "win32" ? "where" : "which", ["mysqld"], { encoding: "utf8" });
  const found = which.stdout?.split(/\r?\n/)[0]?.trim();
  if (found && existsSync(found)) return found;
  throw new Error(
    "mysqld wurde nicht gefunden. Installieren Sie MySQL Server 8 oder setzen Sie MYSQLD_PATH auf den Pfad zu mysqld.",
  );
}

const fwd = (p) => p.replace(/\\/g, "/");

function ensureEnv() {
  const env = readEnv();
  let changed = false;
  const defaults = {
    DB_HOST: "127.0.0.1",
    DB_PORT: "3399",
    DB_USER: READER,
    DB_PASSWORD: randomBytes(18).toString("base64url"),
    DB_NAME,
    DB_CHECK_NAME,
    DB_ROOT_PASSWORD: randomBytes(18).toString("base64url"),
  };
  for (const [k, v] of Object.entries(defaults)) {
    if (!env[k]) {
      env[k] = v;
      changed = true;
    }
  }
  if (changed) writeEnv(env);
  return env;
}

function writeIni(env) {
  mkdirSync(mysqlDir, { recursive: true });
  writeFileSync(
    iniFile,
    [
      "[mysqld]",
      `datadir=${fwd(dataDir)}`,
      `port=${env.DB_PORT}`,
      "bind-address=127.0.0.1",
      "mysqlx=0",
      "lower_case_table_names=2",
      "character-set-server=utf8mb4",
      "collation-server=utf8mb4_0900_ai_ci",
      "max_connections=60",
      "local_infile=0",
      "max_execution_time=5000",
      `log-error=${fwd(path.join(mysqlDir, "mysqld.err"))}`,
      `pid-file=${fwd(path.join(mysqlDir, "mysqld.pid"))}`,
      "innodb_buffer_pool_size=64M",
      "performance_schema=OFF",
      "",
    ].join("\n"),
    "utf8",
  );
}

async function tryConnect(env, user = "root", password = env.DB_ROOT_PASSWORD) {
  try {
    const c = await mysql.createConnection({
      host: env.DB_HOST,
      port: Number(env.DB_PORT),
      user,
      password,
      charset: "utf8mb4",
      connectTimeout: 1500,
      multipleStatements: true,
      // Nur Loopback (127.0.0.1): RSA-Schlüssel für caching_sha2_password darf abgefragt werden.
      allowPublicKeyRetrieval: true,
    });
    return c;
  } catch (e) {
    return e;
  }
}

async function isRunning(env) {
  const r = await tryConnect(env);
  if (r instanceof Error) {
    // Access denied bedeutet: Server läuft, aber anderes Passwort (z. B. direkt nach --initialize-insecure)
    return r.code === "ER_ACCESS_DENIED_ERROR";
  }
  await r.end();
  return true;
}

async function waitForServer(env, child, timeoutMs = 60000) {
  let exited = false;
  child?.once("exit", () => (exited = true));
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await isRunning(env)) return;
    if (exited) break;
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`MySQL ist nicht erreichbar. Siehe ${path.join(mysqlDir, "mysqld.err")}`);
}

function initialize(mysqld) {
  console.log(`• Lege neue MySQL-Instanz in ${dataDir} an …`);
  const r = spawnSync(mysqld, [`--defaults-file=${fwd(iniFile)}`, "--initialize-insecure"], {
    encoding: "utf8",
    stdio: "inherit",
  });
  if (r.status !== 0) throw new Error(`mysqld --initialize-insecure ist fehlgeschlagen. Siehe ${path.join(mysqlDir, "mysqld.err")}`);
}

async function launch(mysqld, env) {
  console.log(`• Starte MySQL auf 127.0.0.1:${env.DB_PORT} …`);
  const child = spawn(mysqld, [`--defaults-file=${fwd(iniFile)}`], {
    detached: true,
    stdio: "ignore",
    windowsHide: true,
  });
  child.unref();
  await waitForServer(env, child);
}

async function start(env) {
  if (await isRunning(env)) {
    console.log(`• MySQL läuft bereits auf 127.0.0.1:${env.DB_PORT}`);
    return;
  }
  const mysqld = findMysqld();
  writeIni(env);
  const fresh = !existsSync(path.join(dataDir, "mysql"));
  if (fresh) initialize(mysqld);
  try {
    await launch(mysqld, env);
  } catch (e) {
    if (fresh) throw e;
    // Typisch nach hartem Abbruch (Absturz, Neustart): InnoDB-Dateien inkonsistent.
    // Die Instanz enthält nur Daten aus db/*.sql und lässt sich daher vollständig neu aufbauen.
    // Das alte Verzeichnis wird nicht gelöscht, sondern umbenannt.
    const backup = `${dataDir}.defekt-${new Date().toISOString().replace(/[:.]/g, "-")}`;
    console.warn(`• MySQL startet nicht (${e.message}).`);
    console.warn(`• Baue die Instanz neu auf; altes Datenverzeichnis → ${backup}`);
    renameSync(dataDir, backup);
    initialize(mysqld);
    await launch(mysqld, env);
  }
}

async function rootConnection(env) {
  let c = await tryConnect(env);
  if (!(c instanceof Error)) return c;
  // Frisch initialisiert: root hat noch kein Passwort → jetzt setzen
  c = await tryConnect(env, "root", "");
  if (c instanceof Error) throw c;
  await c.query("ALTER USER 'root'@'localhost' IDENTIFIED BY ?", [env.DB_ROOT_PASSWORD]);
  return c;
}

async function loadDatabases(env) {
  const c = await rootConnection(env);
  try {
    const dump = readFileSync(path.join(root, "db", "byce_komplett.sql"), "utf8");
    const pruef = readFileSync(path.join(root, "db", "pruefdaten.sql"), "utf8");
    console.log(`• Lade ${DB_NAME} aus db/byce_komplett.sql …`);
    await c.query(`DROP DATABASE IF EXISTS \`${DB_NAME}\``);
    await c.query(dump);
    console.log(`• Lade ${DB_CHECK_NAME} (Beispieldaten + db/pruefdaten.sql) …`);
    await c.query(`DROP DATABASE IF EXISTS \`${DB_CHECK_NAME}\``);
    await c.query(dump.replace(/\bByceDB\b/g, DB_CHECK_NAME));
    await c.query(`USE \`${DB_CHECK_NAME}\`;\n${pruef}`);

    const bus = readFileSync(path.join(root, "db", "busunternehmen.sql"), "utf8");
    const busPruef = readFileSync(path.join(root, "db", "busunternehmen_pruef.sql"), "utf8");
    console.log(`• Lade ${BUS_NAME} und ${BUS_CHECK_NAME} …`);
    await c.query(`DROP DATABASE IF EXISTS \`${BUS_NAME}\``);
    await c.query(bus);
    await c.query(`DROP DATABASE IF EXISTS \`${BUS_CHECK_NAME}\``);
    await c.query(bus.replace(/\bBusunternehmen\b/g, BUS_CHECK_NAME));
    await c.query(`USE \`${BUS_CHECK_NAME}\`;\n${busPruef}`);

    console.log(`• Lege Leser-Konto '${READER}' an (nur SELECT) …`);
    await c.query(`DROP USER IF EXISTS '${READER}'@'%', '${READER}'@'localhost'`);
    for (const host of ["%", "localhost"]) {
      await c.query(`CREATE USER '${READER}'@'${host}' IDENTIFIED BY ? WITH MAX_USER_CONNECTIONS 40`, [
        env.DB_PASSWORD,
      ]);
      await c.query(`GRANT SELECT ON \`${DB_NAME}\`.* TO '${READER}'@'${host}'`);
      await c.query(`GRANT SELECT ON \`${DB_CHECK_NAME}\`.* TO '${READER}'@'${host}'`);
      await c.query(`GRANT SELECT ON \`${BUS_NAME}\`.* TO '${READER}'@'${host}'`);
      await c.query(`GRANT SELECT ON \`${BUS_CHECK_NAME}\`.* TO '${READER}'@'${host}'`);
    }
    await c.query("FLUSH PRIVILEGES");
  } finally {
    await c.end();
  }
}

async function hasDatabases(env) {
  const r = await tryConnect(env, env.DB_USER, env.DB_PASSWORD);
  if (r instanceof Error) return false;
  try {
    const [rows] = await r.query("SHOW DATABASES");
    const names = rows.map((x) => Object.values(x)[0].toLowerCase());
    return [DB_NAME, DB_CHECK_NAME, BUS_NAME, BUS_CHECK_NAME].every((n) => names.includes(n.toLowerCase()));
  } finally {
    await r.end();
  }
}

async function stop(env) {
  const c = await tryConnect(env);
  if (c instanceof Error) {
    console.log("• MySQL läuft nicht.");
    return;
  }
  await c.query("SHUTDOWN");
  await c.end();
  console.log("• MySQL wurde heruntergefahren.");
}

async function main() {
  const cmd = process.argv[2] ?? "ensure";
  const env = ensureEnv();
  switch (cmd) {
    case "setup":
      await start(env);
      await loadDatabases(env);
      console.log("✔ Datenbank bereit.");
      break;
    case "reload":
      await start(env);
      await loadDatabases(env);
      console.log("✔ Datenbanken neu geladen.");
      break;
    case "ensure":
      await start(env);
      if (!(await hasDatabases(env))) await loadDatabases(env);
      console.log("✔ Datenbank bereit.");
      break;
    case "start":
      await start(env);
      break;
    case "stop":
      await stop(env);
      break;
    case "status":
      console.log((await isRunning(env)) ? `läuft auf 127.0.0.1:${env.DB_PORT}` : "läuft nicht");
      break;
    default:
      console.error(`Unbekannter Befehl: ${cmd}`);
      process.exit(1);
  }
}

main().catch((e) => {
  console.error("✖", e.message ?? e);
  process.exit(1);
});
