import { afterAll, describe, expect, test } from "vitest";
import { executeUserQuery } from "@/server/checker";
import { closePools, MAX_ROWS, runSelect } from "@/server/db";
import { getSchema, getTablePage } from "@/server/schema";

afterAll(closePools);

const TABLES = [
  "Abteilungen",
  "Angestellte",
  "Artikel",
  "Auftraege",
  "Auftragspositionen",
  "Geh_Klassen",
  "Kunden",
  "Lager",
  "Lagerbestand",
  "Lieferanten",
  "Lieferprogramme",
  "Teile",
];

describe("Datenbank laden und initialisieren", () => {
  test("Schema enthält alle Tabellen aus byce_komplett.sql", async () => {
    const schema = await getSchema();
    expect(schema.map((t) => t.name).sort()).toEqual(TABLES);
    const ang = schema.find((t) => t.name === "Angestellte")!;
    expect(ang.rowCount).toBe(25);
    expect(ang.columns.find((c) => c.name === "Ang_Nr")).toMatchObject({ primaryKey: true });
    expect(ang.columns.find((c) => c.name === "Abt_Nr")).toMatchObject({
      nullable: true,
      foreignKey: { table: "Abteilungen", column: "Abt_Nr" },
    });
  });

  test("Prüfdatenbank enthält zusätzliche Zeilen", async () => {
    const main = await runSelect("SELECT COUNT(*) AS n FROM Angestellte", "main");
    const check = await runSelect("SELECT COUNT(*) AS n FROM Angestellte", "check");
    expect(Number(check.rows[0][0])).toBeGreaterThan(Number(main.rows[0][0]));
  });

  test("Tabellenvorschau: Seiten, Sortierung, Suche", async () => {
    const p1 = await getTablePage({ table: "Angestellte", page: 1, pageSize: 10, sort: "Gehalt", dir: "desc" });
    expect(p1.total).toBe(25);
    expect(p1.rows).toHaveLength(10);
    const gehalt = p1.columns.findIndex((c) => c.name === "Gehalt");
    expect(Number(p1.rows[0][gehalt])).toBe(10000);
    const f = await getTablePage({ table: "Kunden", page: 1, pageSize: 25, filter: "Gummersbach" });
    expect(f.total).toBe(2);
    await expect(getTablePage({ table: "Kunden; DROP TABLE x", page: 1, pageSize: 10 })).rejects.toThrow();
  });
});

describe("Abfragen ausführen", () => {
  test("gültiges SELECT", async () => {
    const r = await executeUserQuery("SELECT Nachname, Gehalt FROM Angestellte WHERE Ang_Nr = 1");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.columns.map((c) => c.name)).toEqual(["Nachname", "Gehalt"]);
    expect(r.result.columns[1].kind).toBe("number");
    expect(r.result.rows).toEqual([["Maurer", "10000.00"]]);
    expect(r.result.rowCount).toBe(1);
  });

  test("leeres Ergebnis behält die Spalten", async () => {
    const r = await executeUserQuery("SELECT Nachname FROM Kunden WHERE 1 = 0");
    expect(r.ok && r.result.columns.map((c) => c.name)).toEqual(["Nachname"]);
    expect(r.ok && r.result.rowCount).toBe(0);
  });

  test("NULL-Werte und Datumswerte", async () => {
    const r = await executeUserQuery("SELECT Lieferdatum, Bestelldatum FROM Auftraege WHERE AuftragsNr = 3");
    expect(r.ok && r.result.rows).toEqual([[null, "2026-02-10"]]);
  });

  test("Syntaxfehler mit deutscher Erklärung", async () => {
    const r = await executeUserQuery("SELECT Nachname FORM Kunden");
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.error.code).toBe("ER_PARSE_ERROR");
    expect(r.error.message).toMatch(/Syntax/i);
  });

  test("unbekannte Spalte und Tabelle", async () => {
    const a = await executeUserQuery("SELECT Gehalt FROM Kunden");
    expect(!a.ok && a.error.code).toBe("ER_BAD_FIELD_ERROR");
    const b = await executeUserQuery("SELECT * FROM Mitarbeiter");
    expect(!b.ok && b.error.code).toBe("ER_NO_SUCH_TABLE");
  });

  test("Schreibbefehle werden vor der Datenbank abgefangen", async () => {
    for (const sql of [
      "DELETE FROM Kunden",
      "UPDATE Angestellte SET Gehalt = 0",
      "INSERT INTO Kunden (Kun_Nr) VALUES (99)",
      "DROP TABLE Kunden",
      "ALTER TABLE Kunden ADD x INT",
      "TRUNCATE TABLE Kunden",
      "SELECT 1; DELETE FROM Kunden",
    ]) {
      const r = await executeUserQuery(sql);
      expect(r.ok, sql).toBe(false);
    }
    const count = await runSelect("SELECT COUNT(*) FROM Kunden");
    expect(Number(count.rows[0][0])).toBe(8);
  });

  test("auch ohne Vorprüfung kann das Datenbankkonto nicht schreiben", async () => {
    await expect(runSelect("DELETE FROM Kunden")).rejects.toThrow();
    await expect(runSelect("CREATE TABLE x (a INT)")).rejects.toThrow();
  });

  test("lange Abfragen werden abgebrochen", async () => {
    const r = await executeUserQuery(
      "SELECT COUNT(*) FROM Angestellte a, Angestellte b, Angestellte c, Angestellte d, Angestellte e, Angestellte f " +
        "WHERE a.Gehalt + b.Gehalt + c.Gehalt + d.Gehalt + e.Gehalt + f.Gehalt > 0",
    );
    expect(r.ok).toBe(false);
    expect(!r.ok && r.error.code).toBe("ER_QUERY_TIMEOUT");
  });

  test("Zeilenlimit", async () => {
    const r = await executeUserQuery("SELECT a.Ang_Nr FROM Angestellte a, Angestellte b, Angestellte c");
    expect(r.ok && r.result.truncated).toBe(true);
    expect(r.ok && r.result.rowCount).toBe(MAX_ROWS);
  });
});
