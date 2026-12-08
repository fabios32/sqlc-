import type { CellValue, FeedbackItem, QueryResult } from "@/lib/types";
import type { ResultValidation } from "./lessons/types";

/**
 * Vergleicht das Ergebnis der eingereichten Abfrage mit dem Ergebnis der Musterlösung.
 * Reine Funktion ohne Datenbankzugriff – dadurch gut testbar.
 *
 * Normalisiert werden nur technisch unwichtige Unterschiede:
 *  - Groß-/Kleinschreibung und Leerzeichen am Rand von Spaltennamen
 *  - Zahlen als Text ("10000.00") vs. Zahl (10000) und Abweichungen innerhalb der Toleranz
 *  - Reihenfolge der Zeilen, sofern keine Sortierung gefordert ist bzw. bei Gleichstand der Sortierschlüssel
 */

export interface CompareOutcome {
  correct: boolean;
  feedback: FeedbackItem[];
}

const EPS = 1e-9;
const NUMERIC_TEXT = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;
const collator = new Intl.Collator("de", { sensitivity: "base", numeric: false });

function toNumber(v: CellValue): number | null {
  if (typeof v === "number") return v;
  if (typeof v === "string" && NUMERIC_TEXT.test(v.trim())) return Number(v);
  return null;
}

/**
 * Vergleicht zwei Zellen. `numeric` = mindestens eine der beiden Spalten ist numerisch (dann zählt der Zahlenwert,
 * z. B. "10000.00" = 10000); sonst wird exakt als Text verglichen.
 */
export function valuesEqual(expected: CellValue, actual: CellValue, tolerance: number, numeric = true): boolean {
  if (expected === null || actual === null) return expected === actual;
  if (numeric) {
    const a = toNumber(expected);
    const b = toNumber(actual);
    if (a !== null && b !== null) return Math.abs(a - b) <= tolerance + EPS;
  }
  return String(expected) === String(actual);
}

/** numericCols[i]: Spalte i wird numerisch verglichen. */
let numericCols: boolean[] = [];

function rowsEqual(a: CellValue[], b: CellValue[], tolerance: number): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (!valuesEqual(a[i], b[i], tolerance, numericCols[i] ?? true)) return false;
  return true;
}

interface Matching {
  /** Zeilen der Musterlösung ohne Gegenstück. */
  missing: CellValue[][];
  /** Zeilen der Einreichung ohne Gegenstück. */
  extra: CellValue[][];
}

/** Multimengen-Vergleich (Duplikate zählen) mit Toleranz. */
function matchRows(expected: CellValue[][], actual: CellValue[][], tolerance: number): Matching {
  const used = new Array<boolean>(actual.length).fill(false);
  const missing: CellValue[][] = [];
  for (const e of expected) {
    let found = -1;
    for (let j = 0; j < actual.length; j++) {
      if (!used[j] && rowsEqual(e, actual[j], tolerance)) {
        found = j;
        break;
      }
    }
    if (found === -1) missing.push(e);
    else used[found] = true;
  }
  const extra = actual.filter((_, j) => !used[j]);
  return { missing, extra };
}

function dedupe(rows: CellValue[][], tolerance: number): CellValue[][] {
  const out: CellValue[][] = [];
  for (const r of rows) if (!out.some((o) => rowsEqual(o, r, tolerance))) out.push(r);
  return out;
}

/** Vergleich zweier Werte wie MySQL beim Sortieren (NULL zuerst, Text ohne Groß-/Kleinschreibung). */
export function compareForSort(a: CellValue, b: CellValue): number {
  if (a === null && b === null) return 0;
  if (a === null) return -1;
  if (b === null) return 1;
  const na = toNumber(a);
  const nb = toNumber(b);
  if (na !== null && nb !== null) return na === nb ? 0 : na < nb ? -1 : 1;
  return collator.compare(String(a), String(b));
}

/** Prüft, ob `rows` gemäß den Sortierschlüsseln (Spaltenindex + Richtung) sortiert ist. */
export function isSortedBy(rows: CellValue[][], keys: { index: number; direction: "asc" | "desc" }[]): boolean {
  for (let i = 1; i < rows.length; i++) {
    for (const k of keys) {
      const c = compareForSort(rows[i - 1][k.index], rows[i][k.index]);
      const cmp = k.direction === "asc" ? c : -c;
      if (cmp < 0) break; // richtige Reihenfolge, nächstes Zeilenpaar
      if (cmp > 0) return false;
      // Gleichstand: nächsten Schlüssel prüfen
    }
  }
  return true;
}

const norm = (s: string) => s.trim().toLowerCase();

function item(code: FeedbackItem["code"], title: string, message: string): FeedbackItem {
  return { code, title, message };
}

export function compareResults(
  expected: QueryResult,
  actual: QueryResult,
  validation: ResultValidation,
): CompareOutcome {
  const tol = validation.numericTolerance;
  numericCols = expected.columns.map(
    (c, i) => c.kind === "number" || actual.columns[i]?.kind === "number",
  );
  const expCols = expected.columns.map((c) => c.name);
  const actCols = actual.columns.map((c) => c.name);

  // 1. Spaltenanzahl
  if (expCols.length !== actCols.length) {
    return {
      correct: false,
      feedback: [
        item(
          "COLUMN_COUNT",
          "Falsche Spalten ausgewählt",
          `Erwartet werden ${expCols.length} Spalte${expCols.length === 1 ? "" : "n"}, Ihre Abfrage liefert ${actCols.length}. Prüfen Sie, welche Angaben die Aufgabe verlangt.`,
        ),
      ],
    };
  }

  // 2. Spaltennamen / Aliase
  if (validation.columnNamesMatter) {
    const wrong = expCols
      .map((name, i) => ({ name, got: actCols[i], i }))
      .filter((x) => norm(x.name) !== norm(x.got));
    if (wrong.length) {
      const sameSet =
        [...expCols].map(norm).sort().join("|") === [...actCols].map(norm).sort().join("|");
      if (sameSet) {
        return {
          correct: false,
          feedback: [
            item(
              "COLUMN_ORDER",
              "Spaltenreihenfolge stimmt nicht",
              `Die Spalten sind richtig, stehen aber in der falschen Reihenfolge. Erwartet: ${expCols.join(", ")}.`,
            ),
          ],
        };
      }
      return {
        correct: false,
        feedback: [
          item(
            "COLUMN_NAMES",
            "Spaltenname oder Alias stimmt nicht",
            wrong
              .map((w) => `Spalte ${w.i + 1}: erwartet „${w.name}“, erhalten „${w.got}“.`)
              .join(" ") + " Vergeben Sie geforderte Namen mit AS.",
          ),
        ],
      };
    }
  }

  // 3. Zeilen als Multimenge vergleichen
  if (actual.truncated) {
    return {
      correct: false,
      feedback: [
        item(
          "TOO_MANY_ROWS",
          "Zu viele Zeilen",
          "Ihre Abfrage liefert sehr viele Zeilen und wurde abgeschnitten. Fehlt eine Join- oder WHERE-Bedingung?",
        ),
      ],
    };
  }

  const { missing, extra } = matchRows(expected.rows, actual.rows, tol);

  if (missing.length || extra.length) {
    const feedback: FeedbackItem[] = [];
    const diff = actual.rowCount - expected.rowCount;

    if (diff > 0 && missing.length === 0) {
      const dedupedActual = dedupe(actual.rows, tol);
      const dedupedMatch = matchRows(expected.rows, dedupedActual, tol);
      if (dedupedMatch.missing.length === 0 && dedupedMatch.extra.length === 0) {
        feedback.push(
          item(
            "DUPLICATES",
            "Duplikate wurden nicht entfernt",
            `Ihr Ergebnis enthält alle richtigen Zeilen, aber ${diff} davon doppelt. Jede Zeile soll nur einmal erscheinen (DISTINCT).`,
          ),
        );
        return { correct: false, feedback };
      }
    }

    if (diff > 0) {
      feedback.push(
        item(
          "TOO_MANY_ROWS",
          "Zu viele Zeilen",
          `Erwartet werden ${expected.rowCount} Zeile${expected.rowCount === 1 ? "" : "n"}, Ihre Abfrage liefert ${actual.rowCount}. Prüfen Sie Ihre Filterbedingungen.`,
        ),
      );
    } else if (diff < 0) {
      feedback.push(
        item(
          "TOO_FEW_ROWS",
          "Zu wenige Zeilen",
          `Erwartet werden ${expected.rowCount} Zeile${expected.rowCount === 1 ? "" : "n"}, Ihre Abfrage liefert ${actual.rowCount}. Ist eine Bedingung zu streng, oder fehlen Zeilen durch die Art des Joins?`,
        ),
      );
    } else {
      feedback.push(
        item(
          "VALUES",
          "Werte stimmen nicht",
          `Die Zeilenanzahl stimmt, aber ${extra.length} Zeile${extra.length === 1 ? " enthält" : "n enthalten"} falsche Werte. Prüfen Sie Berechnungen, Rundung und Bedingungen.`,
        ),
      );
    }

    if (nullsInvolved(missing, extra, tol)) {
      feedback.push(
        item(
          "NULL_HANDLING",
          "NULL-Werte falsch behandelt",
          "Die Abweichung betrifft Zeilen oder Werte mit NULL. Denken Sie daran: NULL prüft man mit IS NULL / IS NOT NULL, und Berechnungen mit NULL ergeben NULL.",
        ),
      );
    }
    return { correct: false, feedback };
  }

  // 4. Sortierung
  if (validation.orderMatters) {
    const keys = (validation.orderBy ?? []).map((k) => ({
      index: expCols.findIndex((c) => norm(c) === norm(k.column)),
      direction: k.direction,
    }));
    const ok =
      keys.length > 0 && keys.every((k) => k.index >= 0)
        ? isSortedBy(actual.rows, keys)
        : expected.rows.every((r, i) => rowsEqual(r, actual.rows[i], tol));
    if (!ok) {
      const how = (validation.orderBy ?? [])
        .map((k) => `${k.column} ${k.direction === "asc" ? "aufsteigend" : "absteigend"}`)
        .join(", danach ");
      return {
        correct: false,
        feedback: [
          item(
            "ORDER",
            "Ergebnis ist nicht wie gefordert sortiert",
            `Alle Zeilen stimmen, aber die Reihenfolge nicht. Gefordert: ${how || "siehe Aufgabe"}.`,
          ),
        ],
      };
    }
  }

  return { correct: true, feedback: [item("CORRECT", "Korrekt!", "Ihr Ergebnis stimmt mit der Musterlösung überein.")] };
}

/**
 * Heuristik: Betrifft die Abweichung NULL-Werte? Ja, wenn fehlende oder überzählige Zeilen NULL enthalten
 * oder wenn sich ein fehlendes/überzähliges Zeilenpaar nur an Stellen mit NULL unterscheidet.
 */
function nullsInvolved(missing: CellValue[][], extra: CellValue[][], tol: number): boolean {
  const hasNull = (r: CellValue[]) => r.some((v) => v === null);
  if (missing.some(hasNull) || extra.some(hasNull)) return true;
  return missing.some((m) =>
    extra.some((x) => m.every((v, i) => v === null || x[i] === null || valuesEqual(v, x[i], tol, numericCols[i]))),
  );
}
