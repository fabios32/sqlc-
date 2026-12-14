/**
 * Typen, die zwischen Server und Browser ausgetauscht werden.
 * Hier steht bewusst nichts über Musterlösungen oder Validierungsregeln –
 * diese existieren nur in `src/server/lessons`.
 */

export type Difficulty = "easy" | "medium" | "hard";

/** Übungsdatenbank: ByceDB (Lektion 1–7) oder Busunternehmen (Probeklausur). */
export type DbKey = "byce" | "bus";

export const difficultyLabel: Record<Difficulty, string> = {
  easy: "leicht",
  medium: "mittel",
  hard: "schwer",
};

/** Öffentliche Sicht auf eine Aufgabe (ohne Lösung/Validierung). */
export interface PublicTask {
  id: string;
  lessonId: string;
  order: number;
  title: string;
  description: string;
  difficulty: Difficulty;
  topics: string[];
  starterSql: string;
  /** Spaltennamen in der geforderten Reihenfolge (wie in der Aufgabe beschrieben). */
  expectedColumns: string[];
  /** Ob die Aufgabe eine bestimmte Sortierung verlangt. */
  sortRequired: boolean;
  /** Anzahl der gestuften Hinweise (ohne Musterlösung). */
  hintCount: number;
}

export interface PublicLesson {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  /** Datenbank, auf der die Aufgaben der Lektion laufen. */
  database: DbKey;
  /** Kurzbezeichnung in der Seitenleiste statt „Lektion n“ (z. B. „Probe“). */
  label?: string;
  tasks: PublicTask[];
}

export type ColumnKind = "number" | "text" | "date" | "datetime" | "time" | "other";

export interface ResultColumn {
  name: string;
  kind: ColumnKind;
  /** MySQL-Typname, z. B. DECIMAL, VARCHAR (nur zur Anzeige). */
  typeName: string;
}

export type CellValue = string | number | null;

export interface QueryResult {
  columns: ResultColumn[];
  rows: CellValue[][];
  rowCount: number;
  durationMs: number;
  /** true, wenn das Ergebnis wegen des Zeilenlimits abgeschnitten wurde. */
  truncated: boolean;
}

export interface SqlErrorInfo {
  code: string;
  /** Verständliche deutsche Erklärung. */
  message: string;
  /** Originalmeldung des Datenbankservers (falls vorhanden). */
  detail?: string;
}

export type QueryResponse = { ok: true; result: QueryResult } | { ok: false; error: SqlErrorInfo };

export type FeedbackCode =
  | "CORRECT"
  | "SQL_ERROR"
  | "BLOCKED"
  | "COLUMN_COUNT"
  | "COLUMN_NAMES"
  | "COLUMN_ORDER"
  | "TOO_MANY_ROWS"
  | "TOO_FEW_ROWS"
  | "DUPLICATES"
  | "NULL_HANDLING"
  | "VALUES"
  | "ORDER"
  | "HIDDEN_DATA";

export interface FeedbackItem {
  code: FeedbackCode;
  title: string;
  message: string;
}

export interface CheckResponse {
  status: "correct" | "incorrect" | "error";
  feedback: FeedbackItem[];
  /** Ergebnis der eingereichten Abfrage auf den sichtbaren Beispieldaten. */
  result?: QueryResult;
}

export interface SchemaColumn {
  name: string;
  type: string;
  nullable: boolean;
  primaryKey: boolean;
  foreignKey?: { table: string; column: string };
  defaultValue: string | null;
}

export interface SchemaTable {
  name: string;
  rowCount: number;
  columns: SchemaColumn[];
}

export interface TablePage {
  table: string;
  columns: ResultColumn[];
  rows: CellValue[][];
  total: number;
  page: number;
  pageSize: number;
}
