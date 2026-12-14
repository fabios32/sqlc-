import type { DbKey, Difficulty } from "@/lib/types";

export interface SortKey {
  /** Spaltenname aus `expectedColumns` (Groß-/Kleinschreibung egal). */
  column: string;
  direction: "asc" | "desc";
}

export interface ResultValidation {
  type: "result";
  /** Muss die Zeilenreihenfolge stimmen? Nur wenn die Aufgabe eine Sortierung verlangt. */
  orderMatters: boolean;
  /**
   * Geforderte Sortierschlüssel. Bei Gleichstand ist jede Reihenfolge korrekt,
   * deshalb wird gegen die Schlüssel geprüft und nicht gegen die exakte Zeilenfolge.
   */
  orderBy?: SortKey[];
  /** Müssen die Spaltennamen (Aliase) stimmen? */
  columnNamesMatter: boolean;
  /** Erlaubte Abweichung bei Zahlen (absolut). */
  numericTolerance: number;
}

/** Vollständige Aufgabe inkl. Musterlösung – existiert ausschließlich serverseitig. */
export interface TaskDefinition {
  id: string;
  lessonId: string;
  order: number;
  title: string;
  description: string;
  difficulty: Difficulty;
  topics: string[];
  starterSql: string;
  expectedColumns: string[];
  solutionSql: string;
  validation: ResultValidation;
  /** Datenbank, auf der Lösung und Einreichung laufen. */
  database: DbKey;
  /**
   * Gestufte Hinweise:
   * 1. allgemeiner Hinweis
   * 2. benötigte Tabellen / Funktionen
   * 3. Struktur der Abfrage
   * Die Musterlösung ist Stufe 4 und wird separat und nur auf ausdrücklichen Wunsch ausgeliefert.
   */
  hints: [string, string, string];
}

export interface LessonDefinition {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  /** Kurzbezeichnung in der Seitenleiste statt „Lektion n“. */
  label?: string;
  tasks: TaskDefinition[];
}
