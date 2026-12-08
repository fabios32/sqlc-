import { describe, expect, test } from "vitest";
import type { CellValue, QueryResult, ResultColumn } from "@/lib/types";
import type { ResultValidation } from "@/server/lessons/types";
import { compareResults, valuesEqual } from "@/server/validator";

const col = (name: string, kind: ResultColumn["kind"] = "text"): ResultColumn => ({ name, kind, typeName: kind });
const res = (columns: ResultColumn[], rows: CellValue[][]): QueryResult => ({
  columns,
  rows,
  rowCount: rows.length,
  durationMs: 1,
  truncated: false,
});
const unordered: ResultValidation = { type: "result", orderMatters: false, columnNamesMatter: true, numericTolerance: 0.001 };
const ordered = (...orderBy: [string, "asc" | "desc"][]): ResultValidation => ({
  ...unordered,
  orderMatters: true,
  orderBy: orderBy.map(([column, direction]) => ({ column, direction })),
});
const codes = (o: ReturnType<typeof compareResults>) => o.feedback.map((f) => f.code);

const cols = [col("Nachname"), col("Gehalt", "number")];
const expected = res(cols, [
  ["Maurer", "10000.00"],
  ["Fama", "9000.00"],
  ["Heck", "7500.00"],
]);

describe("compareResults – Spalten", () => {
  test("identisches Ergebnis ist korrekt", () => {
    expect(compareResults(expected, expected, unordered).correct).toBe(true);
  });
  test("Spaltennamen ohne Beachtung der Groß-/Kleinschreibung", () => {
    const actual = res([col("nachname"), col("GEHALT", "number")], expected.rows);
    expect(compareResults(expected, actual, unordered).correct).toBe(true);
  });
  test("falsche Spaltenanzahl", () => {
    const actual = res([col("Nachname")], [["Maurer"], ["Fama"], ["Heck"]]);
    expect(codes(compareResults(expected, actual, unordered))).toEqual(["COLUMN_COUNT"]);
  });
  test("falscher Alias", () => {
    const actual = res([col("Nachname"), col("Lohn", "number")], expected.rows);
    expect(codes(compareResults(expected, actual, unordered))).toEqual(["COLUMN_NAMES"]);
  });
  test("vertauschte Spalten", () => {
    const actual = res([col("Gehalt", "number"), col("Nachname")], expected.rows.map(([a, b]) => [b, a]));
    expect(codes(compareResults(expected, actual, unordered))).toEqual(["COLUMN_ORDER"]);
  });
  test("Spaltennamen egal, wenn so konfiguriert", () => {
    const actual = res([col("a"), col("b", "number")], expected.rows);
    expect(compareResults(expected, actual, { ...unordered, columnNamesMatter: false }).correct).toBe(true);
  });
});

describe("compareResults – Zeilen", () => {
  test("Reihenfolge egal, wenn keine Sortierung gefordert", () => {
    const actual = res(cols, [...expected.rows].reverse());
    expect(compareResults(expected, actual, unordered).correct).toBe(true);
  });
  test("zu wenige Zeilen", () => {
    expect(codes(compareResults(expected, res(cols, expected.rows.slice(0, 2)), unordered))).toContain("TOO_FEW_ROWS");
  });
  test("zu viele Zeilen", () => {
    const actual = res(cols, [...expected.rows, ["Schmidt", "6500.00"]]);
    expect(codes(compareResults(expected, actual, unordered))).toContain("TOO_MANY_ROWS");
  });
  test("Duplikate werden erkannt", () => {
    const actual = res(cols, [...expected.rows, ["Fama", "9000.00"]]);
    expect(codes(compareResults(expected, actual, unordered))).toEqual(["DUPLICATES"]);
  });
  test("Duplikate in der Musterlösung müssen auch in der Einreichung stehen", () => {
    const exp = res([col("Ort")], [["Köln"], ["Köln"], ["Bonn"]]);
    const act = res([col("Ort")], [["Köln"], ["Bonn"]]);
    expect(compareResults(exp, act, unordered).correct).toBe(false);
  });
  test("falsche Werte bei gleicher Zeilenanzahl", () => {
    const actual = res(cols, [["Maurer", "10000.00"], ["Fama", "9000.00"], ["Heck", "7000.00"]]);
    expect(codes(compareResults(expected, actual, unordered))).toContain("VALUES");
  });
  test("leeres Ergebnis ist gültig", () => {
    const empty = res(cols, []);
    expect(compareResults(empty, empty, unordered).correct).toBe(true);
    expect(compareResults(empty, expected, unordered).correct).toBe(false);
  });
  test("abgeschnittenes Ergebnis wird abgelehnt", () => {
    expect(codes(compareResults(expected, { ...expected, truncated: true }, unordered))).toEqual(["TOO_MANY_ROWS"]);
  });
});

describe("compareResults – NULL", () => {
  const c = [col("Nachname"), col("AuftragsNr", "number")];
  const exp = res(c, [["Wal", null], ["Kranz", 8]]);
  test("NULL ist gleich NULL", () => {
    expect(compareResults(exp, res(c, [["Kranz", 8], ["Wal", null]]), unordered).correct).toBe(true);
  });
  test("0 oder leerer Text statt NULL ist falsch und wird erklärt", () => {
    const o = compareResults(exp, res(c, [["Wal", 0], ["Kranz", 8]]), unordered);
    expect(o.correct).toBe(false);
    expect(codes(o)).toContain("NULL_HANDLING");
    expect(compareResults(res([col("x")], [[null]]), res([col("x")], [[""]]), unordered).correct).toBe(false);
  });
});

describe("compareResults – Zahlen und Toleranz", () => {
  test("Zahl als Text und Zahl sind gleich", () => {
    const actual = res(cols, [["Maurer", 10000], ["Fama", 9000], ["Heck", 7500]]);
    expect(compareResults(expected, actual, unordered).correct).toBe(true);
  });
  test("Abweichung innerhalb der Toleranz", () => {
    expect(valuesEqual("2.3333", 2.33334, 0.001)).toBe(true);
    expect(valuesEqual("2.33", 2.34, 0.001)).toBe(false);
  });
  test("Textspalten werden exakt verglichen", () => {
    expect(valuesEqual("007", "7", 0.001, false)).toBe(false);
    expect(valuesEqual("Köln", "Köln", 0.001, false)).toBe(true);
    expect(valuesEqual("köln", "Köln", 0.001, false)).toBe(false);
  });
});

describe("compareResults – Sortierung", () => {
  const sortedExp = res(cols, [
    ["Maurer", "10000.00"],
    ["Fama", "9000.00"],
    ["Heck", "7500.00"],
  ]);
  test("richtige Sortierung", () => {
    expect(compareResults(sortedExp, sortedExp, ordered(["Gehalt", "desc"])).correct).toBe(true);
  });
  test("falsche Sortierung wird erkannt", () => {
    const actual = res(cols, [...sortedExp.rows].reverse());
    expect(codes(compareResults(sortedExp, actual, ordered(["Gehalt", "desc"])))).toEqual(["ORDER"]);
  });
  test("Gleichstand im Sortierschlüssel: beliebige Reihenfolge erlaubt", () => {
    const exp = res(cols, [["A", 5], ["B", 5], ["C", 3]]);
    const act = res(cols, [["B", 5], ["A", 5], ["C", 3]]);
    expect(compareResults(exp, act, ordered(["Gehalt", "desc"])).correct).toBe(true);
  });
  test("zweiter Sortierschlüssel wird geprüft", () => {
    const exp = res(cols, [["A", 5], ["B", 5], ["C", 3]]);
    const act = res(cols, [["B", 5], ["A", 5], ["C", 3]]);
    expect(compareResults(exp, act, ordered(["Gehalt", "desc"], ["Nachname", "asc"])).correct).toBe(false);
  });
  test("NULL wird aufsteigend zuerst einsortiert (wie MySQL)", () => {
    const c = [col("Lager"), col("Abteilung")];
    const exp = res(c, [[null, "Einkauf"], ["Hauptlager", "Vertrieb"]]);
    expect(compareResults(exp, exp, ordered(["Lager", "asc"])).correct).toBe(true);
    const wrong = res(c, [["Hauptlager", "Vertrieb"], [null, "Einkauf"]]);
    expect(compareResults(exp, wrong, ordered(["Lager", "asc"])).correct).toBe(false);
  });
  test("Umlaute werden deutsch sortiert", () => {
    const c = [col("Nachname")];
    const exp = res(c, [["Müller"], ["Tholler"]]);
    expect(compareResults(exp, exp, ordered(["Nachname", "asc"])).correct).toBe(true);
  });
});
