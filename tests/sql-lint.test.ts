import { afterAll, describe, expect, test } from "vitest";
import { closePools } from "@/server/db";
import { lintSql } from "@/server/sqlLint";

afterAll(closePools);

/** Markierter Text einer einzeiligen Abfrage. */
function marked(sql: string, d: { startLine: number; startColumn: number; endColumn: number }) {
  return sql.split("\n")[d.startLine - 1].slice(d.startColumn - 1, d.endColumn - 1);
}

describe("SQL-Live-Prüfung", () => {
  test("korrekte Abfrage ohne Befund", async () => {
    expect(await lintSql("SELECT Kun_Nr, Nachname FROM Kunden ORDER BY Nachname")).toEqual([]);
  });

  test("unbekannte Spalte wird markiert", async () => {
    const sql = "SELECT Kun_Nr, Nmae FROM Kunden";
    const d = await lintSql(sql);
    expect(d).toHaveLength(1);
    expect(d[0].severity).toBe("error");
    expect(d[0].code).toBe("ER_BAD_FIELD_ERROR");
    expect(marked(sql, d[0])).toBe("Nmae");
  });

  test("unbekannte Tabelle wird markiert", async () => {
    const sql = "SELECT * FROM Kundne";
    const d = await lintSql(sql);
    expect(d[0].code).toBe("ER_NO_SUCH_TABLE");
    expect(marked(sql, d[0])).toBe("Kundne");
  });

  test("Syntaxfehler in Zeile 2 an der richtigen Stelle", async () => {
    const sql = "SELECT Kun_Nr, Name\nFROM Kunden WHRE Ort = 'Köln'";
    const d = await lintSql(sql);
    expect(d[0].code).toBe("ER_PARSE_ERROR");
    expect(d[0].startLine).toBe(2);
  });

  test("Kommentare verschieben die Position nicht", async () => {
    const sql = "SELECT Nmae /* Kommentar */ FROM Kunden -- Ende";
    const d = await lintSql(sql);
    expect(marked(sql, d[0])).toBe("Nmae");
  });

  test("mehrdeutige Spalte markiert nur die unqualifizierte Stelle", async () => {
    const sql = "SELECT k.Kun_Nr, Kun_Nr FROM Kunden k JOIN Auftraege a ON a.Kun_Nr = k.Kun_Nr";
    const d = await lintSql(sql);
    expect(d[0].code).toBe("ER_NON_UNIQ_ERROR");
    expect(d.every((x) => sql.slice(x.startColumn - 2, x.startColumn - 1) !== ".")).toBe(true);
  });

  test("verbotener Befehl wird markiert", async () => {
    const sql = "SELECT * FROM Kunden; DELETE FROM Kunden";
    const d = await lintSql(sql);
    expect(d[0].severity).toBe("error");
    expect(["WRITE_COMMAND", "MULTIPLE_STATEMENTS"]).toContain(d[0].code);
  });

  test("= NULL und ORDER BY 'Text' werden als sinnlos gewarnt", async () => {
    const sql = "SELECT Nachname FROM Kunden WHERE Ort = NULL ORDER BY 'Nachname'";
    const d = await lintSql(sql);
    expect(d.map((x) => x.code).sort()).toEqual(["SQL_CONST_ORDER", "SQL_NULL_COMPARE"]);
    expect(d.every((x) => x.severity === "warning")).toBe(true);
    expect(marked(sql, d.find((x) => x.code === "SQL_CONST_ORDER")!)).toBe("'Nachname'");
  });

  test("LIKE ohne Platzhalter als Hinweis", async () => {
    const d = await lintSql("SELECT Nachname FROM Kunden WHERE Nachname LIKE 'Meier'");
    expect(d).toHaveLength(1);
    expect(d[0].severity).toBe("info");
  });

  test("leere Eingabe", async () => {
    expect(await lintSql("   ")).toEqual([]);
  });
});
