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
  test("Lektion 1 bis 5 mit je 8 Aufgaben, Lektion 6 mit 9, Lektion 7 mit 4", () => {
    expect(lessons.map((l) => l.order)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    for (const l of lessons) {
      const n = l.order === 6 ? 9 : l.order === 7 ? 4 : 8;
      expect(l.tasks).toHaveLength(n);
      expect(l.tasks.map((t) => t.order)).toEqual(Array.from({ length: n }, (_, i) => i + 1));
    }
    const ids = allTasks().map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("ersetzte Aufgaben bekommen nie die ID einer gelöschten (Fortschritt bleibt richtig zugeordnet)", () => {
    const geloescht = ["lesson-4-task-2", "lesson-4-task-5", "lesson-4-task-6", "lesson-5-task-2", "lesson-5-task-5", "lesson-5-task-6", "lesson-6-task-2", "lesson-6-task-5", "lesson-6-task-8"];
    const ids = new Set(allTasks().map((t) => t.id));
    for (const id of geloescht) expect(ids.has(id), id).toBe(false);
    expect(getTask("lesson-4-task-7")?.title).toBe("Mehr als die Abteilungsleitung");
    expect(getTask("lesson-6-task-9")?.title).toBe("Das niedrigste Gehalt");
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
  // Lektion 5
  ["lesson-5-task-1", "INNER statt LEFT JOIN", "SELECT k.Ort, k.Nachname, a.AuftragsNr, a.Bestelldatum FROM Kunden k JOIN Auftraege a ON k.Kun_Nr = a.Kun_Nr WHERE k.Ort IN ('Gummersbach', 'Dortmund') ORDER BY k.Ort, k.Nachname, a.AuftragsNr", "TOO_FEW_ROWS"],
  ["lesson-5-task-3", "fest eingetragene Nummer", "SELECT Art_Nr, Bezeichnung, Artikel_Typ FROM Artikel WHERE Art_Nr = 8", "HIDDEN_DATA"],
  ["lesson-5-task-4", "Bedingung in WHERE statt ON", "SELECT k.Nachname, k.Vorname, a.AuftragsNr, a.Bestelldatum FROM Kunden k LEFT JOIN Auftraege a ON k.Kun_Nr = a.Kun_Nr WHERE k.Ort = 'Köln' AND a.Auftrags_Typ = 'Angebot' ORDER BY k.Nachname", "TOO_FEW_ROWS"],
  ["lesson-5-task-4", "Typ gar nicht gefiltert", "SELECT k.Nachname, k.Vorname, a.AuftragsNr, a.Bestelldatum FROM Kunden k LEFT JOIN Auftraege a ON k.Kun_Nr = a.Kun_Nr WHERE k.Ort = 'Köln' ORDER BY k.Nachname", "TOO_MANY_ROWS"],
  ["lesson-5-task-7", "NULL statt 0", "SELECT k.Kun_Nr, k.Nachname, SUM(ap.Menge * ar.Verkaufspreis) AS Vorgangsvolumen FROM Kunden k LEFT JOIN Auftraege au ON k.Kun_Nr = au.Kun_Nr LEFT JOIN Auftragspositionen ap ON au.AuftragsNr = ap.AuftragsNr LEFT JOIN Artikel ar ON ap.Art_Nr = ar.Art_Nr GROUP BY k.Kun_Nr, k.Nachname ORDER BY Vorgangsvolumen DESC, k.Kun_Nr", "NULL_HANDLING"],
  ["lesson-5-task-7", "INNER JOIN in der Kette", "SELECT k.Kun_Nr, k.Nachname, COALESCE(SUM(ap.Menge * ar.Verkaufspreis), 0) AS Vorgangsvolumen FROM Kunden k LEFT JOIN Auftraege au ON k.Kun_Nr = au.Kun_Nr JOIN Auftragspositionen ap ON au.AuftragsNr = ap.AuftragsNr JOIN Artikel ar ON ap.Art_Nr = ar.Art_Nr GROUP BY k.Kun_Nr, k.Nachname ORDER BY Vorgangsvolumen DESC, k.Kun_Nr", "TOO_FEW_ROWS"],
  ["lesson-5-task-8", "nur LEFT JOIN", "SELECT l.Ort, l.Bezeichnung AS Lager, ab.Name AS Abteilung FROM Lager l LEFT JOIN Abteilungen ab ON l.Ort = ab.Ort ORDER BY Ort, Lager, Abteilung", "TOO_FEW_ROWS"],
  ["lesson-5-task-8", "UNION ALL", "SELECT l.Ort, l.Bezeichnung AS Lager, ab.Name AS Abteilung FROM Lager l LEFT JOIN Abteilungen ab ON l.Ort = ab.Ort UNION ALL SELECT ab.Ort, l.Bezeichnung, ab.Name FROM Lager l RIGHT JOIN Abteilungen ab ON l.Ort = ab.Ort ORDER BY Ort, Lager, Abteilung", "DUPLICATES"],
  ["lesson-5-task-8", "Ort im zweiten Teil aus Lager", "SELECT l.Ort, l.Bezeichnung AS Lager, ab.Name AS Abteilung FROM Lager l LEFT JOIN Abteilungen ab ON l.Ort = ab.Ort UNION SELECT l.Ort, l.Bezeichnung, ab.Name FROM Lager l RIGHT JOIN Abteilungen ab ON l.Ort = ab.Ort ORDER BY Ort, Lager, Abteilung", "VALUES"],
  // Lektion 6
  ["lesson-6-task-1", "Ort vergessen", "SELECT Nachname, Vorname, Beruf FROM Angestellte WHERE Ang_Nr IN (SELECT Leiter FROM Abteilungen) ORDER BY Nachname", "TOO_MANY_ROWS"],
  ["lesson-6-task-3", "NULL in der ALL-Liste", "SELECT Ang_Nr, Nachname, Vorname, Eintrittsdatum FROM Angestellte WHERE Eintrittsdatum < ALL (SELECT (SELECT a.Eintrittsdatum FROM Angestellte a WHERE a.Ang_Nr = ab.Leiter) FROM Abteilungen ab) ORDER BY Eintrittsdatum", "HIDDEN_DATA"],
  ["lesson-6-task-3", "ANY statt ALL", "SELECT Ang_Nr, Nachname, Vorname, Eintrittsdatum FROM Angestellte WHERE Eintrittsdatum < ANY (SELECT Eintrittsdatum FROM Angestellte WHERE Ang_Nr IN (SELECT Leiter FROM Abteilungen)) ORDER BY Eintrittsdatum", "TOO_MANY_ROWS"],
  ["lesson-6-task-4", "Beruf nicht geprüft", "SELECT Nachname, Vorname, Beruf, Gehalt FROM Angestellte WHERE Gehalt > (SELECT Gehalt FROM Angestellte WHERE Nachname = 'Kussmann') ORDER BY Gehalt DESC", "TOO_MANY_ROWS"],
  ["lesson-6-task-6", "Angebote mitgezählt", "SELECT Art_Nr, Bezeichnung FROM Artikel WHERE Art_Nr NOT IN (SELECT ap.Art_Nr FROM Auftragspositionen ap JOIN Auftraege au ON ap.AuftragsNr = au.AuftragsNr WHERE au.Kun_Nr = 3) ORDER BY Art_Nr", "TOO_FEW_ROWS"],
  ["lesson-6-task-7", "ohne Abteilung mitgezählt", "SELECT d.Abt_Nr, d.Durchschnittsgehalt, g.Geh_Klasse FROM (SELECT Abt_Nr, ROUND(AVG(Gehalt), 2) AS Durchschnittsgehalt FROM Angestellte GROUP BY Abt_Nr) d JOIN Geh_Klassen g ON d.Durchschnittsgehalt BETWEEN g.Min_Gehalt AND g.Max_Gehalt ORDER BY d.Abt_Nr", "TOO_MANY_ROWS"],
  ["lesson-6-task-9", "MAX statt MIN", "SELECT Ang_Nr, Gehalt FROM Angestellte WHERE Gehalt = (SELECT MAX(Gehalt) FROM Angestellte)", "VALUES"],
  // neue Aufgaben in Lektion 4–6
  ["lesson-4-task-9", "Bearbeiter über Kun_Nr verbunden", "SELECT au.AuftragsNr, k.Nachname AS Kunde, an.Nachname AS Bearbeiter FROM Auftraege au JOIN Kunden k ON au.Kun_Nr = k.Kun_Nr JOIN Angestellte an ON au.Kun_Nr = an.Ang_Nr ORDER BY au.AuftragsNr", "VALUES"],
  ["lesson-4-task-10", "Angebote mitgezählt", "SELECT ar.Artikel_Typ, SUM(ap.Menge * ar.Verkaufspreis) AS Umsatz FROM Auftragspositionen ap JOIN Artikel ar ON ap.Art_Nr = ar.Art_Nr GROUP BY ar.Artikel_Typ ORDER BY Umsatz DESC", "VALUES"],
  ["lesson-4-task-11", "<> statt <: jedes Paar doppelt", "SELECT a.Nachname AS Name_1, b.Nachname AS Name_2, a.Eintrittsdatum FROM Angestellte a JOIN Angestellte b ON a.Eintrittsdatum = b.Eintrittsdatum AND a.Ang_Nr <> b.Ang_Nr ORDER BY a.Eintrittsdatum, Name_1, Name_2", "TOO_MANY_ROWS"],
  ["lesson-5-task-9", "INNER JOIN", "SELECT ab.Name, COUNT(an.Ang_Nr) AS Anzahl_Angestellte FROM Abteilungen ab JOIN Angestellte an ON ab.Abt_Nr = an.Abt_Nr GROUP BY ab.Abt_Nr, ab.Name ORDER BY Anzahl_Angestellte DESC, ab.Name", "HIDDEN_DATA"],
  ["lesson-5-task-9", "COUNT(*) statt COUNT(spalte)", "SELECT ab.Name, COUNT(*) AS Anzahl_Angestellte FROM Abteilungen ab LEFT JOIN Angestellte an ON ab.Abt_Nr = an.Abt_Nr GROUP BY ab.Abt_Nr, ab.Name ORDER BY Anzahl_Angestellte DESC, ab.Name", "HIDDEN_DATA"],
  ["lesson-5-task-10", "Typ in WHERE statt ON", "SELECT k.Kun_Nr, k.Nachname, k.Vorname FROM Kunden k LEFT JOIN Auftraege a ON k.Kun_Nr = a.Kun_Nr WHERE a.Auftrags_Typ = 'Auftrag' AND a.AuftragsNr IS NULL ORDER BY k.Kun_Nr", "TOO_FEW_ROWS"],
  ["lesson-5-task-10", "Angebote als Auftrag gezählt", "SELECT k.Kun_Nr, k.Nachname, k.Vorname FROM Kunden k LEFT JOIN Auftraege a ON k.Kun_Nr = a.Kun_Nr WHERE a.AuftragsNr IS NULL ORDER BY k.Kun_Nr", "TOO_FEW_ROWS"],
  ["lesson-5-task-11", "NULL statt 0", "SELECT ar.Bezeichnung, SUM(lb.Bestand) AS Gesamtbestand FROM Artikel ar LEFT JOIN Lagerbestand lb ON ar.Art_Nr = lb.Art_Nr GROUP BY ar.Art_Nr, ar.Bezeichnung ORDER BY Gesamtbestand DESC, ar.Bezeichnung", "NULL_HANDLING"],
  ["lesson-6-task-10", "Gesamtdurchschnitt statt Typdurchschnitt", "SELECT a.Bezeichnung, a.Artikel_Typ, a.Verkaufspreis FROM Artikel a WHERE a.Verkaufspreis > (SELECT AVG(b.Verkaufspreis) FROM Artikel b) ORDER BY a.Artikel_Typ, a.Verkaufspreis DESC", "TOO_MANY_ROWS"],
  ["lesson-6-task-11", "Zeilen statt Gruppen gefiltert", "SELECT ab.Name, ROUND(AVG(an.Gehalt), 2) AS Durchschnittsgehalt FROM Abteilungen ab JOIN Angestellte an ON ab.Abt_Nr = an.Abt_Nr WHERE an.Gehalt > (SELECT AVG(Gehalt) FROM Angestellte) GROUP BY ab.Abt_Nr, ab.Name ORDER BY Durchschnittsgehalt DESC", "TOO_MANY_ROWS"],
  ["lesson-6-task-12", "Join ohne DISTINCT", "SELECT an.Ang_Nr, an.Nachname FROM Angestellte an JOIN Auftraege au ON an.Ang_Nr = au.Ang_Nr JOIN Kunden k ON au.Kun_Nr = k.Kun_Nr WHERE k.Ort = 'Köln' ORDER BY an.Ang_Nr", "DUPLICATES"],
  // Lektion 7
  ["lesson-7-task-1", "COUNT(*) zählt Positionen", "SELECT k.Kun_Nr, k.Nachname, COUNT(*) AS Anzahl_Auftraege, SUM(ap.Menge * ar.Verkaufspreis) AS Umsatz, ROUND(SUM(ap.Menge * ar.Verkaufspreis) * 100 / (SELECT SUM(ap2.Menge * ar2.Verkaufspreis) FROM Auftraege au2 JOIN Auftragspositionen ap2 ON au2.AuftragsNr = ap2.AuftragsNr JOIN Artikel ar2 ON ap2.Art_Nr = ar2.Art_Nr WHERE au2.Auftrags_Typ = 'Auftrag'), 1) AS Anteil_Prozent FROM Kunden k JOIN Auftraege au ON k.Kun_Nr = au.Kun_Nr JOIN Auftragspositionen ap ON au.AuftragsNr = ap.AuftragsNr JOIN Artikel ar ON ap.Art_Nr = ar.Art_Nr WHERE au.Auftrags_Typ = 'Auftrag' GROUP BY k.Kun_Nr, k.Nachname ORDER BY Umsatz DESC, k.Kun_Nr", "VALUES"],
  ["lesson-7-task-1", "Gesamtumsatz inklusive Angebote", "SELECT k.Kun_Nr, k.Nachname, COUNT(DISTINCT au.AuftragsNr) AS Anzahl_Auftraege, SUM(ap.Menge * ar.Verkaufspreis) AS Umsatz, ROUND(SUM(ap.Menge * ar.Verkaufspreis) * 100 / (SELECT SUM(ap2.Menge * ar2.Verkaufspreis) FROM Auftragspositionen ap2 JOIN Artikel ar2 ON ap2.Art_Nr = ar2.Art_Nr), 1) AS Anteil_Prozent FROM Kunden k JOIN Auftraege au ON k.Kun_Nr = au.Kun_Nr JOIN Auftragspositionen ap ON au.AuftragsNr = ap.AuftragsNr JOIN Artikel ar ON ap.Art_Nr = ar.Art_Nr WHERE au.Auftrags_Typ = 'Auftrag' GROUP BY k.Kun_Nr, k.Nachname ORDER BY Umsatz DESC, k.Kun_Nr", "VALUES"],
  ["lesson-7-task-2", "INNER JOIN zur Leitung", "SELECT ab.Name AS Abteilung, COALESCE(le.Nachname, 'unbesetzt') AS Leitung, COALESCE(s.Mitarbeiter, 0) AS Mitarbeiter, COALESCE(s.Gehaltssumme, 0) AS Gehaltssumme, g.Geh_Klasse FROM Abteilungen ab JOIN Angestellte le ON ab.Leiter = le.Ang_Nr LEFT JOIN (SELECT Abt_Nr, COUNT(*) AS Mitarbeiter, SUM(Gehalt) AS Gehaltssumme, ROUND(AVG(Gehalt), 2) AS Schnitt FROM Angestellte GROUP BY Abt_Nr) s ON s.Abt_Nr = ab.Abt_Nr LEFT JOIN Geh_Klassen g ON s.Schnitt BETWEEN g.Min_Gehalt AND g.Max_Gehalt ORDER BY Gehaltssumme DESC, Abteilung", "HIDDEN_DATA"],
  ["lesson-7-task-3", "auch Teile mit nur einem Lieferanten", "SELECT t.Bezeichnung AS Teil, l.Name AS Guenstigster_Lieferant, p.Bester_Preis, p.Teuerster_Preis, ROUND((p.Teuerster_Preis - p.Bester_Preis) * 100 / p.Teuerster_Preis, 1) AS Ersparnis_Prozent FROM (SELECT TNr, MIN(Einkaufspreis) AS Bester_Preis, MAX(Einkaufspreis) AS Teuerster_Preis FROM Lieferprogramme GROUP BY TNr) p JOIN Teile t ON t.TNr = p.TNr JOIN Lieferprogramme lp ON lp.TNr = p.TNr AND lp.Einkaufspreis = p.Bester_Preis JOIN Lieferanten l ON l.Lief_Nr = lp.Lief_Nr ORDER BY Ersparnis_Prozent DESC, Teil", "TOO_MANY_ROWS"],
  ["lesson-7-task-4", "doppelt gezählt (beide Tabellen direkt verbunden)", "SELECT ar.Art_Nr, ar.Bezeichnung, COALESCE(SUM(ap.Menge), 0) AS Bestellt, COALESCE(SUM(lb.Bestand), 0) AS Auf_Lager, CASE WHEN COALESCE(SUM(lb.Bestand), 0) >= COALESCE(SUM(ap.Menge), 0) THEN 'ausreichend' ELSE 'nachbestellen' END AS Status FROM Artikel ar LEFT JOIN Auftragspositionen ap ON ap.Art_Nr = ar.Art_Nr LEFT JOIN Auftraege au ON au.AuftragsNr = ap.AuftragsNr AND au.Auftrags_Typ = 'Auftrag' LEFT JOIN Lagerbestand lb ON lb.Art_Nr = ar.Art_Nr GROUP BY ar.Art_Nr, ar.Bezeichnung ORDER BY ar.Art_Nr", "VALUES"],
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
    ["lesson-6-task-9", "SELECT Ang_Nr, Gehalt FROM Angestellte WHERE Gehalt <= ALL (SELECT Gehalt FROM Angestellte)"],
    ["lesson-6-task-3", "SELECT Ang_Nr, Nachname, Vorname, Eintrittsdatum FROM Angestellte WHERE Eintrittsdatum < (SELECT MIN(a.Eintrittsdatum) FROM Angestellte a JOIN Abteilungen ab ON a.Ang_Nr = ab.Leiter) ORDER BY Eintrittsdatum"],
    ["lesson-4-task-11", "SELECT a.Nachname AS Name_1, b.Nachname AS Name_2, b.Eintrittsdatum FROM Angestellte b JOIN Angestellte a ON b.Eintrittsdatum = a.Eintrittsdatum WHERE b.Ang_Nr > a.Ang_Nr ORDER BY 3, 1, 2"],
    ["lesson-5-task-10", "SELECT Kun_Nr, Nachname, Vorname FROM Kunden WHERE Kun_Nr NOT IN (SELECT Kun_Nr FROM Auftraege WHERE Auftrags_Typ = 'Auftrag') ORDER BY Kun_Nr"],
    ["lesson-6-task-12", "SELECT DISTINCT an.Ang_Nr, an.Nachname FROM Angestellte an JOIN Auftraege au ON an.Ang_Nr = au.Ang_Nr JOIN Kunden k ON au.Kun_Nr = k.Kun_Nr WHERE k.Ort = 'Köln' ORDER BY an.Ang_Nr"],
    ["lesson-6-task-1", "SELECT an.Nachname, an.Vorname, an.Beruf FROM Angestellte an JOIN Abteilungen ab ON an.Ang_Nr = ab.Leiter WHERE ab.Ort = 'Lindlar' ORDER BY an.Nachname"],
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
