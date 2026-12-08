import { describe, expect, test } from "vitest";
import { guardSql } from "@/server/sqlGuard";

const blocked = (sql: string) => {
  const r = guardSql(sql);
  return r.ok ? "OK" : r.code;
};

describe("guardSql – erlaubte Abfragen", () => {
  test.each([
    "SELECT * FROM Kunden",
    "select Nachname from Kunden;",
    "SELECT Nachname FROM Kunden;;  ",
    "  -- Kommentar\nSELECT 1",
    "SELECT 'DROP TABLE x; DELETE' AS txt",
    "SELECT `Name` FROM Abteilungen /* UPDATE im Kommentar */",
    "(SELECT 1) UNION (SELECT 2)",
    "SELECT Ort FROM Lager UNION SELECT Ort FROM Abteilungen ORDER BY Ort",
    "SELECT Nachname FROM Angestellte WHERE Nachname LIKE 'O''Neil'",
    "SELECT TRUNCATE(Bestand / 30, 0) AS Paletten FROM Lagerbestand",
    "SELECT INSERT(Nachname, 1, 1, 'X') FROM Kunden",
  ])("%s", (sql) => {
    expect(guardSql(sql).ok).toBe(true);
  });

  test("entfernt abschließende Semikolons und Kommentare", () => {
    const r = guardSql("SELECT 1; -- fertig");
    expect(r).toEqual({ ok: true, sql: expect.stringMatching(/^SELECT 1\s*$/) });
  });
});

describe("guardSql – blockiert Schreib- und Verwaltungsbefehle", () => {
  test.each([
    ["INSERT INTO Kunden VALUES (1)", "WRITE_COMMAND"],
    ["UPDATE Angestellte SET Gehalt = 0", "WRITE_COMMAND"],
    ["DELETE FROM Kunden", "WRITE_COMMAND"],
    ["DROP TABLE Kunden", "WRITE_COMMAND"],
    ["ALTER TABLE Kunden ADD x INT", "WRITE_COMMAND"],
    ["TRUNCATE TABLE Kunden", "WRITE_COMMAND"],
    ["truncate Kunden", "WRITE_COMMAND"],
    ["TRUNCATE (Kunden)", "NOT_SELECT"],
    ["SELECT 1 FROM Kunden UNION DELETE FROM Kunden", "WRITE_COMMAND"],
    ["CREATE TABLE t (x INT)", "WRITE_COMMAND"],
    ["SELECT * FROM Kunden WHERE 1=1 OR (DELETE)", "WRITE_COMMAND"],
    ["SELECT 1 FROM Kunden UNION DELETE (Kunden)", "WRITE_COMMAND"],
    ["SELECT 1 FROM Kunden UNION UPDATE(Kunden)", "WRITE_COMMAND"],
    ["SHOW TABLES", "NOT_SELECT"],
    ["WITH x AS (SELECT 1) SELECT * FROM x", "NOT_SELECT"],
  ])("%s → %s", (sql, code) => {
    expect(blocked(sql)).toBe(code);
  });
});

describe("guardSql – Tricks", () => {
  test("mehrere Anweisungen", () => {
    expect(blocked("SELECT 1; SELECT 2")).toBe("MULTIPLE_STATEMENTS");
    expect(blocked("SELECT 1; DROP TABLE Kunden")).toBe("MULTIPLE_STATEMENTS");
  });
  test("Semikolon im String zählt nicht als Trenner", () => {
    expect(blocked("SELECT ';' AS x")).toBe("OK");
  });
  test("ausführbare Kommentare und Optimizer-Hinweise", () => {
    expect(blocked("SELECT 1 /*! ; DROP TABLE Kunden */")).toBe("EXECUTABLE_COMMENT");
    expect(blocked("SELECT /*+ MAX_EXECUTION_TIME(999999) */ 1")).toBe("EXECUTABLE_COMMENT");
  });
  test("Schreibbefehl nach Kommentar wird erkannt", () => {
    expect(blocked("/* harmlos */ DELETE FROM Kunden")).toBe("WRITE_COMMAND");
    expect(blocked("-- SELECT\nDELETE FROM Kunden")).toBe("WRITE_COMMAND");
  });
  test("offene Zeichenketten und Kommentare", () => {
    expect(blocked("SELECT 'abc")).toBe("UNTERMINATED");
    expect(blocked("SELECT 1 /* offen")).toBe("UNTERMINATED");
  });
  test("SELECT … INTO, Sperren, Variablen, Bremsen", () => {
    expect(blocked("SELECT * INTO OUTFILE '/tmp/x' FROM Kunden")).toBe("FORBIDDEN");
    expect(blocked("SELECT * FROM Kunden FOR UPDATE")).not.toBe("OK");
    expect(blocked("SELECT * FROM Kunden FOR SHARE")).toBe("FORBIDDEN");
    expect(blocked("SELECT SLEEP(10)")).toBe("FORBIDDEN");
    expect(blocked("SELECT BENCHMARK(1000000000, MD5('x'))")).toBe("FORBIDDEN");
    expect(blocked("SELECT @@version")).toBe("FORBIDDEN");
    expect(blocked("SELECT @a := 1")).toBe("FORBIDDEN");
  });
  test("leer und zu lang", () => {
    expect(blocked("   ")).toBe("EMPTY");
    expect(blocked("-- nur Kommentar")).toBe("EMPTY");
    expect(blocked("SELECT " + "1,".repeat(6000) + "1")).toBe("TOO_LONG");
  });
});
