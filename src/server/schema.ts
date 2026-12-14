import type { DbKey, SchemaTable, TablePage } from "@/lib/types";
import { databaseName, getPool, mapFields } from "./db";
import type { FieldPacket } from "mysql2/promise";

/**
 * Schema- und Datenvorschau (nur die sichtbaren Datenbanken, z. B. ByceDB oder Busunternehmen).
 * Tabellen- und Spaltennamen werden ausschließlich aus information_schema übernommen
 * und gegen diese Liste geprüft – Nutzereingaben landen nie ungeprüft im SQL.
 */

const cache = new Map<DbKey, { at: number; tables: SchemaTable[] }>();

export async function getSchema(key: DbKey = "byce"): Promise<SchemaTable[]> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < 60_000) return hit.tables;
  const pool = getPool("main", key);
  const db = databaseName("main", key);

  const [cols] = await pool.query({
    sql: `SELECT c.TABLE_NAME, c.COLUMN_NAME, c.COLUMN_TYPE, c.IS_NULLABLE, c.COLUMN_KEY, c.COLUMN_DEFAULT
          FROM information_schema.COLUMNS c
          WHERE c.TABLE_SCHEMA = ?
          ORDER BY c.TABLE_NAME, c.ORDINAL_POSITION`,
    values: [db],
    rowsAsArray: true,
  });
  const [fks] = await pool.query({
    sql: `SELECT TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
          FROM information_schema.KEY_COLUMN_USAGE
          WHERE TABLE_SCHEMA = ? AND REFERENCED_TABLE_NAME IS NOT NULL`,
    values: [db],
    rowsAsArray: true,
  });

  const fkMap = new Map<string, { table: string; column: string }>();
  for (const [t, c, rt, rc] of fks as string[][]) fkMap.set(`${t}.${c}`.toLowerCase(), { table: rt, column: rc });

  const tables = new Map<string, SchemaTable>();
  for (const [t, c, type, nullable, key, def] of cols as (string | null)[][]) {
    const name = t as string;
    if (!tables.has(name)) tables.set(name, { name, rowCount: 0, columns: [] });
    tables.get(name)!.columns.push({
      name: c as string,
      type: (type as string).toUpperCase(),
      nullable: nullable === "YES",
      primaryKey: key === "PRI",
      foreignKey: fkMap.get(`${name}.${c}`.toLowerCase()),
      defaultValue: def,
    });
  }

  // Exakte Zeilenzahlen (die Tabellen sind klein)
  for (const t of tables.values()) {
    const [r] = await pool.query({ sql: `SELECT COUNT(*) FROM \`${t.name}\``, rowsAsArray: true });
    t.rowCount = Number((r as number[][])[0][0]);
  }

  const result = [...tables.values()].sort((a, b) => a.name.localeCompare(b.name, "de"));
  cache.set(key, { at: Date.now(), tables: result });
  return result;
}

export interface TablePageQuery {
  table: string;
  page: number;
  pageSize: number;
  sort?: string;
  dir?: "asc" | "desc";
  filter?: string;
  /** Optional: nur in dieser Spalte suchen. */
  filterColumn?: string;
}

export class NotFoundError extends Error {}

export async function getTablePage(q: TablePageQuery, key: DbKey = "byce"): Promise<TablePage> {
  const schema = await getSchema(key);
  const table = schema.find((t) => t.name.toLowerCase() === q.table.toLowerCase());
  if (!table) throw new NotFoundError(`Tabelle „${q.table}“ gibt es nicht.`);

  const ident = (s: string) => "`" + s.replace(/`/g, "``") + "`";
  const colNames = table.columns.map((c) => c.name);
  const pageSize = Math.min(Math.max(1, Math.floor(q.pageSize) || 25), 200);
  const page = Math.max(1, Math.floor(q.page) || 1);

  const where: string[] = [];
  const values: unknown[] = [];
  const filter = q.filter?.trim();
  if (filter) {
    const searchCols = q.filterColumn
      ? colNames.filter((c) => c.toLowerCase() === q.filterColumn!.toLowerCase())
      : colNames;
    if (searchCols.length) {
      where.push("(" + searchCols.map((c) => `CAST(${ident(c)} AS CHAR) LIKE ?`).join(" OR ") + ")");
      const like = `%${filter.replace(/[\\%_]/g, (m) => "\\" + m)}%`;
      for (let i = 0; i < searchCols.length; i++) values.push(like);
    }
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const sortCol = colNames.find((c) => c.toLowerCase() === q.sort?.toLowerCase());
  const pkCols = table.columns.filter((c) => c.primaryKey).map((c) => c.name);
  const orderParts = sortCol ? [`${ident(sortCol)} ${q.dir === "desc" ? "DESC" : "ASC"}`] : [];
  for (const pk of pkCols) if (pk !== sortCol) orderParts.push(ident(pk));
  const orderSql = orderParts.length ? `ORDER BY ${orderParts.join(", ")}` : "";

  const pool = getPool("main", key);
  const [countRows] = await pool.query({
    sql: `SELECT COUNT(*) FROM ${ident(table.name)} ${whereSql}`,
    values,
    rowsAsArray: true,
  });
  const total = Number((countRows as number[][])[0][0]);

  const [rows, fields] = await pool.query({
    sql: `SELECT * FROM ${ident(table.name)} ${whereSql} ${orderSql} LIMIT ? OFFSET ?`,
    values: [...values, pageSize, (page - 1) * pageSize],
    rowsAsArray: true,
  });

  return {
    table: table.name,
    columns: mapFields(fields as FieldPacket[]),
    rows: rows as TablePage["rows"],
    total,
    page,
    pageSize,
  };
}
