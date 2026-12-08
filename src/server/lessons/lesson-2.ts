import { defineTasks, sorted } from "./helpers";
import type { LessonDefinition } from "./types";

/**
 * Lektion 2 – Funktionen
 * Konzepte: Zeichenkettenfunktionen (CONCAT, UPPER, SUBSTRING, CHAR_LENGTH/LENGTH),
 * numerische Funktionen (ROUND, TRUNCATE), Datumsfunktionen (YEAR, MONTH, DATE_ADD,
 * DATE_FORMAT), berechnete Spalten mit Aliasen. Keine Gruppierung, keine Joins.
 */
export const lesson2: LessonDefinition = {
  id: "lesson-2",
  order: 2,
  title: "Funktionen",
  subtitle: "Zeichenketten-, Zahlen- und Datumsfunktionen",
  tasks: defineTasks("lesson-2", [
    {
      order: 1,
      title: "Anschriften der Lieferanten",
      description:
        "Erstellen Sie eine Adressliste der Lieferanten. Geben Sie den Namen und eine Spalte Anschrift aus, die Straße und Ort in der Form „Musterweg, Musterstadt“ enthält (Straße, Komma, Leerzeichen, Ort). Sortieren Sie nach Name aufsteigend.",
      difficulty: "easy",
      topics: ["CONCAT", "Alias", "ORDER BY"],
      expectedColumns: ["Name", "Anschrift"],
      solutionSql: "SELECT Name, CONCAT(Strasse, ', ', Ort) AS Anschrift\nFROM Lieferanten\nORDER BY Name;",
      validation: sorted(["Name", "asc"]),
      hints: [
        "Mehrere Texte und Spalten lassen sich mit einer Funktion zu einem Text zusammensetzen.",
        "Tabelle Lieferanten, Funktion CONCAT(…). Komma und Leerzeichen geben Sie als Text ', ' an.",
        "Struktur: SELECT Name, CONCAT(Strasse, ', ', Ort) AS … FROM … ORDER BY Name;",
      ],
    },
    {
      order: 2,
      title: "Zu lange Teilebezeichnungen",
      description:
        "Für neue Etiketten dürfen Bezeichnungen höchstens 20 Zeichen lang sein. Welche Teile haben eine längere Bezeichnung? Geben Sie TNr, Bezeichnung und die Länge der Bezeichnung als Spalte Zeichenanzahl aus. Sortieren Sie nach Zeichenanzahl absteigend und bei gleicher Länge nach TNr aufsteigend.",
      difficulty: "easy",
      topics: ["CHAR_LENGTH / LENGTH", "WHERE mit Funktion", "ORDER BY"],
      expectedColumns: ["TNr", "Bezeichnung", "Zeichenanzahl"],
      solutionSql:
        "SELECT TNr, Bezeichnung, CHAR_LENGTH(Bezeichnung) AS Zeichenanzahl\nFROM Teile\nWHERE CHAR_LENGTH(Bezeichnung) > 20\nORDER BY Zeichenanzahl DESC, TNr;",
      validation: sorted(["Zeichenanzahl", "desc"], ["TNr", "asc"]),
      hints: [
        "Funktionen dürfen auch in der WHERE-Bedingung stehen. „Höchstens 20“ ist erlaubt – gesucht ist also „mehr als 20“.",
        "Tabelle Teile. Die Länge eines Textes liefert LENGTH(…) bzw. – für Zeichen statt Bytes – CHAR_LENGTH(…).",
        "Struktur: SELECT TNr, Bezeichnung, CHAR_LENGTH(Bezeichnung) AS Zeichenanzahl FROM Teile WHERE … > 20 ORDER BY Zeichenanzahl DESC, TNr;",
      ],
    },
    {
      order: 3,
      title: "Kundencodes",
      description:
        "Jeder Kunde erhält einen Kundencode: die ersten drei Buchstaben des Nachnamens in Großbuchstaben, ein Bindestrich und die Kundennummer – z. B. „ABC-12“. Geben Sie Kun_Nr, Nachname und Kundencode aus, sortiert nach Kun_Nr.",
      difficulty: "medium",
      topics: ["SUBSTRING", "UPPER", "CONCAT", "verschachtelte Funktionen"],
      expectedColumns: ["Kun_Nr", "Nachname", "Kundencode"],
      solutionSql:
        "SELECT Kun_Nr, Nachname,\n       CONCAT(UPPER(SUBSTRING(Nachname, 1, 3)), '-', Kun_Nr) AS Kundencode\nFROM Kunden\nORDER BY Kun_Nr;",
      validation: sorted(["Kun_Nr", "asc"]),
      hints: [
        "Bauen Sie den Code von innen nach außen: erst den Textanfang herausschneiden, dann in Großbuchstaben umwandeln, dann zusammensetzen.",
        "Tabelle Kunden. Funktionen: SUBSTRING(text, start, länge) bzw. SUBSTR/LEFT, UPPER(…), CONCAT(…).",
        "Struktur: CONCAT(UPPER(SUBSTRING(Nachname, 1, 3)), '-', Kun_Nr) AS Kundencode",
      ],
    },
    {
      order: 4,
      title: "Bruttopreise",
      description:
        "Die Verkaufspreise in der Tabelle Artikel sind Nettopreise. Geben Sie für alle Artikel Bezeichnung, Verkaufspreis und den Bruttopreis inklusive 19 % Mehrwertsteuer aus. Runden Sie den Bruttopreis auf ganze Euro und nennen Sie die Spalte Bruttopreis. Sortieren Sie absteigend nach Bruttopreis.",
      difficulty: "medium",
      topics: ["ROUND", "berechnete Spalten", "ORDER BY"],
      expectedColumns: ["Bezeichnung", "Verkaufspreis", "Bruttopreis"],
      solutionSql:
        "SELECT Bezeichnung, Verkaufspreis, ROUND(Verkaufspreis * 1.19, 0) AS Bruttopreis\nFROM Artikel\nORDER BY Bruttopreis DESC;",
      validation: sorted(["Bruttopreis", "desc"]),
      hints: [
        "Brutto = Netto × 1,19. In SQL schreiben Sie Dezimalzahlen mit Punkt.",
        "Tabelle Artikel, Funktion ROUND(wert, stellen). Ganze Euro bedeutet 0 Nachkommastellen.",
        "Struktur: SELECT Bezeichnung, Verkaufspreis, ROUND(Verkaufspreis * 1.19, 0) AS Bruttopreis FROM … ORDER BY … DESC;",
      ],
    },
    {
      order: 5,
      title: "Volle Paletten im Verladelager",
      description:
        "Im Verladelager (LaNr 3) passen 30 Fahrräder auf eine Palette. Geben Sie für jeden dort gelagerten Artikel Art_Nr, Bestand und die Anzahl vollständig gefüllter Paletten als Spalte Volle_Paletten aus. Es zählen nur ganze Paletten – nicht runden, sondern die Nachkommastellen abschneiden. Sortieren Sie nach Art_Nr.",
      difficulty: "medium",
      topics: ["TRUNCATE", "Division", "Unterschied ROUND/TRUNCATE"],
      expectedColumns: ["Art_Nr", "Bestand", "Volle_Paletten"],
      solutionSql:
        "SELECT Art_Nr, Bestand, TRUNCATE(Bestand / 30, 0) AS Volle_Paletten\nFROM Lagerbestand\nWHERE LaNr = 3\nORDER BY Art_Nr;",
      validation: sorted(["Art_Nr", "asc"]),
      hints: [
        "Eine Palette mit 29,9 Rädern ist nicht voll. ROUND würde hier aufrunden.",
        "Tabelle Lagerbestand. Die Funktion TRUNCATE(wert, 0) schneidet alle Nachkommastellen ab.",
        "Struktur: SELECT Art_Nr, Bestand, TRUNCATE(Bestand / 30, 0) AS Volle_Paletten FROM … WHERE LaNr = 3 ORDER BY Art_Nr;",
      ],
    },
    {
      order: 6,
      title: "Bestellungen im ersten Quartal 2026",
      description:
        "Geben Sie alle Vorgänge (Aufträge und Angebote) aus, die im ersten Quartal 2026 (Januar bis März) bestellt wurden. Ausgabe: AuftragsNr, Bestelldatum und der Bestellmonat als Zahl in der Spalte Monat. Sortieren Sie nach Bestelldatum aufsteigend.",
      difficulty: "medium",
      topics: ["YEAR", "MONTH", "Datumsfunktionen in WHERE"],
      expectedColumns: ["AuftragsNr", "Bestelldatum", "Monat"],
      solutionSql:
        "SELECT AuftragsNr, Bestelldatum, MONTH(Bestelldatum) AS Monat\nFROM Auftraege\nWHERE YEAR(Bestelldatum) = 2026\n  AND MONTH(Bestelldatum) BETWEEN 1 AND 3\nORDER BY Bestelldatum;",
      validation: sorted(["Bestelldatum", "asc"]),
      hints: [
        "Prüfen Sie Jahr und Monat – ein Februar aus einem anderen Jahr gehört nicht dazu.",
        "Tabelle Auftraege. YEAR(datum) liefert die Jahreszahl, MONTH(datum) die Monatszahl.",
        "Struktur: SELECT …, MONTH(Bestelldatum) AS Monat FROM Auftraege WHERE YEAR(…) = 2026 AND MONTH(…) BETWEEN 1 AND 3 ORDER BY Bestelldatum;",
      ],
    },
    {
      order: 7,
      title: "Zahlungsziel berechnen",
      description:
        "Kunden müssen 30 Tage nach der Lieferung bezahlen. Geben Sie für alle Vorgänge vom Typ „Auftrag“ die AuftragsNr, das Lieferdatum und das Zahlungsziel aus. Das Zahlungsziel soll im Format TT.MM.JJJJ (z. B. 05.03.2026) erscheinen. Sortieren Sie nach AuftragsNr.",
      difficulty: "hard",
      topics: ["DATE_ADD / INTERVAL", "DATE_FORMAT", "verschachtelte Funktionen"],
      expectedColumns: ["AuftragsNr", "Lieferdatum", "Zahlungsziel"],
      solutionSql:
        "SELECT AuftragsNr, Lieferdatum,\n       DATE_FORMAT(DATE_ADD(Lieferdatum, INTERVAL 30 DAY), '%d.%m.%Y') AS Zahlungsziel\nFROM Auftraege\nWHERE Auftrags_Typ = 'Auftrag'\nORDER BY AuftragsNr;",
      validation: sorted(["AuftragsNr", "asc"]),
      hints: [
        "Erst das Datum berechnen, dann formatieren. Alle Vorgänge vom Typ „Auftrag“ gehören in die Liste – auch einer ohne Lieferdatum (dort bleibt das Zahlungsziel leer).",
        "Tabelle Auftraege. DATE_ADD(datum, INTERVAL 30 DAY) und DATE_FORMAT(datum, '%d.%m.%Y').",
        "Struktur: DATE_FORMAT(DATE_ADD(Lieferdatum, INTERVAL 30 DAY), '%d.%m.%Y') AS Zahlungsziel … WHERE Auftrags_Typ = 'Auftrag'",
      ],
    },
    {
      order: 8,
      title: "Gehaltsanpassung für langjährige Angestellte",
      description:
        "Alle Angestellten, die vor dem Jahr 2010 eingetreten sind, erhalten 3,5 % mehr Gehalt. Geben Sie Nachname, Vorname, das Eintrittsjahr (nur die Jahreszahl) als Spalte Eintrittsjahr, das Gehalt und das neue Gehalt als Spalte Neues_Gehalt aus. Runden Sie Neues_Gehalt auf ganze Euro und sortieren Sie absteigend nach Neues_Gehalt.",
      difficulty: "hard",
      topics: ["YEAR", "ROUND", "Prozentrechnung", "ORDER BY"],
      expectedColumns: ["Nachname", "Vorname", "Eintrittsjahr", "Gehalt", "Neues_Gehalt"],
      solutionSql:
        "SELECT Nachname, Vorname, YEAR(Eintrittsdatum) AS Eintrittsjahr, Gehalt,\n       ROUND(Gehalt * 1.035, 0) AS Neues_Gehalt\nFROM Angestellte\nWHERE YEAR(Eintrittsdatum) < 2010\nORDER BY Neues_Gehalt DESC;",
      validation: sorted(["Neues_Gehalt", "desc"]),
      hints: [
        "„Vor 2010“ heißt: das Eintrittsjahr ist kleiner als 2010. 3,5 % mehr entspricht dem Faktor 1,035.",
        "Tabelle Angestellte. YEAR(Eintrittsdatum) und ROUND(wert, 0).",
        "Struktur: SELECT Nachname, Vorname, YEAR(…) AS Eintrittsjahr, Gehalt, ROUND(Gehalt * 1.035, 0) AS Neues_Gehalt FROM … WHERE YEAR(…) < 2010 ORDER BY Neues_Gehalt DESC;",
      ],
    },
  ]),
};
