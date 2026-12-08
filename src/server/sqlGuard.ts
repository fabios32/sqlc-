/**
 * Statische Vorprüfung eingereichter SQL-Texte.
 *
 * Das ist die erste von mehreren Schutzschichten. Die eigentliche Sicherheit kommt
 * aus dem Datenbankkonto (nur SELECT-Rechte), einer schreibgeschützten Sitzung,
 * einem Zeitlimit pro Abfrage und einem Zeilenlimit (siehe db.ts). Diese Prüfung
 * sorgt zusätzlich für verständliche Meldungen und verhindert Tricks, mit denen
 * sich Prüfung oder Limits umgehen ließen.
 */

export const MAX_SQL_LENGTH = 10_000;

export type GuardResult = { ok: true; sql: string } | { ok: false; code: GuardCode; message: string };

export type GuardCode =
  | "EMPTY"
  | "TOO_LONG"
  | "UNTERMINATED"
  | "EXECUTABLE_COMMENT"
  | "MULTIPLE_STATEMENTS"
  | "NOT_SELECT"
  | "WRITE_COMMAND"
  | "FORBIDDEN";

/** Schreib- und Verwaltungsbefehle, die nirgends in einer Übungsabfrage vorkommen dürfen. */
const WRITE_KEYWORDS = [
  "INSERT",
  "UPDATE",
  "DELETE",
  "DROP",
  "ALTER",
  "TRUNCATE",
  "CREATE",
  "RENAME",
  "GRANT",
  "REVOKE",
  "MERGE",
  "CALL",
  "HANDLER",
  "LOAD",
  "LOCK",
  "UNLOCK",
  "PREPARE",
  "EXECUTE",
  "DEALLOCATE",
  "SHUTDOWN",
  "KILL",
  "FLUSH",
  "INSTALL",
  "UNINSTALL",
];

/** Konstrukte, die lesend wirken, aber Nebenwirkungen haben oder Limits umgehen. */
const FORBIDDEN_PATTERNS: { re: RegExp; message: string }[] = [
  { re: /\bINTO\b/i, message: "SELECT … INTO ist nicht erlaubt (schreibt in Dateien oder Variablen)." },
  { re: /\bFOR\s+(UPDATE|SHARE)\b/i, message: "Sperrende Abfragen (FOR UPDATE/SHARE) sind nicht erlaubt." },
  { re: /\bLOCK\s+IN\s+SHARE\s+MODE\b/i, message: "Sperrende Abfragen sind nicht erlaubt." },
  {
    re: /\b(SLEEP|BENCHMARK|GET_LOCK|RELEASE_LOCK|RELEASE_ALL_LOCKS|IS_FREE_LOCK|IS_USED_LOCK|LOAD_FILE|SYSTEM_USER|WAIT_FOR_EXECUTED_GTID_SET)\s*\(/i,
    message: "Diese Funktion ist in den Übungen nicht erlaubt.",
  },
  { re: /@/, message: "Benutzer- und Systemvariablen (@…) sind in den Übungen nicht erlaubt." },
  { re: /:=/, message: "Zuweisungen (:=) sind nicht erlaubt." },
];

export interface Scan {
  /** SQL ohne Kommentare (Kommentare durch Leerzeichen ersetzt, Zeilenumbrüche bleiben erhalten). */
  withoutComments: string;
  /** Wie withoutComments, aber Inhalte von Zeichenketten und `Bezeichnern` maskiert. */
  masked: string;
  error?: { code: GuardCode; message: string };
}

/**
 * Zerlegt den Text zeichenweise. Erkennt Zeichenketten ('…', "…"), Bezeichner (`…`)
 * sowie Kommentare (-- …, # …, /* … *\/) nach MySQL-Regeln.
 */
export function scan(sql: string): Scan {
  let out = "";
  let masked = "";
  let i = 0;
  const n = sql.length;

  const blank = (s: string) => s.replace(/[^\n]/g, " ");

  while (i < n) {
    const c = sql[i];
    const next = sql[i + 1];

    // Blockkommentar
    if (c === "/" && next === "*") {
      if (sql[i + 2] === "!" || sql[i + 2] === "+") {
        return {
          withoutComments: out,
          masked,
          error: {
            code: "EXECUTABLE_COMMENT",
            message:
              "Ausführbare Kommentare (/*! … */) und Optimizer-Hinweise (/*+ … */) sind nicht erlaubt.",
          },
        };
      }
      const end = sql.indexOf("*/", i + 2);
      if (end === -1) {
        return {
          withoutComments: out,
          masked,
          error: { code: "UNTERMINATED", message: "Ein Kommentar /* … wurde nicht mit */ geschlossen." },
        };
      }
      const chunk = blank(sql.slice(i, end + 2));
      out += chunk;
      masked += chunk;
      i = end + 2;
      continue;
    }

    // Zeilenkommentar: "-- " (MySQL verlangt Leerzeichen/Steuerzeichen nach --) oder "#"
    if ((c === "-" && next === "-" && (i + 2 >= n || /\s/.test(sql[i + 2]))) || c === "#") {
      let end = sql.indexOf("\n", i);
      if (end === -1) end = n;
      const chunk = blank(sql.slice(i, end));
      out += chunk;
      masked += chunk;
      i = end;
      continue;
    }

    // Zeichenketten und Bezeichner
    if (c === "'" || c === '"' || c === "`") {
      const quote = c;
      let j = i + 1;
      let closed = false;
      while (j < n) {
        if (sql[j] === "\\" && quote !== "`") {
          j += 2;
          continue;
        }
        if (sql[j] === quote) {
          if (sql[j + 1] === quote) {
            j += 2; // verdoppeltes Anführungszeichen
            continue;
          }
          closed = true;
          break;
        }
        j++;
      }
      if (!closed) {
        return {
          withoutComments: out,
          masked,
          error: {
            code: "UNTERMINATED",
            message: `Eine Zeichenkette oder ein Bezeichner wurde nicht geschlossen (fehlendes ${quote}).`,
          },
        };
      }
      const literal = sql.slice(i, j + 1);
      out += literal;
      masked += quote + "x".repeat(Math.max(0, literal.length - 2)) + quote;
      i = j + 1;
      continue;
    }

    out += c;
    masked += c;
    i++;
  }
  return { withoutComments: out, masked };
}

export function guardSql(input: string): GuardResult {
  if (typeof input !== "string" || input.trim() === "") {
    return { ok: false, code: "EMPTY", message: "Bitte geben Sie eine SQL-Abfrage ein." };
  }
  if (input.length > MAX_SQL_LENGTH) {
    return {
      ok: false,
      code: "TOO_LONG",
      message: `Die Abfrage ist zu lang (maximal ${MAX_SQL_LENGTH.toLocaleString("de-DE")} Zeichen).`,
    };
  }

  const s = scan(input);
  if (s.error) return { ok: false, ...s.error };

  // Abschließende Semikolons entfernen; jedes weitere Semikolon trennt eine zweite Anweisung.
  let masked = s.masked.trimEnd();
  let code = s.withoutComments.trimEnd();
  while (masked.endsWith(";")) {
    masked = masked.slice(0, -1).trimEnd();
    code = code.slice(0, masked.length);
  }
  code = code.slice(0, masked.length);

  if (masked.trim() === "") {
    return { ok: false, code: "EMPTY", message: "Die Abfrage enthält nur Kommentare." };
  }
  if (masked.includes(";")) {
    return {
      ok: false,
      code: "MULTIPLE_STATEMENTS",
      message: "Es ist nur eine einzige Abfrage erlaubt. Entfernen Sie das Semikolon in der Mitte.",
    };
  }

  // TRUNCATE(zahl, n) und INSERT(text, pos, länge, neu) sind zugleich lesende MySQL-Funktionen.
  // Direkt vor "(" gelten sie als Funktionsaufruf; als Befehl müssten sie am Anfang einer Anweisung
  // stehen – das verhindern die Prüfungen auf mehrere Anweisungen und auf SELECT am Anfang.
  const words =
    masked
      .toUpperCase()
      .replace(/\b(TRUNCATE|INSERT)\s*\(/g, "$1_FN(")
      .match(/[A-Z_][A-Z0-9_$]*/g) ?? [];
  const write = words.find((w) => WRITE_KEYWORDS.includes(w));
  if (write) {
    return {
      ok: false,
      code: "WRITE_COMMAND",
      message: `Der Befehl ${write} ist nicht erlaubt. In den Übungen sind nur lesende SELECT-Abfragen möglich.`,
    };
  }

  const first = masked.trimStart().replace(/^\(+\s*/, "").match(/^[A-Za-z]+/)?.[0]?.toUpperCase();
  if (first !== "SELECT") {
    return {
      ok: false,
      code: "NOT_SELECT",
      message: `Nur SELECT-Abfragen sind erlaubt${first ? ` (Ihre Abfrage beginnt mit ${first})` : ""}.`,
    };
  }

  for (const p of FORBIDDEN_PATTERNS) {
    if (p.re.test(masked)) return { ok: false, code: "FORBIDDEN", message: p.message };
  }

  return { ok: true, sql: code };
}
