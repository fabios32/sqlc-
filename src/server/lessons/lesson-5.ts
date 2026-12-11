import { defineTasks, sorted } from "./helpers";
import type { LessonDefinition } from "./types";

/**
 * Lektion 5 – Outer Joins
 * Konzepte (laut Infoblatt „Outer Joins“): LEFT JOIN, RIGHT JOIN, Zeilen ohne Partner
 * finden (IS NULL), Bedingung in ON statt WHERE, COUNT(spalte) vs. COUNT(*),
 * COALESCE für NULL-Werte, FULL OUTER JOIN in MySQL über UNION.
 */
export const lesson5: LessonDefinition = {
  id: "lesson-5",
  order: 5,
  title: "Outer Joins",
  subtitle: "LEFT/RIGHT JOIN, IS NULL, COALESCE, UNION",
  tasks: defineTasks("lesson-5", [
    {
      id: "lesson-5-task-1",
      order: 1,
      title: "Kunden in Gummersbach und Dortmund",
      description: "Alle Kunden aus Gummersbach und Dortmund mit ihren Vorgängen – auch Kunden ohne Vorgang. Ausgabe: Ort, Nachname, AuftragsNr, Bestelldatum – sortiert nach Ort, Nachname, AuftragsNr.",
      difficulty: "easy",
      topics: ["LEFT JOIN", "NULL bei fehlendem Partner"],
      expectedColumns: ["Ort", "Nachname", "AuftragsNr", "Bestelldatum"],
      solutionSql:
        "SELECT k.Ort, k.Nachname, a.AuftragsNr, a.Bestelldatum\nFROM Kunden k\nLEFT JOIN Auftraege a ON k.Kun_Nr = a.Kun_Nr\nWHERE k.Ort IN ('Gummersbach', 'Dortmund')\nORDER BY k.Ort, k.Nachname, a.AuftragsNr;",
      validation: sorted(["Ort", "asc"], ["Nachname", "asc"], ["AuftragsNr", "asc"]),
      hints: [
        "Ein INNER JOIN würde Kunden ohne Vorgang weglassen. Die Kundentabelle muss vollständig erhalten bleiben.",
        "Tabellen Kunden (links) und Auftraege, LEFT JOIN über Kun_Nr. Der Filter auf den Ort betrifft die Kundentabelle.",
        "Struktur: SELECT k.Ort, k.Nachname, a.AuftragsNr, a.Bestelldatum FROM Kunden k LEFT JOIN Auftraege a ON … WHERE k.Ort IN (…) ORDER BY …;",
      ],
    },
    {
      id: "lesson-5-task-9",
      order: 2,
      title: "Abteilungsgrößen",
      description: "Wie viele Angestellte hat jede Abteilung? Auch Abteilungen ohne Angestellte erscheinen, mit 0. Ausgabe: Name, Anzahl_Angestellte – sortiert nach Anzahl_Angestellte (meiste zuerst), dann Name.",
      difficulty: "easy",
      topics: ["LEFT JOIN", "COUNT(spalte)", "GROUP BY"],
      expectedColumns: ["Name", "Anzahl_Angestellte"],
      solutionSql: "SELECT ab.Name, COUNT(an.Ang_Nr) AS Anzahl_Angestellte\nFROM Abteilungen ab\nLEFT JOIN Angestellte an ON ab.Abt_Nr = an.Abt_Nr\nGROUP BY ab.Abt_Nr, ab.Name\nORDER BY Anzahl_Angestellte DESC, ab.Name;",
      validation: sorted(["Anzahl_Angestellte", "desc"], ["Name", "asc"]),
      hints: [
        "Alle Abteilungen müssen erhalten bleiben – auch die, zu denen kein Angestellter passt.",
        "Abteilungen steht links im LEFT JOIN. Zählen Sie eine Spalte der Angestellten, nicht die Zeilen.",
        "Struktur: SELECT ab.Name, COUNT(an.Ang_Nr) AS Anzahl_Angestellte FROM Abteilungen ab LEFT JOIN Angestellte an ON … GROUP BY ab.Abt_Nr, ab.Name ORDER BY …;",
      ],
    },
    {
      id: "lesson-5-task-3",
      order: 3,
      title: "Artikel ohne Lagerplatz",
      description: "Welche Artikel liegen in keinem Lager? Ausgabe: Art_Nr, Bezeichnung, Artikel_Typ – sortiert nach Art_Nr.",
      difficulty: "easy",
      topics: ["LEFT JOIN", "IS NULL", "Zeilen ohne Partner"],
      expectedColumns: ["Art_Nr", "Bezeichnung", "Artikel_Typ"],
      solutionSql:
        "SELECT ar.Art_Nr, ar.Bezeichnung, ar.Artikel_Typ\nFROM Artikel ar\nLEFT JOIN Lagerbestand lb ON ar.Art_Nr = lb.Art_Nr\nWHERE lb.Art_Nr IS NULL\nORDER BY ar.Art_Nr;",
      validation: sorted(["Art_Nr", "asc"]),
      hints: [
        "Fehlt zu einem Artikel jede Zeile im Lagerbestand, sind nach einem LEFT JOIN alle Spalten des Lagerbestands NULL.",
        "Tabellen Artikel (links) und Lagerbestand, verbunden über Art_Nr. Prüfen Sie eine Spalte des Lagerbestands auf IS NULL.",
        "Struktur: SELECT ar.Art_Nr, … FROM Artikel ar LEFT JOIN Lagerbestand lb ON … WHERE lb.… IS NULL ORDER BY ar.Art_Nr;",
      ],
    },
    {
      id: "lesson-5-task-4",
      order: 4,
      title: "Kölner Kunden und ihre Angebote",
      description: "Alle Kölner Kunden mit ihren Angeboten (Aufträge nicht). Kunden ohne Angebot erscheinen trotzdem. Ausgabe: Nachname, Vorname, AuftragsNr, Bestelldatum – sortiert nach Nachname.",
      difficulty: "medium",
      topics: ["LEFT JOIN", "Bedingung in ON oder WHERE"],
      expectedColumns: ["Nachname", "Vorname", "AuftragsNr", "Bestelldatum"],
      solutionSql:
        "SELECT k.Nachname, k.Vorname, a.AuftragsNr, a.Bestelldatum\nFROM Kunden k\nLEFT JOIN Auftraege a\n       ON k.Kun_Nr = a.Kun_Nr AND a.Auftrags_Typ = 'Angebot'\nWHERE k.Ort = 'Köln'\nORDER BY k.Nachname;",
      validation: sorted(["Nachname", "asc"]),
      hints: [
        "Eine WHERE-Bedingung auf die Spalten der Vorgänge entfernt die NULL-Zeilen wieder – der LEFT JOIN wirkt dann wie ein INNER JOIN.",
        "Tabellen Kunden (links) und Auftraege. Die Bedingung auf den Auftrags_Typ gehört in die ON-Klausel, der Ort in die WHERE-Klausel.",
        "Struktur: … FROM Kunden k LEFT JOIN Auftraege a ON k.Kun_Nr = a.Kun_Nr AND a.Auftrags_Typ = 'Angebot' WHERE k.Ort = 'Köln' ORDER BY k.Nachname;",
      ],
    },
    {
      id: "lesson-5-task-10",
      order: 5,
      title: "Noch nie beauftragt",
      description: "Welche Kunden haben noch nie einen Auftrag erteilt? Angebote zählen nicht als Auftrag. Ausgabe: Kun_Nr, Nachname, Vorname – sortiert nach Kun_Nr.",
      difficulty: "medium",
      topics: ["LEFT JOIN", "Bedingung in ON", "IS NULL"],
      expectedColumns: ["Kun_Nr", "Nachname", "Vorname"],
      solutionSql: "SELECT k.Kun_Nr, k.Nachname, k.Vorname\nFROM Kunden k\nLEFT JOIN Auftraege a ON k.Kun_Nr = a.Kun_Nr AND a.Auftrags_Typ = 'Auftrag'\nWHERE a.AuftragsNr IS NULL\nORDER BY k.Kun_Nr;",
      validation: sorted(["Kun_Nr", "asc"]),
      hints: [
        "Gesucht sind Kunden ohne passenden Partner – aber „passend“ heißt hier: ein Vorgang vom Typ Auftrag. Kunden, die nur Angebote haben, gehören dazu.",
        "Die Bedingung auf den Auftrags_Typ gehört in die ON-Klausel. In WHERE prüfen Sie danach, ob kein Partner gefunden wurde.",
        "Struktur: SELECT k.Kun_Nr, k.Nachname, k.Vorname FROM Kunden k LEFT JOIN Auftraege a ON k.Kun_Nr = a.Kun_Nr AND a.Auftrags_Typ = 'Auftrag' WHERE a.AuftragsNr IS NULL ORDER BY k.Kun_Nr;",
      ],
    },
    {
      id: "lesson-5-task-11",
      order: 6,
      title: "Gesamtbestand je Artikel",
      description: "Gesamter Lagerbestand je Artikel über alle Lager; Artikel ohne Bestand mit 0. Ausgabe: Bezeichnung, Gesamtbestand – sortiert nach Gesamtbestand (größter zuerst), dann Bezeichnung.",
      difficulty: "medium",
      topics: ["LEFT JOIN", "SUM", "COALESCE"],
      expectedColumns: ["Bezeichnung", "Gesamtbestand"],
      solutionSql: "SELECT ar.Bezeichnung, COALESCE(SUM(lb.Bestand), 0) AS Gesamtbestand\nFROM Artikel ar\nLEFT JOIN Lagerbestand lb ON ar.Art_Nr = lb.Art_Nr\nGROUP BY ar.Art_Nr, ar.Bezeichnung\nORDER BY Gesamtbestand DESC, ar.Bezeichnung;",
      validation: sorted(["Gesamtbestand", "desc"], ["Bezeichnung", "asc"]),
      hints: [
        "SUM über lauter NULL-Werte ergibt NULL, nicht 0. Diesen Wert müssen Sie ersetzen.",
        "Artikel links, Lagerbestand rechts im LEFT JOIN; gruppieren nach Artikel. COALESCE(wert, 0) ersetzt NULL durch 0.",
        "Struktur: SELECT ar.Bezeichnung, COALESCE(SUM(lb.Bestand), 0) AS Gesamtbestand FROM Artikel ar LEFT JOIN Lagerbestand lb ON … GROUP BY ar.Art_Nr, ar.Bezeichnung ORDER BY …;",
      ],
    },
    {
      id: "lesson-5-task-7",
      order: 7,
      title: "Vorgangsvolumen je Kunde",
      description: "Gesamtwert aller Vorgänge je Kunde (Menge × Verkaufspreis); Kunden ohne Vorgang mit 0. Ausgabe: Kun_Nr, Nachname, Vorgangsvolumen – sortiert nach Vorgangsvolumen (größtes zuerst), dann Kun_Nr.",
      difficulty: "hard",
      topics: ["mehrere LEFT JOINs", "COALESCE", "SUM", "GROUP BY"],
      expectedColumns: ["Kun_Nr", "Nachname", "Vorgangsvolumen"],
      solutionSql:
        "SELECT k.Kun_Nr, k.Nachname,\n       COALESCE(SUM(ap.Menge * ar.Verkaufspreis), 0) AS Vorgangsvolumen\nFROM Kunden k\nLEFT JOIN Auftraege au ON k.Kun_Nr = au.Kun_Nr\nLEFT JOIN Auftragspositionen ap ON au.AuftragsNr = ap.AuftragsNr\nLEFT JOIN Artikel ar ON ap.Art_Nr = ar.Art_Nr\nGROUP BY k.Kun_Nr, k.Nachname\nORDER BY Vorgangsvolumen DESC, k.Kun_Nr;",
      validation: sorted(["Vorgangsvolumen", "desc"], ["Kun_Nr", "asc"]),
      hints: [
        "Der Weg führt von Kunden über Vorgänge und Positionen bis zum Artikel. Ein einziger INNER JOIN in dieser Kette lässt die Kunden ohne Vorgang wieder verschwinden.",
        "Kunden → Auftraege (Kun_Nr) → Auftragspositionen (AuftragsNr) → Artikel (Art_Nr), jeweils mit LEFT JOIN. SUM über nur NULL-Werte ergibt NULL – COALESCE macht daraus 0.",
        "Struktur: SELECT k.Kun_Nr, k.Nachname, COALESCE(SUM(ap.Menge * ar.Verkaufspreis), 0) AS Vorgangsvolumen FROM Kunden k LEFT JOIN … LEFT JOIN … LEFT JOIN … GROUP BY k.Kun_Nr, k.Nachname ORDER BY …;",
      ],
    },
    {
      id: "lesson-5-task-8",
      order: 8,
      title: "Standortabgleich von Lagern und Abteilungen",
      description: "Lager und Abteilungen am selben Ort gegenüberstellen – alle Lager und alle Abteilungen, auch ohne Partner am Ort. Ausgabe: Ort (nie leer), Lager, Abteilung – sortiert nach Ort, Lager, Abteilung.",
      difficulty: "hard",
      topics: ["FULL OUTER JOIN", "UNION", "LEFT JOIN", "RIGHT JOIN"],
      expectedColumns: ["Ort", "Lager", "Abteilung"],
      solutionSql:
        "SELECT l.Ort, l.Bezeichnung AS Lager, ab.Name AS Abteilung\nFROM Lager l\nLEFT JOIN Abteilungen ab ON l.Ort = ab.Ort\nUNION\nSELECT ab.Ort, l.Bezeichnung, ab.Name\nFROM Lager l\nRIGHT JOIN Abteilungen ab ON l.Ort = ab.Ort\nORDER BY Ort, Lager, Abteilung;",
      validation: sorted(["Ort", "asc"], ["Lager", "asc"], ["Abteilung", "asc"]),
      hints: [
        "Ein LEFT JOIN behält nur alle Lager, ein RIGHT JOIN nur alle Abteilungen. Beide Ergebnisse zusammen ergeben den FULL OUTER JOIN.",
        "Tabellen Lager und Abteilungen, verbunden über Ort. Verbinden Sie zwei SELECT-Abfragen mit UNION (entfernt doppelte Zeilen). Im zweiten Teil muss der Ort aus Abteilungen kommen.",
        "Struktur: SELECT l.Ort, l.Bezeichnung AS Lager, ab.Name AS Abteilung FROM Lager l LEFT JOIN Abteilungen ab ON … UNION SELECT ab.Ort, l.Bezeichnung, ab.Name FROM Lager l RIGHT JOIN Abteilungen ab ON … ORDER BY Ort, Lager, Abteilung;",
      ],
    },
  ]),
};
