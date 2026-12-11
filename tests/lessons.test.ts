import { afterAll, describe, expect, test } from "vitest";
import type { FeedbackCode } from "@/lib/types";
import { checkSubmission } from "@/server/checker";
import { closePools, runSelect } from "@/server/db";
import { allTasks, getPublicLessons, getTask, lessons } from "@/server/lessons";

afterAll(closePools);

async function check(taskId: string, sql: string) {
  const task = getTask(taskId);
  if (!task) throw new Error(`Aufgabe ${taskId} fehlt`);
  const r = await checkSubmission(task, sql);
  return { status: r.status, codes: r.feedback.map((f) => f.code) };
}

describe("Aufbau der Lektionen", () => {
  test("Lektion 1 bis 5 mit je 8 Aufgaben, Lektion 6 mit 9", () => {
    expect(lessons.map((l) => l.order)).toEqual([1, 2, 3, 4, 5, 6]);
    for (const l of lessons) {
      const n = l.order === 6 ? 9 : 8;
      expect(l.tasks).toHaveLength(n);
      expect(l.tasks.map((t) => t.order)).toEqual(Array.from({ length: n }, (_, i) => i + 1));
    }
    const ids = allTasks().map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("Sortierschlüssel sind Ergebnisspalten und Hinweise vollständig", () => {
    for (const t of allTasks()) {
      for (const k of t.validation.orderBy ?? []) expect(t.expectedColumns, t.id).toContain(k.column);
      expect(t.hints, t.id).toHaveLength(3);
      if (t.validation.orderMatters) expect(t.description, t.id).toMatch(/sortier/i);
    }
  });

  test("öffentliche Daten enthalten weder Lösung noch Hinweistexte", () => {
    const json = JSON.stringify(getPublicLessons());
    expect(json).not.toMatch(/solutionSql|validation|"hints"/);
    for (const t of allTasks()) {
      expect(json).not.toContain(t.solutionSql);
      for (const h of t.hints) expect(json).not.toContain(h);
    }
  });
});

describe("Musterlösungen", () => {
  test.each(allTasks().map((t) => [t.id, t] as const))("%s", async (_id, t) => {
    for (const target of ["main", "check"] as const) {
      const r = await runSelect(t.solutionSql, target);
      expect(r.columns.map((c) => c.name), `${t.id} ${target}`).toEqual(t.expectedColumns);
      expect(r.truncated).toBe(false);
    }
    const r = await check(t.id, t.solutionSql);
    expect(r.status).toBe("correct");
  });
});

/** Falsche Einreichungen, die erkannt werden müssen – mindestens eine je Lektion. */
const wrong: [string, string, string, FeedbackCode][] = [
  // Lektion 1
  ["lesson-1-task-2", "fehlendes DISTINCT", "SELECT Ort FROM Angestellte ORDER BY Ort", "DUPLICATES"],
  ["lesson-1-task-3", ">= statt >", "SELECT Ang_Nr, Nachname, Vorname, Gehalt FROM Angestellte WHERE Gehalt >= 5000 ORDER BY Gehalt DESC", "TOO_MANY_ROWS"],
  ["lesson-1-task-3", "falsche Sortierrichtung", "SELECT Ang_Nr, Nachname, Vorname, Gehalt FROM Angestellte WHERE Gehalt > 5000 ORDER BY Gehalt", "ORDER"],
  ["lesson-1-task-8", "fest eingetragene Nummern", "SELECT Kun_Nr, Nachname, Vorname, Ort FROM Kunden WHERE Kun_Nr IN (1, 3, 5, 6) ORDER BY Ort, Nachname", "HIDDEN_DATA"],
  // Lektion 2
  ["lesson-2-task-4", "falscher Alias", "SELECT Bezeichnung, Verkaufspreis, ROUND(Verkaufspreis * 1.19, 0) AS Brutto FROM Artikel ORDER BY 3 DESC", "COLUMN_NAMES"],
  ["lesson-2-task-4", "nicht gerundet", "SELECT Bezeichnung, Verkaufspreis, Verkaufspreis * 1.19 AS Bruttopreis FROM Artikel ORDER BY Bruttopreis DESC", "VALUES"],
  ["lesson-2-task-6", "Jahr vergessen", "SELECT AuftragsNr, Bestelldatum, MONTH(Bestelldatum) AS Monat FROM Auftraege WHERE MONTH(Bestelldatum) BETWEEN 1 AND 3 ORDER BY Bestelldatum", "HIDDEN_DATA"],
  // Lektion 3
  ["lesson-3-task-6", "HAVING vergessen", "SELECT TNr, COUNT(*) AS Anzahl_Lieferanten, ROUND(AVG(Einkaufspreis), 2) AS Durchschnittspreis FROM Lieferprogramme GROUP BY TNr ORDER BY TNr", "TOO_MANY_ROWS"],
  ["lesson-3-task-2", "COUNT ohne DISTINCT", "SELECT COUNT(Kun_Nr) AS Anzahl_Kunden FROM Auftraege", "VALUES"],
  // Lektion 4
  ["lesson-4-task-1", "Kreuzprodukt ohne ON", "SELECT a.AuftragsNr, a.Auftrags_Typ, k.Nachname, k.Vorname FROM Auftraege a, Kunden k ORDER BY a.AuftragsNr", "TOO_MANY_ROWS"],
  ["lesson-4-task-6", "INNER statt LEFT JOIN", "SELECT t.TNr, t.Bezeichnung FROM Teile t JOIN Lieferprogramme lp ON t.TNr = lp.TNr WHERE lp.TNr IS NULL ORDER BY t.TNr", "TOO_FEW_ROWS"],
  ["lesson-4-task-6", "fest eingetragene Nummern", "SELECT TNr, Bezeichnung FROM Teile WHERE TNr IN (14, 15) ORDER BY TNr", "HIDDEN_DATA"],
  // Lektion 5
  ["lesson-5-task-1", "INNER statt LEFT JOIN", "SELECT k.Ort, k.Nachname, a.AuftragsNr, a.Bestelldatum FROM Kunden k JOIN Auftraege a ON k.Kun_Nr = a.Kun_Nr WHERE k.Ort IN ('Gummersbach', 'Dortmund') ORDER BY k.Ort, k.Nachname, a.AuftragsNr", "TOO_FEW_ROWS"],
  ["lesson-5-task-2", "falsche Seite erhalten", "SELECT an.Nachname, an.Vorname, au.AuftragsNr FROM Auftraege au LEFT JOIN Angestellte an ON au.Ang_Nr = an.Ang_Nr WHERE an.Abt_Nr = 3 ORDER BY an.Nachname, au.AuftragsNr", "TOO_FEW_ROWS"],
  ["lesson-5-task-3", "fest eingetragene Nummer", "SELECT Art_Nr, Bezeichnung, Artikel_Typ FROM Artikel WHERE Art_Nr = 8", "HIDDEN_DATA"],
  ["lesson-5-task-4", "Bedingung in WHERE statt ON", "SELECT k.Nachname, k.Vorname, a.AuftragsNr, a.Bestelldatum FROM Kunden k LEFT JOIN Auftraege a ON k.Kun_Nr = a.Kun_Nr WHERE k.Ort = 'Köln' AND a.Auftrags_Typ = 'Angebot' ORDER BY k.Nachname", "TOO_FEW_ROWS"],
  ["lesson-5-task-4", "Typ gar nicht gefiltert", "SELECT k.Nachname, k.Vorname, a.AuftragsNr, a.Bestelldatum FROM Kunden k LEFT JOIN Auftraege a ON k.Kun_Nr = a.Kun_Nr WHERE k.Ort = 'Köln' ORDER BY k.Nachname", "TOO_MANY_ROWS"],
  ["lesson-5-task-5", "NULL nicht ersetzt", "SELECT an.Nachname, an.Vorname, ab.Name AS Abteilung FROM Angestellte an LEFT JOIN Abteilungen ab ON an.Abt_Nr = ab.Abt_Nr WHERE an.Ort = 'Gladbeck' ORDER BY an.Nachname", "VALUES"],
  ["lesson-5-task-5", "Sonderfall fest eingetragen", "SELECT an.Nachname, an.Vorname, CASE WHEN an.Ang_Nr = 24 THEN 'ohne Abteilung' ELSE ab.Name END AS Abteilung FROM Angestellte an LEFT JOIN Abteilungen ab ON an.Abt_Nr = ab.Abt_Nr WHERE an.Ort = 'Gladbeck' ORDER BY an.Nachname", "HIDDEN_DATA"],
  ["lesson-5-task-6", "COUNT(*) statt COUNT(spalte)", "SELECT ar.Bezeichnung, COUNT(*) AS Anzahl_Lager FROM Artikel ar LEFT JOIN Lagerbestand lb ON ar.Art_Nr = lb.Art_Nr GROUP BY ar.Art_Nr, ar.Bezeichnung ORDER BY Anzahl_Lager DESC, ar.Bezeichnung", "VALUES"],
  ["lesson-5-task-7", "NULL statt 0", "SELECT k.Kun_Nr, k.Nachname, SUM(ap.Menge * ar.Verkaufspreis) AS Vorgangsvolumen FROM Kunden k LEFT JOIN Auftraege au ON k.Kun_Nr = au.Kun_Nr LEFT JOIN Auftragspositionen ap ON au.AuftragsNr = ap.AuftragsNr LEFT JOIN Artikel ar ON ap.Art_Nr = ar.Art_Nr GROUP BY k.Kun_Nr, k.Nachname ORDER BY Vorgangsvolumen DESC, k.Kun_Nr", "NULL_HANDLING"],
  ["lesson-5-task-7", "INNER JOIN in der Kette", "SELECT k.Kun_Nr, k.Nachname, COALESCE(SUM(ap.Menge * ar.Verkaufspreis), 0) AS Vorgangsvolumen FROM Kunden k LEFT JOIN Auftraege au ON k.Kun_Nr = au.Kun_Nr JOIN Auftragspositionen ap ON au.AuftragsNr = ap.AuftragsNr JOIN Artikel ar ON ap.Art_Nr = ar.Art_Nr GROUP BY k.Kun_Nr, k.Nachname ORDER BY Vorgangsvolumen DESC, k.Kun_Nr", "TOO_FEW_ROWS"],
  ["lesson-5-task-8", "nur LEFT JOIN", "SELECT l.Ort, l.Bezeichnung AS Lager, ab.Name AS Abteilung FROM Lager l LEFT JOIN Abteilungen ab ON l.Ort = ab.Ort ORDER BY Ort, Lager, Abteilung", "TOO_FEW_ROWS"],
  ["lesson-5-task-8", "UNION ALL", "SELECT l.Ort, l.Bezeichnung AS Lager, ab.Name AS Abteilung FROM Lager l LEFT JOIN Abteilungen ab ON l.Ort = ab.Ort UNION ALL SELECT ab.Ort, l.Bezeichnung, ab.Name FROM Lager l RIGHT JOIN Abteilungen ab ON l.Ort = ab.Ort ORDER BY Ort, Lager, Abteilung", "DUPLICATES"],
  ["lesson-5-task-8", "Ort im zweiten Teil aus Lager", "SELECT l.Ort, l.Bezeichnung AS Lager, ab.Name AS Abteilung FROM Lager l LEFT JOIN Abteilungen ab ON l.Ort = ab.Ort UNION SELECT l.Ort, l.Bezeichnung, ab.Name FROM Lager l RIGHT JOIN Abteilungen ab ON l.Ort = ab.Ort ORDER BY Ort, Lager, Abteilung", "VALUES"],
  // Lektion 6
  ["lesson-6-task-1", "Ort vergessen", "SELECT Nachname, Vorname, Beruf FROM Angestellte WHERE Ang_Nr IN (SELECT Leiter FROM Abteilungen) ORDER BY Nachname", "TOO_MANY_ROWS"],
  ["lesson-6-task-2", "MIN statt MAX", "SELECT t.Bezeichnung AS Teil, l.Name AS Lieferant, lp.Einkaufspreis FROM Lieferprogramme lp JOIN Teile t ON lp.TNr = t.TNr JOIN Lieferanten l ON lp.Lief_Nr = l.Lief_Nr WHERE lp.Einkaufspreis = (SELECT MIN(Einkaufspreis) FROM Lieferprogramme)", "VALUES"],
  ["lesson-6-task-3", "NULL in der ALL-Liste", "SELECT Ang_Nr, Nachname, Vorname, Eintrittsdatum FROM Angestellte WHERE Eintrittsdatum < ALL (SELECT (SELECT a.Eintrittsdatum FROM Angestellte a WHERE a.Ang_Nr = ab.Leiter) FROM Abteilungen ab) ORDER BY Eintrittsdatum", "HIDDEN_DATA"],
  ["lesson-6-task-3", "ANY statt ALL", "SELECT Ang_Nr, Nachname, Vorname, Eintrittsdatum FROM Angestellte WHERE Eintrittsdatum < ANY (SELECT Eintrittsdatum FROM Angestellte WHERE Ang_Nr IN (SELECT Leiter FROM Abteilungen)) ORDER BY Eintrittsdatum", "TOO_MANY_ROWS"],
  ["lesson-6-task-4", "Beruf nicht geprüft", "SELECT Nachname, Vorname, Beruf, Gehalt FROM Angestellte WHERE Gehalt > (SELECT Gehalt FROM Angestellte WHERE Nachname = 'Kussmann') ORDER BY Gehalt DESC", "TOO_MANY_ROWS"],
  ["lesson-6-task-6", "Angebote mitgezählt", "SELECT Art_Nr, Bezeichnung FROM Artikel WHERE Art_Nr NOT IN (SELECT ap.Art_Nr FROM Auftragspositionen ap JOIN Auftraege au ON ap.AuftragsNr = au.AuftragsNr WHERE au.Kun_Nr = 3) ORDER BY Art_Nr", "TOO_FEW_ROWS"],
  ["lesson-6-task-7", "ohne Abteilung mitgezählt", "SELECT d.Abt_Nr, d.Durchschnittsgehalt, g.Geh_Klasse FROM (SELECT Abt_Nr, ROUND(AVG(Gehalt), 2) AS Durchschnittsgehalt FROM Angestellte GROUP BY Abt_Nr) d JOIN Geh_Klassen g ON d.Durchschnittsgehalt BETWEEN g.Min_Gehalt AND g.Max_Gehalt ORDER BY d.Abt_Nr", "TOO_MANY_ROWS"],
  ["lesson-6-task-8", "alle Angestellten gezählt", "SELECT ROUND(AVG(f.Anzahl), 2) AS Frauen_je_Abteilung FROM (SELECT Abt_Nr, COUNT(*) AS Anzahl FROM Angestellte WHERE Abt_Nr IS NOT NULL GROUP BY Abt_Nr) f", "VALUES"],
  ["lesson-6-task-9", "MAX statt MIN", "SELECT Ang_Nr, Gehalt FROM Angestellte WHERE Gehalt = (SELECT MAX(Gehalt) FROM Angestellte)", "VALUES"],
];

describe("falsche Lösungen werden erkannt", () => {
  test.each(wrong)("%s: %s", async (taskId, _label, sql, code) => {
    const r = await check(taskId, sql);
    expect(r.status).toBe("incorrect");
    expect(r.codes).toContain(code);
  });
});

describe("gleichwertige andere Lösungswege werden akzeptiert", () => {
  test.each([
    ["lesson-1-task-3", "SELECT Ang_Nr, Nachname, Vorname, Gehalt FROM Angestellte WHERE NOT Gehalt <= 5000 ORDER BY 4 DESC"],
    ["lesson-4-task-6", "SELECT TNr, Bezeichnung FROM Teile WHERE TNr NOT IN (SELECT TNr FROM Lieferprogramme) ORDER BY TNr"],
    ["lesson-5-task-2", "select AN.nachname, AN.vorname, AU.auftragsnr from Angestellte AN left join Auftraege AU on AU.Ang_Nr = AN.Ang_Nr where AN.Abt_Nr = 3 order by 1, 3"],
    ["lesson-5-task-5", "SELECT an.Nachname, an.Vorname, IFNULL(ab.Name, 'ohne Abteilung') AS Abteilung FROM Abteilungen ab RIGHT JOIN Angestellte an ON an.Abt_Nr = ab.Abt_Nr WHERE an.Ort = 'Gladbeck' ORDER BY an.Nachname"],
    ["lesson-6-task-5", "SELECT t.TNr, t.Bezeichnung FROM Teile t LEFT JOIN Lieferprogramme lp ON t.TNr = lp.TNr WHERE lp.TNr IS NULL ORDER BY t.TNr"],
    ["lesson-6-task-9", "SELECT Ang_Nr, Gehalt FROM Angestellte WHERE Gehalt <= ALL (SELECT Gehalt FROM Angestellte)"],
    ["lesson-6-task-3", "SELECT Ang_Nr, Nachname, Vorname, Eintrittsdatum FROM Angestellte WHERE Eintrittsdatum < (SELECT MIN(a.Eintrittsdatum) FROM Angestellte a JOIN Abteilungen ab ON a.Ang_Nr = ab.Leiter) ORDER BY Eintrittsdatum"],
    ["lesson-5-task-8", "SELECT COALESCE(l.Ort, ab.Ort) AS Ort, l.Bezeichnung AS Lager, ab.Name AS Abteilung FROM Lager l LEFT JOIN Abteilungen ab ON l.Ort = ab.Ort UNION SELECT ab.Ort, l.Bezeichnung, ab.Name FROM Abteilungen ab LEFT JOIN Lager l ON l.Ort = ab.Ort ORDER BY Ort, Lager, Abteilung"],
  ])("%s", async (taskId, sql) => {
    expect((await check(taskId, sql)).status).toBe("correct");
  });
});

describe("unzulässige Einreichungen", () => {
  test("Schreibbefehl ergibt BLOCKED", async () => {
    const r = await check("lesson-1-task-1", "DELETE FROM Lager");
    expect(r).toEqual({ status: "error", codes: ["BLOCKED"] });
  });
  test("Syntaxfehler ergibt SQL_ERROR", async () => {
    const r = await check("lesson-1-task-1", "SELECT LaNr, FROM Lager");
    expect(r).toEqual({ status: "error", codes: ["SQL_ERROR"] });
  });
});
