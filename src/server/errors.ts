import type { SqlErrorInfo } from "@/lib/types";
import { DatabaseConfigError, MAX_EXECUTION_MS, MAX_ROWS } from "./db";

interface MysqlLikeError {
  code?: string;
  errno?: number;
  sqlMessage?: string;
  message?: string;
}

/** Übersetzt MySQL-Fehler in verständliche deutsche Meldungen. */
const explanations: Record<string, string> = {
  ER_PARSE_ERROR:
    "Syntaxfehler: Die Abfrage ist nicht korrekt aufgebaut. Prüfen Sie Schlüsselwörter, Kommas, Klammern und Anführungszeichen an der genannten Stelle.",
  ER_BAD_FIELD_ERROR:
    "Unbekannte Spalte: Diese Spalte gibt es in den verwendeten Tabellen nicht. Prüfen Sie die Schreibweise in der Schema-Vorschau – und ob die Spalte zu einer Tabelle in FROM/JOIN gehört.",
  ER_NO_SUCH_TABLE: "Unbekannte Tabelle: Prüfen Sie den Tabellennamen in der Schema-Vorschau.",
  ER_NON_UNIQ_ERROR:
    "Mehrdeutige Spalte: Die Spalte kommt in mehreren Tabellen vor. Stellen Sie den Tabellennamen oder Alias voran (z. B. a.Ort).",
  ER_WRONG_FIELD_WITH_GROUP:
    "GROUP-BY-Fehler: Jede ausgegebene Spalte muss entweder in GROUP BY stehen oder in einer Aggregatfunktion (COUNT, SUM, AVG, MIN, MAX).",
  ER_MIX_OF_GROUP_FUNC_AND_FIELDS:
    "Aggregatfunktion und normale Spalte gemischt: Ohne GROUP BY dürfen neben Aggregatfunktionen keine einzelnen Spalten stehen.",
  ER_INVALID_GROUP_FUNC_USE:
    "Aggregatfunktion an falscher Stelle: Bedingungen mit COUNT, SUM, AVG … gehören in HAVING, nicht in WHERE. Aggregatfunktionen lassen sich auch nicht verschachteln.",
  ER_QUERY_TIMEOUT: `Die Abfrage hat zu lange gedauert (mehr als ${MAX_EXECUTION_MS / 1000} Sekunden) und wurde abgebrochen. Fehlt eventuell eine Join-Bedingung?`,
  ER_SP_DOES_NOT_EXIST: "Unbekannte Funktion: Diese Funktion gibt es in MySQL nicht. Prüfen Sie den Namen.",
  ER_WRONG_PARAMCOUNT_TO_NATIVE_FCT: "Falsche Anzahl an Argumenten für eine Funktion.",
  ER_FUNC_INEXISTENT_NAME_COLLISION: "Unbekannte Funktion oder fehlendes Leerzeichen zwischen Funktionsname und Klammer.",
  ER_TABLEACCESS_DENIED_ERROR: "Diese Operation ist nicht erlaubt. In den Übungen können Sie nur lesen.",
  ER_DBACCESS_DENIED_ERROR: "Zugriff auf diese Datenbank ist nicht erlaubt.",
  ER_SPECIFIC_ACCESS_DENIED_ERROR: "Diese Operation ist nicht erlaubt.",
  ER_CANT_EXECUTE_IN_READ_ONLY_TRANSACTION: "Schreibende Operationen sind nicht erlaubt.",
  ER_BAD_TABLE_ERROR: "Unbekannte Tabelle oder unbekannter Alias in der Abfrage.",
  ER_NONUNIQ_TABLE:
    "Tabelle oder Alias doppelt verwendet: Wenn Sie eine Tabelle mehrfach brauchen (Self Join), geben Sie jeder Verwendung einen eigenen Alias.",
  ER_WRONG_NUMBER_OF_COLUMNS_IN_SELECT: "Die Anzahl der Spalten passt nicht zusammen.",
  ER_OPERAND_COLUMNS: "Ein Ausdruck liefert die falsche Anzahl an Spalten.",
  ER_SUBQUERY_NO_1_ROW: "Eine Unterabfrage liefert mehr als eine Zeile.",
  ER_TRUNCATED_WRONG_VALUE: "Ein Wert hat das falsche Format (z. B. ein ungültiges Datum).",
  ER_ILLEGAL_REFERENCE: "Ungültiger Bezug: Ein Alias wird an einer Stelle verwendet, an der er noch nicht bekannt ist.",
};

export function toSqlErrorInfo(e: unknown): SqlErrorInfo {
  if (e instanceof DatabaseConfigError) {
    return { code: "DB_CONFIG", message: e.message };
  }
  const err = (e ?? {}) as MysqlLikeError;
  const code = err.code ?? "UNKNOWN";
  if (code === "ECONNREFUSED" || code === "ETIMEDOUT" || code === "PROTOCOL_CONNECTION_LOST") {
    return {
      code: "DB_UNAVAILABLE",
      message: "Die Übungsdatenbank ist nicht erreichbar. Starten Sie sie mit „npm run db:start“.",
    };
  }
  if (code === "PROTOCOL_SEQUENCE_TIMEOUT") {
    return { code: "ER_QUERY_TIMEOUT", message: explanations.ER_QUERY_TIMEOUT };
  }
  const detail = err.sqlMessage ?? err.message;
  const message = explanations[code] ?? "Die Datenbank hat einen Fehler gemeldet.";
  return { code, message, detail: detail ? cleanDetail(detail) : undefined };
}

/** Entfernt interne Datenbanknamen aus Fehlermeldungen. */
function cleanDetail(detail: string): string {
  return detail.replace(/\bbycedb(_pruef)?\./gi, "").replace(/\bByceDB_Pruef\b/g, "ByceDB");
}

export const ROW_LIMIT_NOTE = `Es werden höchstens ${MAX_ROWS.toLocaleString("de-DE")} Zeilen angezeigt.`;
