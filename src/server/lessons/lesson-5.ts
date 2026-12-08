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
      order: 1,
      title: "Kunden in Gummersbach und Dortmund",
      description:
        "Geben Sie alle Kunden aus Gummersbach und Dortmund mit ihren Vorgängen aus – auch Kunden, die noch keinen Vorgang haben. Gesucht sind Ort, Nachname, AuftragsNr und Bestelldatum. Sortieren Sie nach Ort, dann nach Nachname, dann nach AuftragsNr (jeweils aufsteigend).",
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
      order: 2,
      title: "Vertrieb und seine Vorgänge",
      description:
        "Listen Sie alle Angestellten der Abteilung Vertrieb (Abt_Nr 3) mit den von ihnen bearbeiteten Vorgängen auf – auch Angestellte, die keinen Vorgang bearbeitet haben. Lösen Sie die Aufgabe mit einem RIGHT JOIN und nennen Sie dabei die Tabelle Auftraege zuerst. Gesucht sind Nachname, Vorname und AuftragsNr. Sortieren Sie nach Nachname und dann nach AuftragsNr (jeweils aufsteigend).",
      difficulty: "easy",
      topics: ["RIGHT JOIN", "Reihenfolge der Tabellen"],
      expectedColumns: ["Nachname", "Vorname", "AuftragsNr"],
      solutionSql:
        "SELECT an.Nachname, an.Vorname, au.AuftragsNr\nFROM Auftraege au\nRIGHT JOIN Angestellte an ON au.Ang_Nr = an.Ang_Nr\nWHERE an.Abt_Nr = 3\nORDER BY an.Nachname, au.AuftragsNr;",
      validation: sorted(["Nachname", "asc"], ["AuftragsNr", "asc"]),
      hints: [
        "Bei einem RIGHT JOIN bleiben alle Zeilen der rechts genannten Tabelle erhalten. Welche Tabelle muss hier vollständig erhalten bleiben?",
        "Auftraege steht links, Angestellte rechts; verbunden über Ang_Nr. Die Abteilung steht in Angestellte.Abt_Nr.",
        "Struktur: SELECT an.Nachname, an.Vorname, au.AuftragsNr FROM Auftraege au RIGHT JOIN Angestellte an ON … WHERE an.Abt_Nr = 3 ORDER BY …;",
      ],
    },
    {
      order: 3,
      title: "Artikel ohne Lagerplatz",
      description:
        "Welche Artikel liegen in keinem Lager? Geben Sie Art_Nr, Bezeichnung und Artikel_Typ aus, sortiert nach Art_Nr. Verwenden Sie einen Outer Join.",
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
      order: 4,
      title: "Kölner Kunden und ihre Angebote",
      description:
        "Zeigen Sie alle Kunden aus Köln zusammen mit ihren Vorgängen vom Typ „Angebot“. Kunden ohne Angebot sollen trotzdem erscheinen; AuftragsNr und Bestelldatum sind dann NULL. Vorgänge vom Typ „Auftrag“ dürfen nicht erscheinen. Geben Sie Nachname, Vorname, AuftragsNr und Bestelldatum aus, sortiert nach Nachname.",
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
      order: 5,
      title: "Belegschaft in Gladbeck",
      description:
        "Geben Sie alle Angestellten mit Wohnort Gladbeck mit dem Namen ihrer Abteilung aus. Angestellte ohne Abteilung sollen in der Spalte Abteilung den Text „ohne Abteilung“ zeigen. Gesucht sind Nachname, Vorname und Abteilung, sortiert nach Nachname.",
      difficulty: "medium",
      topics: ["LEFT JOIN", "COALESCE", "Alias"],
      expectedColumns: ["Nachname", "Vorname", "Abteilung"],
      solutionSql:
        "SELECT an.Nachname, an.Vorname, COALESCE(ab.Name, 'ohne Abteilung') AS Abteilung\nFROM Angestellte an\nLEFT JOIN Abteilungen ab ON an.Abt_Nr = ab.Abt_Nr\nWHERE an.Ort = 'Gladbeck'\nORDER BY an.Nachname;",
      validation: sorted(["Nachname", "asc"]),
      hints: [
        "Gemeint ist der Wohnort der Angestellten. Ohne Abteilung liefert der LEFT JOIN für den Abteilungsnamen NULL – diesen Wert sollen Sie ersetzen.",
        "Tabellen Angestellte (links) und Abteilungen über Abt_Nr. COALESCE(wert, ersatz) liefert den ersten Wert, der nicht NULL ist.",
        "Struktur: SELECT an.Nachname, an.Vorname, COALESCE(ab.Name, 'ohne Abteilung') AS Abteilung FROM Angestellte an LEFT JOIN Abteilungen ab ON … WHERE an.Ort = 'Gladbeck' ORDER BY an.Nachname;",
      ],
    },
    {
      order: 6,
      title: "Lagerverteilung je Artikel",
      description:
        "In wie vielen Lagern liegt jeder Artikel? Auch Artikel, die in keinem Lager liegen, sollen mit 0 erscheinen. Geben Sie Bezeichnung und Anzahl_Lager aus. Sortieren Sie nach Anzahl_Lager absteigend und bei Gleichstand nach Bezeichnung aufsteigend.",
      difficulty: "medium",
      topics: ["LEFT JOIN", "COUNT(spalte) vs. COUNT(*)", "GROUP BY"],
      expectedColumns: ["Bezeichnung", "Anzahl_Lager"],
      solutionSql:
        "SELECT ar.Bezeichnung, COUNT(lb.LaNr) AS Anzahl_Lager\nFROM Artikel ar\nLEFT JOIN Lagerbestand lb ON ar.Art_Nr = lb.Art_Nr\nGROUP BY ar.Art_Nr, ar.Bezeichnung\nORDER BY Anzahl_Lager DESC, ar.Bezeichnung;",
      validation: sorted(["Anzahl_Lager", "desc"], ["Bezeichnung", "asc"]),
      hints: [
        "COUNT(*) zählt Zeilen – auch die eine Zeile, die der LEFT JOIN für einen Artikel ohne Lager mit NULL-Werten erzeugt.",
        "Tabellen Artikel (links) und Lagerbestand über Art_Nr. Zählen Sie eine Spalte des Lagerbestands, z. B. COUNT(lb.LaNr).",
        "Struktur: SELECT ar.Bezeichnung, COUNT(lb.LaNr) AS Anzahl_Lager FROM Artikel ar LEFT JOIN Lagerbestand lb ON … GROUP BY ar.Art_Nr, ar.Bezeichnung ORDER BY …;",
      ],
    },
    {
      order: 7,
      title: "Vorgangsvolumen je Kunde",
      description:
        "Berechnen Sie für jeden Kunden den Gesamtwert aller seiner Vorgänge (Aufträge und Angebote) als Summe aus Menge × Verkaufspreis. Kunden ohne Vorgang sollen mit 0 erscheinen, nicht mit NULL. Geben Sie Kun_Nr, Nachname und Vorgangsvolumen aus. Sortieren Sie nach Vorgangsvolumen absteigend und bei Gleichstand nach Kun_Nr aufsteigend.",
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
      order: 8,
      title: "Standortabgleich von Lagern und Abteilungen",
      description:
        "Stellen Sie Lager und Abteilungen gegenüber, die am selben Ort liegen. Es sollen alle Lager und alle Abteilungen erscheinen – auch solche, für die es am Ort keinen Partner gibt (FULL OUTER JOIN, in MySQL nachgebaut mit UNION). Geben Sie den Ort sowie die Bezeichnung des Lagers als Lager und den Namen der Abteilung als Abteilung aus. Die Spalte Ort darf nie NULL sein. Sortieren Sie nach Ort, dann nach Lager, dann nach Abteilung (jeweils aufsteigend).",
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
