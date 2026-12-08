import { defineTasks, sorted } from "./helpers";
import type { LessonDefinition } from "./types";

/**
 * Lektion 1 – SQL-Grundlagen
 * Konzepte: SELECT, Spaltenauswahl, WHERE, DISTINCT, berechnete Spalten, Aliase,
 * ORDER BY, IN, BETWEEN, LIKE, IS NULL, einfache Arithmetik.
 * Keine Funktionen, keine Gruppierung, keine Joins.
 */
export const lesson1: LessonDefinition = {
  id: "lesson-1",
  order: 1,
  title: "SQL-Grundlagen",
  subtitle: "SELECT, WHERE, ORDER BY, DISTINCT, IN, BETWEEN, LIKE, IS NULL",
  tasks: defineTasks("lesson-1", [
    {
      order: 1,
      title: "Lagerstandorte",
      description:
        "Die Logistik braucht eine Übersicht aller Lager. Geben Sie für jedes Lager die Lagernummer (LaNr), die Bezeichnung und den Ort aus.",
      difficulty: "easy",
      topics: ["SELECT", "Spaltenauswahl"],
      expectedColumns: ["LaNr", "Bezeichnung", "Ort"],
      solutionSql: "SELECT LaNr, Bezeichnung, Ort\nFROM Lager;",
      hints: [
        "Sie brauchen keine Bedingung – es sollen alle Lager erscheinen, aber nur bestimmte Spalten.",
        "Alle Angaben stehen in der Tabelle Lager.",
        "Struktur: SELECT spalte1, spalte2, spalte3 FROM tabelle;",
      ],
    },
    {
      order: 2,
      title: "Wohnorte der Belegschaft",
      description:
        "In welchen Orten wohnen Angestellte? Jeder Ort soll nur einmal erscheinen. Sortieren Sie die Orte alphabetisch aufsteigend.",
      difficulty: "easy",
      topics: ["DISTINCT", "ORDER BY"],
      expectedColumns: ["Ort"],
      solutionSql: "SELECT DISTINCT Ort\nFROM Angestellte\nORDER BY Ort;",
      validation: sorted(["Ort", "asc"]),
      hints: [
        "Mehrere Angestellte wohnen im selben Ort – doppelte Werte müssen entfernt werden.",
        "Tabelle Angestellte, Spalte Ort. Das Schlüsselwort zum Entfernen von Duplikaten steht direkt hinter SELECT.",
        "Struktur: SELECT DISTINCT spalte FROM tabelle ORDER BY spalte;",
      ],
    },
    {
      order: 3,
      title: "Gutverdiener",
      description:
        "Welche Angestellten verdienen monatlich mehr als 5.000 €? Geben Sie Ang_Nr, Nachname, Vorname und Gehalt aus – absteigend nach Gehalt sortiert.",
      difficulty: "easy",
      topics: ["WHERE", "Vergleichsoperatoren", "ORDER BY DESC"],
      expectedColumns: ["Ang_Nr", "Nachname", "Vorname", "Gehalt"],
      solutionSql:
        "SELECT Ang_Nr, Nachname, Vorname, Gehalt\nFROM Angestellte\nWHERE Gehalt > 5000\nORDER BY Gehalt DESC;",
      validation: sorted(["Gehalt", "desc"]),
      hints: [
        "„Mehr als“ bedeutet: genau 5.000 € gehört nicht dazu.",
        "Tabelle Angestellte; Filter mit WHERE und dem Operator >; absteigend sortieren mit DESC.",
        "Struktur: SELECT … FROM Angestellte WHERE Gehalt > … ORDER BY Gehalt DESC;",
      ],
    },
    {
      order: 4,
      title: "Noch kein Lieferdatum",
      description:
        "Für welche Vorgänge (Aufträge und Angebote) ist noch kein Lieferdatum eingetragen? Geben Sie AuftragsNr, Auftrags_Typ und Bestelldatum aus, aufsteigend sortiert nach AuftragsNr.",
      difficulty: "easy",
      topics: ["IS NULL", "WHERE", "ORDER BY"],
      expectedColumns: ["AuftragsNr", "Auftrags_Typ", "Bestelldatum"],
      solutionSql:
        "SELECT AuftragsNr, Auftrags_Typ, Bestelldatum\nFROM Auftraege\nWHERE Lieferdatum IS NULL\nORDER BY AuftragsNr;",
      validation: sorted(["AuftragsNr", "asc"]),
      hints: [
        "Ein fehlender Wert ist NULL – und NULL lässt sich nicht mit = vergleichen. Filtern Sie nach dem fehlenden Lieferdatum, nicht nach dem Auftragstyp.",
        "Tabelle Auftraege, Spalte Lieferdatum, Operator IS NULL.",
        "Struktur: SELECT … FROM Auftraege WHERE Lieferdatum IS NULL ORDER BY AuftragsNr;",
      ],
    },
    {
      order: 5,
      title: "Mavic-Teile",
      description:
        "Der Einkauf sucht alle Teile, in deren Bezeichnung „Mavic“ vorkommt – egal an welcher Stelle. Geben Sie TNr und Bezeichnung aus, aufsteigend nach TNr sortiert.",
      difficulty: "medium",
      topics: ["LIKE", "Platzhalter %", "ORDER BY"],
      expectedColumns: ["TNr", "Bezeichnung"],
      solutionSql: "SELECT TNr, Bezeichnung\nFROM Teile\nWHERE Bezeichnung LIKE '%Mavic%'\nORDER BY TNr;",
      validation: sorted(["TNr", "asc"]),
      hints: [
        "Sie suchen ein Muster innerhalb eines Textes, nicht einen exakt gleichen Wert.",
        "Tabelle Teile, Operator LIKE. Das Zeichen % steht für beliebig viele beliebige Zeichen.",
        "Struktur: … WHERE Bezeichnung LIKE '%…%' ORDER BY TNr;",
      ],
    },
    {
      order: 6,
      title: "Einstellungen 2010 bis 2015",
      description:
        "Welche Angestellten sind im Zeitraum vom 01.01.2010 bis einschließlich 31.12.2015 eingetreten? Geben Sie Nachname, Vorname und Eintrittsdatum aus. Sortieren Sie nach Eintrittsdatum aufsteigend und bei gleichem Datum nach Nachname aufsteigend.",
      difficulty: "medium",
      topics: ["BETWEEN", "Datumswerte", "ORDER BY mehrere Spalten"],
      expectedColumns: ["Nachname", "Vorname", "Eintrittsdatum"],
      solutionSql:
        "SELECT Nachname, Vorname, Eintrittsdatum\nFROM Angestellte\nWHERE Eintrittsdatum BETWEEN '2010-01-01' AND '2015-12-31'\nORDER BY Eintrittsdatum, Nachname;",
      validation: sorted(["Eintrittsdatum", "asc"], ["Nachname", "asc"]),
      hints: [
        "BETWEEN schließt beide Grenzen ein. Datumswerte schreiben Sie in MySQL als Text im Format 'JJJJ-MM-TT'.",
        "Tabelle Angestellte, Spalte Eintrittsdatum, Operator BETWEEN … AND …",
        "Struktur: … WHERE Eintrittsdatum BETWEEN '…' AND '…' ORDER BY Eintrittsdatum, Nachname;",
      ],
    },
    {
      order: 7,
      title: "Netto-Jahresgehalt in der Datenverarbeitung",
      description:
        "Berechnen Sie für alle Angestellten der Abteilung 6 das Netto-Jahresgehalt: (Monatsgehalt minus Abzüge) mal 12. Geben Sie Ang_Nr, Nachname und die berechnete Spalte Netto_Jahresgehalt aus. Sortieren Sie absteigend nach Netto_Jahresgehalt.",
      difficulty: "medium",
      topics: ["berechnete Spalten", "Alias", "Operatorreihenfolge", "ORDER BY"],
      expectedColumns: ["Ang_Nr", "Nachname", "Netto_Jahresgehalt"],
      solutionSql:
        "SELECT Ang_Nr, Nachname, (Gehalt - Abzuege) * 12 AS Netto_Jahresgehalt\nFROM Angestellte\nWHERE Abt_Nr = 6\nORDER BY Netto_Jahresgehalt DESC;",
      validation: sorted(["Netto_Jahresgehalt", "desc"]),
      hints: [
        "Punkt- vor Strichrechnung gilt auch in SQL. Ohne Klammern würden nur die Abzüge mit 12 multipliziert.",
        "Tabelle Angestellte, Spalten Gehalt und Abzuege. Den Spaltennamen vergeben Sie mit AS.",
        "Struktur: SELECT Ang_Nr, Nachname, (… - …) * 12 AS Netto_Jahresgehalt FROM … WHERE Abt_Nr = 6 ORDER BY … DESC;",
      ],
    },
    {
      order: 8,
      title: "Kundenauswahl für ein Mailing",
      description:
        "Für ein Mailing werden alle Kunden aus Köln oder Gummersbach benötigt, deren Nachname nicht mit „F“ beginnt. Geben Sie Kun_Nr, Nachname, Vorname und Ort aus. Sortieren Sie nach Ort aufsteigend und innerhalb eines Ortes nach Nachname aufsteigend.",
      difficulty: "hard",
      topics: ["IN", "NOT LIKE", "AND/OR", "ORDER BY mehrere Spalten"],
      expectedColumns: ["Kun_Nr", "Nachname", "Vorname", "Ort"],
      solutionSql:
        "SELECT Kun_Nr, Nachname, Vorname, Ort\nFROM Kunden\nWHERE Ort IN ('Köln', 'Gummersbach')\n  AND Nachname NOT LIKE 'F%'\nORDER BY Ort, Nachname;",
      validation: sorted(["Ort", "asc"], ["Nachname", "asc"]),
      hints: [
        "Achtung: AND bindet stärker als OR. Beide Orte müssen gemeinsam mit der Nachnamen-Bedingung kombiniert werden.",
        "Tabelle Kunden. Für die Orte eignet sich IN (…), für den Nachnamen NOT LIKE mit Platzhalter %.",
        "Struktur: … WHERE Ort IN ('…', '…') AND Nachname NOT LIKE '…%' ORDER BY Ort, Nachname;",
      ],
    },
  ]),
};
