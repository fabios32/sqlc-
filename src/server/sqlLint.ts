import "server-only";
import type { DbKey } from "@/lib/types";
import type { CodeDiagnostic } from "@/lib/csharp-types";
import { getPool } from "./db";
import { toSqlErrorInfo } from "./errors";
import { guardSql, scan } from "./sqlGuard";

/**
 * Live-Prüfung für den SQL-Editor (rote/gelbe Unterstreichungen).
 * 1. Statische Vorprüfung (verbotene Befehle) mit genauer Position.
 * 2. EXPLAIN auf den Beispieldaten: findet Syntaxfehler, unbekannte Tabellen/Spalten, GROUP-BY-Fehler …,
 *    ohne die Abfrage auszuführen.
 * 3. Hinweise auf gültiges, aber sinnloses SQL (z. B. „= NULL“).
 */

type Range = { start: number; end: number };

function toDiag(sql: string, r: Range, severity: CodeDiagnostic["severity"], code: string, message: string): CodeDiagnostic {
  const pos = (offset: number) => {
    const before = sql.slice(0, Math.max(0, Math.min(offset, sql.length)));
    const lines = before.split("\n");
    return { line: lines.length, column: lines[lines.length - 1].length + 1 };
  };
  const s = pos(r.start);
  const e = pos(Math.max(r.end, r.start + 1));
  return { severity, code, message, startLine: s.line, startColumn: s.column, endLine: e.line, endColumn: e.column };
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Fundstellen eines Bezeichners im maskierten SQL (außerhalb von Strings/Kommentaren), optional mit Backticks. */
function findIdentifier(masked: string, original: string, name: string, opts: { unqualifiedOnly?: boolean } = {}): Range[] {
  const parts = name.split(".").map((p) => `\`?${escapeRe(p)}\`?`);
  const re = new RegExp(`(?<![\\w$])${parts.join("\\s*\\.\\s*")}(?![\\w$])`, "gi");
  const out: Range[] = [];
  // Backtick-Bezeichner sind im maskierten Text als `xxx` verborgen → im Original suchen, aber nur dort,
  // wo der maskierte Text keinen String/Kommentar hat (Kommentare sind Leerzeichen, Strings beginnen mit ').
  for (const m of original.matchAll(re)) {
    const start = m.index!;
    const end = start + m[0].length;
    const maskedSlice = masked.slice(start, end);
    if (/^\s*$/.test(maskedSlice) || maskedSlice.startsWith("'") || maskedSlice.startsWith('"')) continue;
    if (opts.unqualifiedOnly && /\.\s*$/.test(original.slice(0, start))) continue;
    out.push({ start, end });
  }
  return out;
}

function quoted(detail: string | undefined, index = 0): string | null {
  const all = [...(detail ?? "").matchAll(/'([^']*)'/g)].map((m) => m[1]);
  return all[index] ?? null;
}

function lastPart(name: string): string {
  const p = name.split(".");
  return p[p.length - 1];
}

/** Erste Zeile des Statements als Rückfall-Markierung. */
function wholeFirstLine(sql: string): Range {
  const start = sql.search(/\S/);
  const nl = sql.indexOf("\n", Math.max(0, start));
  return { start: Math.max(0, start), end: nl === -1 ? sql.trimEnd().length : nl };
}

function locateGuardProblem(sql: string, masked: string, code: string, message: string): Range[] {
  const word = (w: string) => {
    const m = new RegExp(`\\b${escapeRe(w)}\\b`, "i").exec(masked);
    return m ? [{ start: m.index, end: m.index + m[0].length }] : [];
  };
  switch (code) {
    case "WRITE_COMMAND": {
      const w = message.match(/Befehl (\w+)/)?.[1];
      return w ? word(w) : [];
    }
    case "NOT_SELECT": {
      const m = /[A-Za-z]+/.exec(masked);
      return m ? [{ start: m.index, end: m.index + m[0].length }] : [];
    }
    case "MULTIPLE_STATEMENTS": {
      const trimmed = masked.replace(/[\s;]+$/, "");
      const i = trimmed.indexOf(";");
      return i >= 0 ? [{ start: i, end: trimmed.length }] : [];
    }
    case "EXECUTABLE_COMMENT": {
      const i = sql.search(/\/\*[!+]/);
      const end = sql.indexOf("*/", i);
      return i >= 0 ? [{ start: i, end: end === -1 ? sql.length : end + 2 }] : [];
    }
    case "UNTERMINATED": {
      // Ab der letzten öffnenden Markierung bis zum Ende
      const i = Math.max(sql.lastIndexOf("'"), sql.lastIndexOf('"'), sql.lastIndexOf("`"), sql.lastIndexOf("/*"));
      return [{ start: Math.max(0, i), end: sql.length }];
    }
    case "FORBIDDEN": {
      const m = /\bINTO\b|\bFOR\s+(UPDATE|SHARE)\b|\bLOCK\s+IN\s+SHARE\s+MODE\b|\b(SLEEP|BENCHMARK|GET_LOCK|RELEASE_LOCK|RELEASE_ALL_LOCKS|IS_FREE_LOCK|IS_USED_LOCK|LOAD_FILE|SYSTEM_USER|WAIT_FOR_EXECUTED_GTID_SET)\s*\(|@+\w*|:=/i.exec(masked);
      return m ? [{ start: m.index, end: m.index + m[0].length }] : [];
    }
    default:
      return [];
  }
}

function locateDbError(sql: string, masked: string, plain: string, code: string, detail: string | undefined): Range[] {
  switch (code) {
    case "ER_PARSE_ERROR": {
      // MySQL: "… near 'WHRE Ort' at line 2"; TiDB: "… line 2 column 17 near \"WHRE Ort\""
      const mysqlNear = detail?.match(/near '([\s\S]*)' at line (\d+)/);
      const tidbNear = detail?.match(/line (\d+) column \d+ near "([\s\S]*)"/);
      if (!mysqlNear && !tidbNear) return [wholeFirstLine(sql)];
      const text = mysqlNear ? mysqlNear[1] : tidbNear![2];
      const line = Number(mysqlNear ? mysqlNear[2] : tidbNear![1]);
      const lineStart = sql.split("\n").slice(0, line - 1).join("\n").length + (line > 1 ? 1 : 0);
      if (text.trim() === "") {
        // Fehler am Ende: letztes Zeichen markieren
        const end = sql.replace(/[\s;]+$/, "").length;
        return [{ start: Math.max(0, end - 1), end }];
      }
      const firstLine = text.split("\n")[0];
      // MySQL zitiert den Text ohne Kommentare (die sind im geprüften SQL durch Leerzeichen ersetzt).
      let i = plain.indexOf(firstLine, lineStart);
      if (i < 0) i = plain.indexOf(firstLine);
      if (i < 0) return [wholeFirstLine(sql)];
      const token = /^\s*(`[^`]*`|'[^']*'|"[^"]*"|[\w$.]+|\S)/.exec(plain.slice(i));
      return [{ start: i, end: i + (token ? token[0].length : 1) }];
    }
    case "ER_BAD_FIELD_ERROR": {
      const name = quoted(detail);
      return name ? findIdentifier(masked, sql, name) : [];
    }
    case "ER_NO_SUCH_TABLE":
    case "ER_BAD_TABLE_ERROR":
    case "ER_NONUNIQ_TABLE": {
      const name = quoted(detail);
      return name ? findIdentifier(masked, sql, lastPart(name)) : [];
    }
    case "ER_NON_UNIQ_ERROR": {
      const name = quoted(detail);
      return name ? findIdentifier(masked, sql, name, { unqualifiedOnly: true }) : [];
    }
    case "ER_WRONG_FIELD_WITH_GROUP":
    case "ER_MIX_OF_GROUP_FUNC_AND_FIELDS": {
      const name = detail?.match(/column '([^']+)'/)?.[1];
      return name ? findIdentifier(masked, sql, lastPart(name)).slice(0, 1) : [];
    }
    case "ER_SP_DOES_NOT_EXIST": {
      const name = detail?.match(/FUNCTION (\S+) does not exist/)?.[1];
      return name ? findIdentifier(masked, sql, lastPart(name)) : [];
    }
    case "ER_WRONG_PARAMCOUNT_TO_NATIVE_FCT": {
      const name = quoted(detail);
      return name ? findIdentifier(masked, sql, name) : [];
    }
    case "ER_INVALID_GROUP_FUNC_USE": {
      const where = /\bWHERE\b/i.exec(masked);
      const re = /\b(COUNT|SUM|AVG|MIN|MAX)\s*\([^)]*\)/gi;
      re.lastIndex = where?.index ?? 0;
      const m = re.exec(masked);
      return m ? [{ start: m.index, end: m.index + m[0].length }] : [];
    }
    default:
      return [];
  }
}

/** Hinweise auf gültiges, aber sinnloses SQL. */
function semanticWarnings(sql: string, masked: string): CodeDiagnostic[] {
  const out: CodeDiagnostic[] = [];
  for (const m of masked.matchAll(/(=|<>|!=)\s*NULL\b/gi)) {
    out.push(
      toDiag(sql, { start: m.index!, end: m.index! + m[0].length }, "warning", "SQL_NULL_COMPARE",
        `Ein Vergleich mit ${m[1]} NULL ist nie wahr – NULL ist „unbekannt“. Verwenden Sie ${m[1] === "=" ? "IS NULL" : "IS NOT NULL"}.`),
    );
  }
  for (const m of masked.matchAll(/\b(ORDER|GROUP)\s+BY\s+('x*'|"x*")/gi)) {
    const start = m.index! + m[0].length - m[2].length;
    out.push(
      toDiag(sql, { start, end: start + m[2].length }, "warning", "SQL_CONST_ORDER",
        `${m[1].toUpperCase()} BY mit einem Text in Anführungszeichen ${m[1].toUpperCase() === "ORDER" ? "sortiert" : "gruppiert"} nach einem festen Wert, nicht nach der Spalte. Lassen Sie die Anführungszeichen weg (oder verwenden Sie \`Backticks\`).`),
    );
  }
  for (const m of masked.matchAll(/\bLIKE\s+('x*'|"x*")/gi)) {
    const start = m.index! + m[0].length - m[1].length;
    const literal = sql.slice(start + 1, start + m[1].length - 1);
    if (!/[%_]/.test(literal)) {
      out.push(
        toDiag(sql, { start, end: start + m[1].length }, "info", "SQL_LIKE_NO_WILDCARD",
          "LIKE ohne Platzhalter (% oder _) wirkt wie ein Vergleich mit =. Fehlt ein %?"),
      );
    }
  }
  return out;
}

export async function lintSql(sql: string, db: DbKey = "byce"): Promise<CodeDiagnostic[]> {
  if (!sql.trim() || sql.length > 10_000) return [];
  const s = scan(sql);
  const masked = s.masked.padEnd(sql.length, " ");

  const guard = guardSql(sql);
  if (!guard.ok) {
    if (guard.code === "EMPTY") return [];
    const ranges = locateGuardProblem(sql, masked, guard.code, guard.message);
    return (ranges.length ? ranges : [wholeFirstLine(sql)]).map((r) => toDiag(sql, r, "error", guard.code, guard.message));
  }

  try {
    await getPool("main", db).query({ sql: `EXPLAIN ${guard.sql}`, rowsAsArray: true });
  } catch (e) {
    const info = toSqlErrorInfo(e);
    if (info.code === "DB_UNAVAILABLE" || info.code === "DB_CONFIG") return [];
    const message = info.detail ? `${info.message}\n\nMySQL: ${info.detail}` : info.message;
    const ranges = locateDbError(sql, masked, s.withoutComments.padEnd(sql.length, " "), info.code, info.detail);
    return (ranges.length ? ranges : [wholeFirstLine(sql)]).map((r) => toDiag(sql, r, "error", info.code, message));
  }
  return semanticWarnings(sql, masked);
}
