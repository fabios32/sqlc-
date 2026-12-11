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
      order: 1,
      title: "Abteilungsleitungen in Lindlar",
      description:
        "Geben Sie Nachname, Vorname und Beruf aller Abteilungsleiter aus, deren Abteilung in Lindlar liegt. Verwenden Sie eine Unterabfrage mit IN. Sortieren Sie nach Nachname.",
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
      order: 2,
      title: "Das teuerste Teil im Lieferprogramm",
      description:
        "Welches Teil hat den höchsten Einkaufspreis im Lieferprogramm? Geben Sie die Bezeichnung des Teils als Teil, den Namen des Lieferanten als Lieferant und den Einkaufspreis aus. Ermitteln Sie den Höchstpreis mit einer Unterabfrage – tragen Sie keinen Preis fest ein.",
      difficulty: "easy",
      topics: ["Unterabfrage als skalarer Wert", "MAX", "JOIN"],
      expectedColumns: ["Teil", "Lieferant", "Einkaufspreis"],
      solutionSql:
        "SELECT t.Bezeichnung AS Teil, l.Name AS Lieferant, lp.Einkaufspreis\nFROM Lieferprogramme lp\nJOIN Teile t ON lp.TNr = t.TNr\nJOIN Lieferanten l ON lp.Lief_Nr = l.Lief_Nr\nWHERE lp.Einkaufspreis = (SELECT MAX(Einkaufspreis) FROM Lieferprogramme);",
      hints: [
        "Eine Aggregatfunktion wie MAX darf nicht direkt in WHERE stehen. Berechnen Sie den Höchstpreis in einer eigenen kleinen Abfrage.",
        "Der Preis steht in Lieferprogramme, die Bezeichnung in Teile (über TNr), der Lieferantenname in Lieferanten (über Lief_Nr).",
        "Struktur: SELECT t.Bezeichnung AS Teil, l.Name AS Lieferant, lp.Einkaufspreis FROM Lieferprogramme lp JOIN Teile t ON … JOIN Lieferanten l ON … WHERE lp.Einkaufspreis = (SELECT MAX(…) FROM …);",
      ],
    },
    {
      order: 3,
      title: "Länger dabei als alle Abteilungsleiter",
      description:
        "Welche Angestellten arbeiten schon länger in der Firma als sämtliche Abteilungsleiter? Verwenden Sie < ALL. Achtung: Es kann Abteilungen geben, die noch keinen Leiter haben (Leiter ist dann NULL). Geben Sie Ang_Nr, Nachname, Vorname und Eintrittsdatum aus, sortiert nach Eintrittsdatum.",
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
      order: 4,
      title: "Gleicher Beruf wie Frau Kussmann",
      description:
        "Welche Angestellten haben den gleichen Beruf wie Frau Kussmann, verdienen aber mehr als sie? Ermitteln Sie Beruf und Gehalt von Frau Kussmann jeweils mit einer Unterabfrage. Geben Sie Nachname, Vorname, Beruf und Gehalt aus, sortiert nach Gehalt absteigend.",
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
      order: 5,
      title: "Teile ohne Lieferanten (NOT IN)",
      description:
        "Welche Teile haben keinen Lieferanten? Lösen Sie die Aufgabe diesmal mit NOT IN und einer Unterabfrage statt mit einem Outer Join wie in Lektion 5. Geben Sie TNr und Bezeichnung aus, sortiert nach TNr.",
      difficulty: "easy",
      topics: ["NOT IN", "Werteliste", "Vergleich mit LEFT JOIN"],
      expectedColumns: ["TNr", "Bezeichnung"],
      solutionSql: "SELECT TNr, Bezeichnung\nFROM Teile\nWHERE TNr NOT IN (SELECT TNr FROM Lieferprogramme)\nORDER BY TNr;",
      validation: sorted(["TNr", "asc"]),
      hints: [
        "Ein Teil hat einen Lieferanten, wenn seine TNr im Lieferprogramm vorkommt. Gesucht sind die Teile, deren TNr dort nicht vorkommt.",
        "Die Unterabfrage liest die TNr aus Lieferprogramme, die äußere Abfrage liest aus Teile.",
        "Struktur: SELECT TNr, Bezeichnung FROM Teile WHERE TNr NOT IN (SELECT TNr FROM …) ORDER BY TNr;",
      ],
    },
    {
      order: 6,
      title: "Was Tobias Müller noch nie bestellt hat",
      description:
        "Welche Artikel hat der Kunde Tobias Müller noch nie bestellt? Berücksichtigen Sie nur Vorgänge vom Typ „Auftrag“, keine Angebote. Ermitteln Sie auch seine Kundennummer mit einer Unterabfrage. Geben Sie Art_Nr und Bezeichnung aus, sortiert nach Art_Nr.",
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
      order: 7,
      title: "Gehaltsklasse je Abteilung",
      description:
        "Berechnen Sie das Durchschnittsgehalt je Abteilung (auf zwei Nachkommastellen gerundet) in einer Unterabfrage in FROM und ordnen Sie jeder Abteilung die passende Gehaltsklasse aus der Tabelle Geh_Klassen zu. Angestellte ohne Abteilung zählen nicht mit. Geben Sie Abt_Nr, Durchschnittsgehalt und Geh_Klasse aus, sortiert nach Abt_Nr.",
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
      order: 8,
      title: "Frauen pro Abteilung",
      description:
        "Wie viele Frauen arbeiten durchschnittlich pro Abteilung? Zählen Sie zuerst in einer Unterabfrage in FROM die Frauen je Abteilung (Angestellte ohne Abteilung zählen nicht mit). Bilden Sie dann den Durchschnitt dieser Anzahlen, auf zwei Nachkommastellen gerundet, und geben Sie ihn als Frauen_je_Abteilung aus.",
      difficulty: "medium",
      topics: ["Unterabfrage in FROM", "Aggregat über Aggregat", "COUNT", "AVG"],
      expectedColumns: ["Frauen_je_Abteilung"],
      solutionSql:
        "SELECT ROUND(AVG(f.Anzahl), 2) AS Frauen_je_Abteilung\nFROM (\n  SELECT Abt_Nr, COUNT(*) AS Anzahl\n  FROM Angestellte\n  WHERE Geschlecht = 'w' AND Abt_Nr IS NOT NULL\n  GROUP BY Abt_Nr\n) f;",
      hints: [
        "AVG(COUNT(*)) geht nicht – zwei Aggregatfunktionen lassen sich nicht direkt verschachteln. Deshalb zählt die Unterabfrage, und die äußere Abfrage bildet den Durchschnitt.",
        "Innen: Angestellte mit Geschlecht = 'w' und vorhandener Abt_Nr, gruppiert nach Abt_Nr, COUNT(*) AS Anzahl. Außen: AVG über diese Spalte.",
        "Struktur: SELECT ROUND(AVG(f.Anzahl), 2) AS Frauen_je_Abteilung FROM (SELECT Abt_Nr, COUNT(*) AS Anzahl FROM Angestellte WHERE … GROUP BY Abt_Nr) f;",
      ],
    },
    {
      order: 9,
      title: "Das niedrigste Gehalt",
      description:
        "Welcher Angestellte verdient am wenigsten? Ermitteln Sie das niedrigste Gehalt mit einer Unterabfrage und geben Sie Ang_Nr und Gehalt aus.",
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
