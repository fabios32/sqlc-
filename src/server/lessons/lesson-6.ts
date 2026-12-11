import { defineTasks, sorted } from "./helpers";
import type { LessonDefinition } from "./types";

/**
 * Lektion 6 – Unterabfragen
 * Konzepte (laut Infoblatt „Unterabfragen“): Unterabfrage als skalarer Wert, als Werteliste
 * (IN, NOT IN, ANY, ALL) und als Tabelle in FROM; NULL in Wertelisten; korrelierte Unterabfrage.
 */
export const lesson6: LessonDefinition = {
  id: "lesson-6",
  order: 6,
  title: "Unterabfragen",
  subtitle: "Unterabfragen in WHERE und FROM, IN, NOT IN, ALL, ANY",
  tasks: defineTasks("lesson-6", [
    {
      id: "lesson-6-task-1",
      order: 1,
      title: "Abteilungsleitungen in Lindlar",
      description: "Nachname, Vorname und Beruf aller Abteilungsleiter, deren Abteilung in Lindlar liegt – sortiert nach Nachname.",
      difficulty: "easy",
      topics: ["Unterabfrage in WHERE", "IN", "Werteliste"],
      expectedColumns: ["Nachname", "Vorname", "Beruf"],
      solutionSql:
        "SELECT Nachname, Vorname, Beruf\nFROM Angestellte\nWHERE Ang_Nr IN (\n  SELECT Leiter\n  FROM Abteilungen\n  WHERE Ort = 'Lindlar'\n)\nORDER BY Nachname;",
      validation: sorted(["Nachname", "asc"]),
      hints: [
        "Die Unterabfrage liefert eine Liste von Angestelltennummern – nämlich die der Leiter der Abteilungen in Lindlar.",
        "Die Abteilungstabelle hat die Spalte Leiter (eine Ang_Nr). Die äußere Abfrage liest aus Angestellte und vergleicht Ang_Nr mit dieser Liste.",
        "Struktur: SELECT Nachname, Vorname, Beruf FROM Angestellte WHERE Ang_Nr IN (SELECT Leiter FROM Abteilungen WHERE Ort = …) ORDER BY Nachname;",
      ],
    },
    {
      id: "lesson-6-task-10",
      order: 2,
      title: "Teurer als der eigene Typ",
      description: "Welche Artikel sind teurer als der Durchschnittspreis ihres eigenen Artikeltyps? Ausgabe: Bezeichnung, Artikel_Typ, Verkaufspreis – sortiert nach Artikel_Typ, dann Verkaufspreis (höchster zuerst).",
      difficulty: "hard",
      topics: ["korrelierte Unterabfrage", "AVG"],
      expectedColumns: ["Bezeichnung", "Artikel_Typ", "Verkaufspreis"],
      solutionSql: "SELECT a.Bezeichnung, a.Artikel_Typ, a.Verkaufspreis\nFROM Artikel a\nWHERE a.Verkaufspreis > (\n  SELECT AVG(b.Verkaufspreis)\n  FROM Artikel b\n  WHERE b.Artikel_Typ = a.Artikel_Typ\n)\nORDER BY a.Artikel_Typ, a.Verkaufspreis DESC;",
      validation: sorted(["Artikel_Typ", "asc"], ["Verkaufspreis", "desc"]),
      hints: [
        "Der Vergleichswert ist für jeden Artikel ein anderer: der Durchschnitt seines eigenen Typs.",
        "Die Unterabfrage liest Artikel noch einmal (anderer Alias) und schränkt auf den Typ des äußeren Artikels ein – eine korrelierte Unterabfrage.",
        "Struktur: SELECT … FROM Artikel a WHERE a.Verkaufspreis > (SELECT AVG(b.Verkaufspreis) FROM Artikel b WHERE b.Artikel_Typ = a.Artikel_Typ) ORDER BY …;",
      ],
    },
    {
      id: "lesson-6-task-3",
      order: 3,
      title: "Länger dabei als alle Abteilungsleiter",
      description: "Wer arbeitet schon länger in der Firma als sämtliche Abteilungsleiter? Ausgabe: Ang_Nr, Nachname, Vorname, Eintrittsdatum – sortiert nach Eintrittsdatum.",
      difficulty: "medium",
      topics: ["ALL", "Unterabfrage in Unterabfrage", "NULL in Wertelisten"],
      expectedColumns: ["Ang_Nr", "Nachname", "Vorname", "Eintrittsdatum"],
      solutionSql:
        "SELECT Ang_Nr, Nachname, Vorname, Eintrittsdatum\nFROM Angestellte\nWHERE Eintrittsdatum < ALL (\n  SELECT Eintrittsdatum\n  FROM Angestellte\n  WHERE Ang_Nr IN (SELECT Leiter FROM Abteilungen)\n)\nORDER BY Eintrittsdatum;",
      validation: sorted(["Eintrittsdatum", "asc"]),
      hints: [
        "„Länger angestellt“ heißt: früheres Eintrittsdatum. Das Datum muss kleiner sein als das Eintrittsdatum jedes einzelnen Leiters.",
        "Die Eintrittsdaten der Leiter bekommen Sie aus Angestellte, eingeschränkt mit Ang_Nr IN (SELECT Leiter FROM Abteilungen). Steht in der Liste für ALL auch nur ein NULL, liefert der Vergleich kein Ergebnis.",
        "Struktur: SELECT … FROM Angestellte WHERE Eintrittsdatum < ALL (SELECT Eintrittsdatum FROM Angestellte WHERE Ang_Nr IN (SELECT Leiter FROM Abteilungen)) ORDER BY Eintrittsdatum;",
      ],
    },
    {
      id: "lesson-6-task-4",
      order: 4,
      title: "Gleicher Beruf wie Frau Kussmann",
      description: "Wer hat den gleichen Beruf wie Frau Kussmann, verdient aber mehr? Ausgabe: Nachname, Vorname, Beruf, Gehalt – sortiert nach Gehalt, höchstes zuerst.",
      difficulty: "medium",
      topics: ["skalare Unterabfrage", "zwei Unterabfragen", "Vergleich"],
      expectedColumns: ["Nachname", "Vorname", "Beruf", "Gehalt"],
      solutionSql:
        "SELECT Nachname, Vorname, Beruf, Gehalt\nFROM Angestellte\nWHERE Beruf = (SELECT Beruf FROM Angestellte WHERE Nachname = 'Kussmann')\n  AND Gehalt > (SELECT Gehalt FROM Angestellte WHERE Nachname = 'Kussmann')\nORDER BY Gehalt DESC;",
      validation: sorted(["Gehalt", "desc"]),
      hints: [
        "Sie brauchen zwei Werte von Frau Kussmann: ihren Beruf und ihr Gehalt. Jeder Wert kommt aus einer eigenen kleinen Abfrage.",
        "Beide Unterabfragen lesen aus Angestellte mit WHERE Nachname = 'Kussmann'. Die äußere Abfrage verbindet die beiden Bedingungen mit AND.",
        "Struktur: SELECT … FROM Angestellte WHERE Beruf = (SELECT Beruf FROM …) AND Gehalt > (SELECT Gehalt FROM …) ORDER BY Gehalt DESC;",
      ],
    },
    {
      id: "lesson-6-task-11",
      order: 5,
      title: "Über dem Firmenschnitt",
      description: "Welche Abteilungen haben ein höheres Durchschnittsgehalt als die Firma insgesamt (alle Angestellten)? Ausgabe: Name, Durchschnittsgehalt (2 Nachkommastellen) – sortiert nach Durchschnittsgehalt, höchstes zuerst.",
      difficulty: "medium",
      topics: ["Unterabfrage in HAVING", "GROUP BY", "AVG"],
      expectedColumns: ["Name", "Durchschnittsgehalt"],
      solutionSql: "SELECT ab.Name, ROUND(AVG(an.Gehalt), 2) AS Durchschnittsgehalt\nFROM Abteilungen ab\nJOIN Angestellte an ON ab.Abt_Nr = an.Abt_Nr\nGROUP BY ab.Abt_Nr, ab.Name\nHAVING AVG(an.Gehalt) > (SELECT AVG(Gehalt) FROM Angestellte)\nORDER BY Durchschnittsgehalt DESC;",
      validation: sorted(["Durchschnittsgehalt", "desc"]),
      hints: [
        "Hier wird eine Gruppe (Abteilung) mit einem einzelnen Wert (Firmendurchschnitt) verglichen – das ist eine Bedingung für Gruppen.",
        "Abteilungen und Angestellte verbinden, nach Abteilung gruppieren. Der Firmendurchschnitt kommt aus einer Unterabfrage in HAVING.",
        "Struktur: SELECT ab.Name, ROUND(AVG(an.Gehalt), 2) AS Durchschnittsgehalt FROM Abteilungen ab JOIN Angestellte an ON … GROUP BY ab.Abt_Nr, ab.Name HAVING AVG(an.Gehalt) > (SELECT AVG(Gehalt) FROM Angestellte) ORDER BY …;",
      ],
    },
    {
      id: "lesson-6-task-6",
      order: 6,
      title: "Was Tobias Müller noch nie bestellt hat",
      description: "Welche Artikel hat Tobias Müller noch nie bestellt? Nur Aufträge zählen, keine Angebote. Ausgabe: Art_Nr, Bezeichnung – sortiert nach Art_Nr.",
      difficulty: "hard",
      topics: ["NOT IN", "verschachtelte Unterabfragen", "JOIN in der Unterabfrage"],
      expectedColumns: ["Art_Nr", "Bezeichnung"],
      solutionSql:
        "SELECT Art_Nr, Bezeichnung\nFROM Artikel\nWHERE Art_Nr NOT IN (\n  SELECT ap.Art_Nr\n  FROM Auftragspositionen ap\n  JOIN Auftraege au ON ap.AuftragsNr = au.AuftragsNr\n  WHERE au.Auftrags_Typ = 'Auftrag'\n    AND au.Kun_Nr = (SELECT Kun_Nr FROM Kunden WHERE Vorname = 'Tobias' AND Nachname = 'Müller')\n)\nORDER BY Art_Nr;",
      validation: sorted(["Art_Nr", "asc"]),
      hints: [
        "Bauen Sie von innen nach außen: erst die Kundennummer, dann die Liste der Artikel, die er bestellt hat, und zuletzt alle Artikel, die nicht in dieser Liste stehen.",
        "Die bestellten Artikel stehen in Auftragspositionen; Kunde und Auftrags_Typ stehen in Auftraege (verbunden über AuftragsNr).",
        "Struktur: SELECT Art_Nr, Bezeichnung FROM Artikel WHERE Art_Nr NOT IN (SELECT ap.Art_Nr FROM Auftragspositionen ap JOIN Auftraege au ON … WHERE au.Auftrags_Typ = 'Auftrag' AND au.Kun_Nr = (SELECT Kun_Nr FROM Kunden WHERE …)) ORDER BY Art_Nr;",
      ],
    },
    {
      id: "lesson-6-task-7",
      order: 7,
      title: "Gehaltsklasse je Abteilung",
      description: "Durchschnittsgehalt je Abteilung (2 Nachkommastellen) mit der passenden Gehaltsklasse aus Geh_Klassen. Angestellte ohne Abteilung zählen nicht. Ausgabe: Abt_Nr, Durchschnittsgehalt, Geh_Klasse – sortiert nach Abt_Nr.",
      difficulty: "hard",
      topics: ["Unterabfrage in FROM", "AVG", "GROUP BY", "BETWEEN"],
      expectedColumns: ["Abt_Nr", "Durchschnittsgehalt", "Geh_Klasse"],
      solutionSql:
        "SELECT d.Abt_Nr, d.Durchschnittsgehalt, g.Geh_Klasse\nFROM (\n  SELECT Abt_Nr, ROUND(AVG(Gehalt), 2) AS Durchschnittsgehalt\n  FROM Angestellte\n  WHERE Abt_Nr IS NOT NULL\n  GROUP BY Abt_Nr\n) d\nJOIN Geh_Klassen g ON d.Durchschnittsgehalt BETWEEN g.Min_Gehalt AND g.Max_Gehalt\nORDER BY d.Abt_Nr;",
      validation: sorted(["Abt_Nr", "asc"]),
      hints: [
        "Die Unterabfrage in FROM wirkt wie eine neue Tabelle mit einer Zeile je Abteilung. Sie braucht unbedingt einen Aliasnamen.",
        "Innen: Angestellte, gruppiert nach Abt_Nr, mit ROUND(AVG(Gehalt), 2). Außen verbinden Sie diese Tabelle mit Geh_Klassen: Das Durchschnittsgehalt liegt zwischen Min_Gehalt und Max_Gehalt.",
        "Struktur: SELECT d.Abt_Nr, d.Durchschnittsgehalt, g.Geh_Klasse FROM (SELECT Abt_Nr, ROUND(AVG(Gehalt), 2) AS Durchschnittsgehalt FROM Angestellte WHERE … GROUP BY Abt_Nr) d JOIN Geh_Klassen g ON d.Durchschnittsgehalt BETWEEN … AND … ORDER BY d.Abt_Nr;",
      ],
    },
    {
      id: "lesson-6-task-12",
      order: 8,
      title: "Betreuer der Kölner Kunden",
      description: "Welche Angestellten haben schon mindestens einen Vorgang für einen Kunden aus Köln bearbeitet? Jeder nur einmal. Ausgabe: Ang_Nr, Nachname – sortiert nach Ang_Nr.",
      difficulty: "medium",
      topics: ["verschachtelte Unterabfragen", "IN"],
      expectedColumns: ["Ang_Nr", "Nachname"],
      solutionSql: "SELECT Ang_Nr, Nachname\nFROM Angestellte\nWHERE Ang_Nr IN (\n  SELECT Ang_Nr\n  FROM Auftraege\n  WHERE Kun_Nr IN (SELECT Kun_Nr FROM Kunden WHERE Ort = 'Köln')\n)\nORDER BY Ang_Nr;",
      validation: sorted(["Ang_Nr", "asc"]),
      hints: [
        "Von innen nach außen: Welche Kunden wohnen in Köln? Welche Vorgänge gehören zu ihnen? Wer hat diese Vorgänge bearbeitet?",
        "Kunden (Ort) → Auftraege (Kun_Nr, Ang_Nr) → Angestellte. Mit IN entstehen keine doppelten Zeilen.",
        "Struktur: SELECT Ang_Nr, Nachname FROM Angestellte WHERE Ang_Nr IN (SELECT Ang_Nr FROM Auftraege WHERE Kun_Nr IN (SELECT Kun_Nr FROM Kunden WHERE …)) ORDER BY Ang_Nr;",
      ],
    },
    {
      id: "lesson-6-task-9",
      order: 9,
      title: "Das niedrigste Gehalt",
      description: "Wer verdient am wenigsten? Ausgabe: Ang_Nr, Gehalt.",
      difficulty: "easy",
      topics: ["skalare Unterabfrage", "MIN"],
      expectedColumns: ["Ang_Nr", "Gehalt"],
      solutionSql: "SELECT Ang_Nr, Gehalt\nFROM Angestellte\nWHERE Gehalt = (SELECT MIN(Gehalt) FROM Angestellte);",
      hints: [
        "WHERE Gehalt = MIN(Gehalt) funktioniert nicht, weil Aggregatfunktionen nicht in WHERE stehen dürfen.",
        "Die Unterabfrage liefert genau einen Wert: das kleinste Gehalt aus Angestellte.",
        "Struktur: SELECT Ang_Nr, Gehalt FROM Angestellte WHERE Gehalt = (SELECT MIN(…) FROM …);",
      ],
    },
  ]),
};
