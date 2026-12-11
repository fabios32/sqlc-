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
  subtitle: "INNER JOIN über mehrere Tabellen, Self Join",
  tasks: defineTasks("lesson-4", [
    {
      id: "lesson-4-task-1",
      order: 1,
      title: "Vorgänge mit Kundennamen",
      description: "Alle Vorgänge mit Kundennamen. Ausgabe: AuftragsNr, Auftrags_Typ, Nachname, Vorname – sortiert nach AuftragsNr.",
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
      id: "lesson-4-task-9",
      order: 2,
      title: "Bearbeiter und Kunde",
      description: "Zu jedem Vorgang: AuftragsNr, Nachname des Kunden als Kunde und Nachname des bearbeitenden Angestellten als Bearbeiter – sortiert nach AuftragsNr.",
      difficulty: "easy",
      topics: ["JOIN über drei Tabellen", "Spaltenaliase", "gleiche Spaltennamen"],
      expectedColumns: ["AuftragsNr", "Kunde", "Bearbeiter"],
      solutionSql: "SELECT au.AuftragsNr, k.Nachname AS Kunde, an.Nachname AS Bearbeiter\nFROM Auftraege au\nJOIN Kunden k ON au.Kun_Nr = k.Kun_Nr\nJOIN Angestellte an ON au.Ang_Nr = an.Ang_Nr\nORDER BY au.AuftragsNr;",
      validation: sorted(["AuftragsNr", "asc"]),
      hints: [
        "Kundenname und Angestelltenname stehen in zwei verschiedenen Tabellen – beide Spalten heißen Nachname. Unterscheiden Sie sie mit Tabellen- und Spaltenaliasen.",
        "Auftraege enthält Kun_Nr und Ang_Nr. Verbinden Sie Kunden über Kun_Nr und Angestellte über Ang_Nr.",
        "Struktur: SELECT au.AuftragsNr, k.Nachname AS Kunde, an.Nachname AS Bearbeiter FROM Auftraege au JOIN Kunden k ON … JOIN Angestellte an ON … ORDER BY au.AuftragsNr;",
      ],
    },
    {
      id: "lesson-4-task-3",
      order: 3,
      title: "Positionswerte der Aufträge",
      description: "Positionswert (Menge × Verkaufspreis) jeder Position in Aufträgen. Ausgabe: AuftragsNr, Bezeichnung, Menge, Verkaufspreis, Positionswert – sortiert nach AuftragsNr, dann Positionswert (größter zuerst).",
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
      id: "lesson-4-task-4",
      order: 4,
      title: "Auslastung der Lager",
      description: "Je Lager: Bezeichnung, Anzahl_Artikel und Gesamtbestand – sortiert nach Gesamtbestand, größter zuerst.",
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
      id: "lesson-4-task-10",
      order: 5,
      title: "Umsatz je Artikeltyp",
      description: "Umsatz (Menge × Verkaufspreis) je Artikeltyp, nur aus Aufträgen. Ausgabe: Artikel_Typ, Umsatz – sortiert nach Umsatz, größter zuerst.",
      difficulty: "medium",
      topics: ["JOIN über drei Tabellen", "GROUP BY", "SUM"],
      expectedColumns: ["Artikel_Typ", "Umsatz"],
      solutionSql: "SELECT ar.Artikel_Typ, SUM(ap.Menge * ar.Verkaufspreis) AS Umsatz\nFROM Auftraege au\nJOIN Auftragspositionen ap ON au.AuftragsNr = ap.AuftragsNr\nJOIN Artikel ar ON ap.Art_Nr = ar.Art_Nr\nWHERE au.Auftrags_Typ = 'Auftrag'\nGROUP BY ar.Artikel_Typ\nORDER BY Umsatz DESC;",
      validation: sorted(["Umsatz", "desc"]),
      hints: [
        "Erst die Positionen mit Auftrag und Artikel zusammenführen, dann nach Artikeltyp gruppieren und summieren.",
        "Auftragspositionen liefert die Menge, Artikel den Preis und den Typ, Auftraege den Auftrags_Typ.",
        "Struktur: SELECT ar.Artikel_Typ, SUM(ap.Menge * ar.Verkaufspreis) AS Umsatz FROM Auftraege au JOIN Auftragspositionen ap ON … JOIN Artikel ar ON … WHERE au.Auftrags_Typ = 'Auftrag' GROUP BY ar.Artikel_Typ ORDER BY Umsatz DESC;",
      ],
    },
    {
      id: "lesson-4-task-11",
      order: 6,
      title: "Am selben Tag eingestellt",
      description: "Welche Angestellten sind am selben Tag eingetreten? Jedes Paar nur einmal; Name_1 ist die Person mit der kleineren Ang_Nr. Ausgabe: Name_1, Name_2 (Nachnamen), Eintrittsdatum – sortiert nach Eintrittsdatum, dann Name_1, dann Name_2.",
      difficulty: "hard",
      topics: ["Self Join", "Paare ohne Doppelte"],
      expectedColumns: ["Name_1", "Name_2", "Eintrittsdatum"],
      solutionSql: "SELECT a.Nachname AS Name_1, b.Nachname AS Name_2, a.Eintrittsdatum\nFROM Angestellte a\nJOIN Angestellte b ON a.Eintrittsdatum = b.Eintrittsdatum AND a.Ang_Nr < b.Ang_Nr\nORDER BY a.Eintrittsdatum, Name_1, Name_2;",
      validation: sorted(["Eintrittsdatum", "asc"], ["Name_1", "asc"], ["Name_2", "asc"]),
      hints: [
        "Sie vergleichen Angestellte mit Angestellten – die Tabelle kommt zweimal vor, mit zwei verschiedenen Aliasen.",
        "Gleiches Eintrittsdatum in die ON-Bedingung. Mit a.Ang_Nr < b.Ang_Nr wird niemand mit sich selbst gepaart, und jedes Paar erscheint nur einmal.",
        "Struktur: SELECT a.Nachname AS Name_1, b.Nachname AS Name_2, a.Eintrittsdatum FROM Angestellte a JOIN Angestellte b ON a.Eintrittsdatum = b.Eintrittsdatum AND a.Ang_Nr < b.Ang_Nr ORDER BY …;",
      ],
    },
    {
      id: "lesson-4-task-7",
      order: 7,
      title: "Mehr als die Abteilungsleitung",
      description: "Wer verdient mehr als die Leitung der eigenen Abteilung? Ausgabe: Nachname, Gehalt, Leitung_Nachname, Leitung_Gehalt – sortiert nach Gehalt, höchstes zuerst.",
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
      id: "lesson-4-task-8",
      order: 8,
      title: "Kunden mit Mountainbike-Aufträgen",
      description: "Welche Kunden haben in Aufträgen mindestens ein Mountainbike bestellt? Jeder Kunde nur einmal. Ausgabe: Kun_Nr, Nachname, Vorname – sortiert nach Kun_Nr.",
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
