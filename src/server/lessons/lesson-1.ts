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
        "Geben Sie LaNr, Bezeichnung und Ort aller Lager aus.",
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
        "In welchen Orten wohnen Angestellte? Jeder Ort nur einmal, alphabetisch sortiert.",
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
        "Wer verdient mehr als 5.000 € im Monat? Ausgabe: Ang_Nr, Nachname, Vorname, Gehalt – sortiert nach Gehalt, höchstes zuerst.",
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
        "Welche Vorgänge haben noch kein Lieferdatum? Ausgabe: AuftragsNr, Auftrags_Typ, Bestelldatum – sortiert nach AuftragsNr.",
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
        "Welche Teile haben „Mavic“ in der Bezeichnung? Ausgabe: TNr, Bezeichnung – sortiert nach TNr.",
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
        "Wer ist in den Jahren 2010 bis 2015 eingetreten? Ausgabe: Nachname, Vorname, Eintrittsdatum – sortiert nach Eintrittsdatum, dann Nachname.",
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
        "Netto-Jahresgehalt (Gehalt nach Abzügen, aufs Jahr gerechnet) aller Angestellten der Abteilung 6. Ausgabe: Ang_Nr, Nachname, Netto_Jahresgehalt – sortiert nach Netto_Jahresgehalt, höchstes zuerst.",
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
        "Kunden aus Köln oder Gummersbach, deren Nachname nicht mit F beginnt. Ausgabe: Kun_Nr, Nachname, Vorname, Ort – sortiert nach Ort, dann Nachname.",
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
