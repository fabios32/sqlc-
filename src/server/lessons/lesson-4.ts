import { defineTasks, sorted } from "./helpers";
import type { LessonDefinition } from "./types";

/**
 * Lektion 4 – Joins
 * Konzepte: INNER JOIN über zwei bis vier Tabellen, LEFT JOIN (auch zum Finden
 * fehlender Partner), Self Join, Join in Kombination mit Gruppierung.
 */
export const lesson4: LessonDefinition = {
  id: "lesson-4",
  order: 4,
  title: "Joins",
  subtitle: "INNER JOIN, LEFT JOIN, Self Join",
  tasks: defineTasks("lesson-4", [
    {
      order: 1,
      title: "Vorgänge mit Kundennamen",
      description:
        "Geben Sie für jeden Vorgang (Auftrag oder Angebot) die AuftragsNr und den Auftrags_Typ sowie Nachname und Vorname des Kunden aus. Sortieren Sie nach AuftragsNr.",
      difficulty: "easy",
      topics: ["INNER JOIN", "ON"],
      expectedColumns: ["AuftragsNr", "Auftrags_Typ", "Nachname", "Vorname"],
      solutionSql:
        "SELECT a.AuftragsNr, a.Auftrags_Typ, k.Nachname, k.Vorname\nFROM Auftraege a\nJOIN Kunden k ON a.Kun_Nr = k.Kun_Nr\nORDER BY a.AuftragsNr;",
      validation: sorted(["AuftragsNr", "asc"]),
      hints: [
        "Die Kundennamen stehen nicht in der Tabelle der Vorgänge – dort steht nur die Kundennummer.",
        "Tabellen Auftraege und Kunden, verbunden über Kun_Nr.",
        "Struktur: SELECT … FROM Auftraege a JOIN Kunden k ON a.Kun_Nr = k.Kun_Nr ORDER BY a.AuftragsNr;",
      ],
    },
    {
      order: 2,
      title: "Belegschaft am Standort Lindlar",
      description:
        "Welche Angestellten arbeiten in einer Abteilung mit Sitz in Lindlar? Geben Sie Nachname, Vorname, Beruf und den Abteilungsnamen als Spalte Abteilung aus. Sortieren Sie nach Abteilung und innerhalb einer Abteilung nach Nachname (jeweils aufsteigend).",
      difficulty: "easy",
      topics: ["INNER JOIN", "Spalten mit Tabellenpräfix", "Alias"],
      expectedColumns: ["Nachname", "Vorname", "Beruf", "Abteilung"],
      solutionSql:
        "SELECT an.Nachname, an.Vorname, an.Beruf, ab.Name AS Abteilung\nFROM Angestellte an\nJOIN Abteilungen ab ON an.Abt_Nr = ab.Abt_Nr\nWHERE ab.Ort = 'Lindlar'\nORDER BY Abteilung, an.Nachname;",
      validation: sorted(["Abteilung", "asc"], ["Nachname", "asc"]),
      hints: [
        "Gemeint ist der Sitz der Abteilung, nicht der Wohnort der Angestellten. Beide Tabellen haben eine Spalte Ort.",
        "Tabellen Angestellte und Abteilungen, verbunden über Abt_Nr. Verwenden Sie Tabellenpräfixe oder Aliase.",
        "Struktur: SELECT an.Nachname, …, ab.Name AS Abteilung FROM Angestellte an JOIN Abteilungen ab ON … WHERE ab.Ort = 'Lindlar' ORDER BY …;",
      ],
    },
    {
      order: 3,
      title: "Positionswerte der Aufträge",
      description:
        "Berechnen Sie für jede Position der Vorgänge vom Typ „Auftrag“ den Positionswert (Menge × Verkaufspreis). Geben Sie AuftragsNr, die Bezeichnung des Artikels, Menge, Verkaufspreis und Positionswert aus. Sortieren Sie nach AuftragsNr aufsteigend und innerhalb eines Auftrags nach Positionswert absteigend.",
      difficulty: "medium",
      topics: ["JOIN über drei Tabellen", "berechnete Spalten"],
      expectedColumns: ["AuftragsNr", "Bezeichnung", "Menge", "Verkaufspreis", "Positionswert"],
      solutionSql:
        "SELECT au.AuftragsNr, ar.Bezeichnung, ap.Menge, ar.Verkaufspreis,\n       ap.Menge * ar.Verkaufspreis AS Positionswert\nFROM Auftraege au\nJOIN Auftragspositionen ap ON au.AuftragsNr = ap.AuftragsNr\nJOIN Artikel ar ON ap.Art_Nr = ar.Art_Nr\nWHERE au.Auftrags_Typ = 'Auftrag'\nORDER BY au.AuftragsNr, Positionswert DESC;",
      validation: sorted(["AuftragsNr", "asc"], ["Positionswert", "desc"]),
      hints: [
        "Der Typ steht beim Vorgang, die Menge bei der Position und der Preis beim Artikel – Sie brauchen alle drei Tabellen.",
        "Tabellen Auftraege, Auftragspositionen (über AuftragsNr) und Artikel (über Art_Nr).",
        "Struktur: FROM Auftraege au JOIN Auftragspositionen ap ON … JOIN Artikel ar ON … WHERE au.Auftrags_Typ = 'Auftrag' ORDER BY …, Positionswert DESC;",
      ],
    },
    {
      order: 4,
      title: "Auslastung der Lager",
      description:
        "Ermitteln Sie für jedes Lager die Bezeichnung, die Anzahl der dort gelagerten Artikel (Anzahl_Artikel) und den gesamten Bestand (Gesamtbestand). Sortieren Sie absteigend nach Gesamtbestand.",
      difficulty: "medium",
      topics: ["INNER JOIN", "GROUP BY", "COUNT", "SUM"],
      expectedColumns: ["Bezeichnung", "Anzahl_Artikel", "Gesamtbestand"],
      solutionSql:
        "SELECT l.Bezeichnung, COUNT(*) AS Anzahl_Artikel, SUM(lb.Bestand) AS Gesamtbestand\nFROM Lager l\nJOIN Lagerbestand lb ON l.LaNr = lb.LaNr\nGROUP BY l.LaNr, l.Bezeichnung\nORDER BY Gesamtbestand DESC;",
      validation: sorted(["Gesamtbestand", "desc"]),
      hints: [
        "Verbinden Sie erst die Tabellen und gruppieren Sie dann je Lager.",
        "Tabellen Lager und Lagerbestand, verbunden über LaNr. COUNT(*) und SUM(Bestand).",
        "Struktur: SELECT l.Bezeichnung, COUNT(*) AS …, SUM(lb.Bestand) AS … FROM Lager l JOIN Lagerbestand lb ON … GROUP BY l.LaNr, l.Bezeichnung ORDER BY … DESC;",
      ],
    },
    {
      order: 5,
      title: "Lieferanten und ihr Sortiment",
      description:
        "Wie viele Teile hat jeder Lieferant im Lieferprogramm? Auch Lieferanten ohne Lieferprogramm sollen mit 0 erscheinen. Geben Sie Name und Anzahl_Teile aus. Sortieren Sie nach Anzahl_Teile absteigend und bei Gleichstand nach Name aufsteigend.",
      difficulty: "medium",
      topics: ["LEFT JOIN", "COUNT(spalte) vs. COUNT(*)", "GROUP BY"],
      expectedColumns: ["Name", "Anzahl_Teile"],
      solutionSql:
        "SELECT l.Name, COUNT(lp.TNr) AS Anzahl_Teile\nFROM Lieferanten l\nLEFT JOIN Lieferprogramme lp ON l.Lief_Nr = lp.Lief_Nr\nGROUP BY l.Lief_Nr, l.Name\nORDER BY Anzahl_Teile DESC, l.Name;",
      validation: sorted(["Anzahl_Teile", "desc"], ["Name", "asc"]),
      hints: [
        "Ein INNER JOIN lässt Lieferanten ohne passende Zeilen weg. Und COUNT(*) zählt auch eine Zeile, die nur aus NULL-Werten besteht.",
        "Tabellen Lieferanten und Lieferprogramme, LEFT JOIN über Lief_Nr. Zählen Sie eine Spalte aus Lieferprogramme.",
        "Struktur: SELECT l.Name, COUNT(lp.TNr) AS Anzahl_Teile FROM Lieferanten l LEFT JOIN Lieferprogramme lp ON … GROUP BY l.Lief_Nr, l.Name ORDER BY …;",
      ],
    },
    {
      order: 6,
      title: "Teile ohne Lieferanten",
      description:
        "Welche Teile werden von keinem Lieferanten angeboten? Geben Sie TNr und Bezeichnung aus, sortiert nach TNr.",
      difficulty: "medium",
      topics: ["LEFT JOIN", "IS NULL"],
      expectedColumns: ["TNr", "Bezeichnung"],
      solutionSql:
        "SELECT t.TNr, t.Bezeichnung\nFROM Teile t\nLEFT JOIN Lieferprogramme lp ON t.TNr = lp.TNr\nWHERE lp.TNr IS NULL\nORDER BY t.TNr;",
      validation: sorted(["TNr", "asc"]),
      hints: [
        "Bei einem LEFT JOIN erhalten Teile ohne passenden Eintrag im Lieferprogramm NULL in allen Spalten des Lieferprogramms.",
        "Tabellen Teile und Lieferprogramme, LEFT JOIN über TNr, dann Filter mit IS NULL.",
        "Struktur: SELECT t.TNr, t.Bezeichnung FROM Teile t LEFT JOIN Lieferprogramme lp ON … WHERE lp.TNr IS NULL ORDER BY t.TNr;",
      ],
    },
    {
      order: 7,
      title: "Mehr als die Abteilungsleitung",
      description:
        "Welche Angestellten verdienen mehr als die Leitung ihrer eigenen Abteilung? Geben Sie Nachname und Gehalt der Angestellten sowie Nachname und Gehalt der Abteilungsleitung aus. Nennen Sie die Spalten Nachname, Gehalt, Leitung_Nachname und Leitung_Gehalt. Sortieren Sie absteigend nach Gehalt.",
      difficulty: "hard",
      topics: ["Self Join", "JOIN über drei Tabellen", "Tabellenaliase"],
      expectedColumns: ["Nachname", "Gehalt", "Leitung_Nachname", "Leitung_Gehalt"],
      solutionSql:
        "SELECT an.Nachname, an.Gehalt,\n       le.Nachname AS Leitung_Nachname, le.Gehalt AS Leitung_Gehalt\nFROM Angestellte an\nJOIN Abteilungen ab ON an.Abt_Nr = ab.Abt_Nr\nJOIN Angestellte le ON ab.Leiter = le.Ang_Nr\nWHERE an.Gehalt > le.Gehalt\nORDER BY an.Gehalt DESC;",
      validation: sorted(["Gehalt", "desc"]),
      hints: [
        "Die Tabelle Angestellte wird zweimal gebraucht: einmal für die Angestellten, einmal für die Leitung. Dafür sind unterschiedliche Aliase nötig.",
        "Angestellte → Abteilungen (über Abt_Nr) → Angestellte als Leitung (Abteilungen.Leiter = Ang_Nr).",
        "Struktur: FROM Angestellte an JOIN Abteilungen ab ON … JOIN Angestellte le ON ab.Leiter = le.Ang_Nr WHERE an.Gehalt > le.Gehalt ORDER BY an.Gehalt DESC;",
      ],
    },
    {
      order: 8,
      title: "Kunden mit Mountainbike-Aufträgen",
      description:
        "Welche Kunden haben in Vorgängen vom Typ „Auftrag“ mindestens ein Mountainbike bestellt? Jeder Kunde soll nur einmal erscheinen. Geben Sie Kun_Nr, Nachname und Vorname aus, sortiert nach Kun_Nr.",
      difficulty: "hard",
      topics: ["JOIN über vier Tabellen", "DISTINCT"],
      expectedColumns: ["Kun_Nr", "Nachname", "Vorname"],
      solutionSql:
        "SELECT DISTINCT k.Kun_Nr, k.Nachname, k.Vorname\nFROM Kunden k\nJOIN Auftraege au ON k.Kun_Nr = au.Kun_Nr\nJOIN Auftragspositionen ap ON au.AuftragsNr = ap.AuftragsNr\nJOIN Artikel ar ON ap.Art_Nr = ar.Art_Nr\nWHERE au.Auftrags_Typ = 'Auftrag'\n  AND ar.Artikel_Typ = 'Mountainbike'\nORDER BY k.Kun_Nr;",
      validation: sorted(["Kun_Nr", "asc"]),
      hints: [
        "Der Weg führt vom Kunden über den Vorgang und die Position bis zum Artikel. Ein Kunde mit mehreren passenden Positionen darf nur einmal erscheinen.",
        "Tabellen Kunden, Auftraege, Auftragspositionen und Artikel. Duplikate entfernen Sie mit DISTINCT.",
        "Struktur: SELECT DISTINCT k.Kun_Nr, … FROM Kunden k JOIN Auftraege au ON … JOIN Auftragspositionen ap ON … JOIN Artikel ar ON … WHERE … AND ar.Artikel_Typ = 'Mountainbike' ORDER BY k.Kun_Nr;",
      ],
    },
  ]),
};
