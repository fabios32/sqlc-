import "server-only";
import mysql, { type FieldPacket, type Pool, type PoolOptions, Types } from "mysql2/promise";
import type { CellValue, ColumnKind, DbKey, QueryResult, ResultColumn } from "@/lib/types";

/**
 * Zugriff auf MySQL. Zwei Pools mit demselben Leser-Konto (nur SELECT-Rechte):
 *  - main:  ByceDB – die Beispieldaten, die Lernende sehen
 *  - check: ByceDB_Pruef – Beispieldaten + zusätzliche, verborgene Prüfdaten
 */

export type DbTarget = "main" | "check";

/** Erlaubte Datenbanken der Übungen (Schlüssel aus Anfragen werden nur gegen diese Liste geprüft). */
export const DB_KEYS: readonly DbKey[] = ["byce", "bus"];

export function parseDbKey(v: unknown): DbKey {
  return typeof v === "string" && (DB_KEYS as readonly string[]).includes(v) ? (v as DbKey) : "byce";
}

/** Maximale Zeilenzahl, die eine Abfrage liefern kann (darüber wird abgeschnitten). */
export const MAX_ROWS = 2000;
/** Maximale Laufzeit einer Abfrage in Millisekunden. */
export const MAX_EXECUTION_MS = 3000;

interface DbConfig {
  /** TLS erzwingen (Cloud-Datenbanken wie TiDB Cloud); lokal nicht nötig. */
  ssl: boolean;
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  checkDatabase: string;
  busDatabase: string;
  busCheckDatabase: string;
}

export function getDbConfig(): DbConfig {
  const missing = ["DB_USER", "DB_PASSWORD", "DB_NAME", "DB_CHECK_NAME"].filter((k) => !process.env[k]);
  if (missing.length) {
    throw new DatabaseConfigError(
      `Datenbank nicht konfiguriert (${missing.join(", ")} fehlt). Führen Sie „npm run db:setup“ aus.`,
    );
  }
  return {
    ssl: process.env.DB_SSL === "true",
    host: process.env.DB_HOST ?? "127.0.0.1",
    port: Number(process.env.DB_PORT ?? 3399),
    user: process.env.DB_USER!,
    password: process.env.DB_PASSWORD!,
    database: process.env.DB_NAME!,
    checkDatabase: process.env.DB_CHECK_NAME!,
    busDatabase: process.env.DB_BUS_NAME ?? "Busunternehmen",
    busCheckDatabase: process.env.DB_BUS_CHECK_NAME ?? "Busunternehmen_Pruef",
  };
}

export class DatabaseConfigError extends Error {}

type PoolCache = Record<string, Pool | undefined>;
const globalForDb = globalThis as unknown as { __sqlTrainerPools?: PoolCache };
const pools: PoolCache = (globalForDb.__sqlTrainerPools ??= {});

function createPool(database: string): Pool {
  const cfg = getDbConfig();
  const options: PoolOptions = {
    host: cfg.host,
    port: cfg.port,
    user: cfg.user,
    password: cfg.password,
    database,
    charset: "utf8mb4",
    connectionLimit: 8,
    multipleStatements: false,
    dateStrings: true,
    supportBigNumbers: true,
    bigNumberStrings: false,
    decimalNumbers: false,
    rowsAsArray: true,
    connectTimeout: 10000,
    ...(cfg.ssl ? { ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true } } : {}),
    // Nur für die lokale Instanz (127.0.0.1) bzw. vertrauenswürdige Netze gedacht.
    allowPublicKeyRetrieval: cfg.host === "127.0.0.1" || cfg.host === "localhost",
  };
  const pool = mysql.createPool(options);
  pool.pool.on("connection", (conn) => {
    // Schutz auf Sitzungsebene: nur lesen, Zeitlimit, Zeilenlimit.
    conn.query(`SET SESSION max_execution_time = ${MAX_EXECUTION_MS}, SESSION sql_select_limit = ${MAX_ROWS + 1}`);
    // Nur-Lesen auf Sitzungsebene. Manche MySQL-kompatiblen Dienste (TiDB) kennen das nicht –
    // dann schützt weiterhin das Leser-Konto, das ausschließlich SELECT-Rechte hat.
    conn.query("SET SESSION transaction_read_only = ON", () => {});
  });
  return pool;
}

/** Name der MySQL-Datenbank zu Übungsdatenbank und Ziel (sichtbar bzw. verborgene Prüfdaten). */
export function databaseName(target: DbTarget, db: DbKey = "byce"): string {
  const cfg = getDbConfig();
  if (db === "bus") return target === "main" ? cfg.busDatabase : cfg.busCheckDatabase;
  return target === "main" ? cfg.database : cfg.checkDatabase;
}

export function getPool(target: DbTarget, db: DbKey = "byce"): Pool {
  const name = databaseName(target, db);
  return (pools[name] ??= createPool(name));
}

export async function closePools(): Promise<void> {
  const all = Object.keys(pools);
  await Promise.all(all.map((k) => pools[k]?.end()));
  for (const k of all) delete pools[k];
}

const NUMERIC_TYPES = new Set<number>([
  Types.DECIMAL,
  Types.NEWDECIMAL,
  Types.TINY,
  Types.SHORT,
  Types.LONG,
  Types.FLOAT,
  Types.DOUBLE,
  Types.LONGLONG,
  Types.INT24,
  Types.YEAR,
]);

const typeNames: Record<number, string> = Object.fromEntries(
  Object.entries(Types).map(([name, code]) => [code as number, name]),
);

function columnKind(type: number | undefined): ColumnKind {
  if (type === undefined) return "other";
  if (NUMERIC_TYPES.has(type)) return "number";
  if (type === Types.DATE || type === Types.NEWDATE) return "date";
  if (type === Types.DATETIME || type === Types.TIMESTAMP) return "datetime";
  if (type === Types.TIME) return "time";
  if (
    type === Types.VARCHAR ||
    type === Types.VAR_STRING ||
    type === Types.STRING ||
    type === Types.BLOB ||
    type === Types.TINY_BLOB ||
    type === Types.MEDIUM_BLOB ||
    type === Types.LONG_BLOB ||
    type === Types.ENUM ||
    type === Types.SET ||
    type === Types.JSON
  )
    return "text";
  return "other";
}

function toCell(v: unknown): CellValue {
  if (v === null || v === undefined) return null;
  if (typeof v === "number" || typeof v === "string") return v;
  if (typeof v === "bigint") return v.toString();
  if (Buffer.isBuffer(v)) return v.toString("utf8");
  if (v instanceof Date) return v.toISOString();
  return String(v);
}

export function mapFields(fields: FieldPacket[]): ResultColumn[] {
  return fields.map((f) => ({
    name: f.name,
    kind: columnKind(f.columnType ?? f.type),
    typeName: typeNames[(f.columnType ?? f.type) as number] ?? "UNKNOWN",
  }));
}

/**
 * Führt eine (bereits geprüfte) SELECT-Abfrage aus. Fehler werden als MySQL-Fehler geworfen.
 */
export async function runSelect(sql: string, target: DbTarget = "main", params: unknown[] = [], db: DbKey = "byce"): Promise<QueryResult> {
  const pool = getPool(target, db);
  const start = performance.now();
  const [rows, fields] = await pool.query({ sql, values: params, rowsAsArray: true, timeout: MAX_EXECUTION_MS + 2000 });
  const durationMs = Math.round((performance.now() - start) * 10) / 10;
  if (!Array.isArray(rows) || !fields) {
    throw Object.assign(new Error("Die Anweisung hat kein Ergebnis geliefert."), { code: "NO_RESULT" });
  }
  const all = rows as unknown[][];
  const truncated = all.length > MAX_ROWS;
  const kept = truncated ? all.slice(0, MAX_ROWS) : all;
  return {
    columns: mapFields(fields as FieldPacket[]),
    rows: kept.map((r) => r.map(toCell)),
    rowCount: kept.length,
    durationMs,
    truncated,
  };
}
