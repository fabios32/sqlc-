import { defineTasks, sorted } from "./helpers";
import type { LessonDefinition } from "./types";

/**
 * Lektion 3 – Gruppierung und Aggregation
 * Konzepte: COUNT, COUNT(DISTINCT), SUM, AVG, MIN, MAX, GROUP BY, HAVING,
 * WHERE vor der Gruppierung, gerundete Aggregatwerte. Keine Joins.
 */
export const lesson3: LessonDefinition = {
  id: "lesson-3",
  order: 3,
  title: "Gruppierung und Aggregation",
  subtitle: "COUNT, SUM, AVG, MIN, MAX, GROUP BY, HAVING",
  tasks: defineTasks("lesson-3", [
    {
      order: 1,
      title: "Kunden in Köln",
      description: "Wie viele Kunden wohnen in Köln? Nennen Sie die Ergebnisspalte Anzahl_Kunden.",
      difficulty: "easy",
      topics: ["COUNT", "WHERE"],
      expectedColumns: ["Anzahl_Kunden"],
      solutionSql: "SELECT COUNT(*) AS Anzahl_Kunden\nFROM Kunden\nWHERE Ort = 'Köln';",
      hints: [
        "Gesucht ist eine einzige Zahl – keine Liste von Kunden.",
        "Tabelle Kunden, Aggregatfunktion COUNT(*), Filter mit WHERE.",
        "Struktur: SELECT COUNT(*) AS Anzahl_Kunden FROM Kunden WHERE Ort = '…';",
      ],
    },
    {
      order: 2,
      title: "Kunden mit Vorgängen",
      description:
        "Wie viele verschiedene Kunden hatten schon mindestens einen Vorgang? Spaltenname: Anzahl_Kunden.",
      difficulty: "easy",
      topics: ["COUNT DISTINCT"],
      expectedColumns: ["Anzahl_Kunden"],
      solutionSql: "SELECT COUNT(DISTINCT Kun_Nr) AS Anzahl_Kunden\nFROM Auftraege;",
      hints: [
        "Manche Kunden haben mehrere Vorgänge. Jeder Kunde darf nur einmal gezählt werden.",
        "Tabelle Auftraege, Spalte Kun_Nr. COUNT lässt sich mit DISTINCT kombinieren.",
        "Struktur: SELECT COUNT(DISTINCT Kun_Nr) AS Anzahl_Kunden FROM Auftraege;",
      ],
    },
    {
      order: 3,
      title: "Sortiment nach Artikeltyp",
      description:
        "Anzahl der Artikel je Artikeltyp. Ausgabe: Artikel_Typ, Anzahl_Artikel – sortiert nach Anzahl_Artikel (meiste zuerst), dann Artikel_Typ.",
      difficulty: "medium",
      topics: ["GROUP BY", "COUNT", "ORDER BY"],
      expectedColumns: ["Artikel_Typ", "Anzahl_Artikel"],
      solutionSql:
        "SELECT Artikel_Typ, COUNT(*) AS Anzahl_Artikel\nFROM Artikel\nGROUP BY Artikel_Typ\nORDER BY Anzahl_Artikel DESC, Artikel_Typ;",
      validation: sorted(["Anzahl_Artikel", "desc"], ["Artikel_Typ", "asc"]),
      hints: [
        "Für jeden Artikeltyp soll eine eigene Zeile mit einer Zählung entstehen.",
        "Tabelle Artikel, GROUP BY Artikel_Typ, COUNT(*).",
        "Struktur: SELECT Artikel_Typ, COUNT(*) AS … FROM Artikel GROUP BY Artikel_Typ ORDER BY … DESC, Artikel_Typ;",
      ],
    },
    {
      order: 4,
      title: "Bestellmengen je Artikel",
      description:
        "Insgesamt bestellte Menge je Artikel über alle Vorgänge. Ausgabe: Art_Nr, Gesamtmenge – sortiert nach Gesamtmenge (größte zuerst), dann Art_Nr.",
      difficulty: "medium",
      topics: ["GROUP BY", "SUM", "ORDER BY"],
      expectedColumns: ["Art_Nr", "Gesamtmenge"],
      solutionSql:
        "SELECT Art_Nr, SUM(Menge) AS Gesamtmenge\nFROM Auftragspositionen\nGROUP BY Art_Nr\nORDER BY Gesamtmenge DESC, Art_Nr;",
      validation: sorted(["Gesamtmenge", "desc"], ["Art_Nr", "asc"]),
      hints: [
        "Gezählt werden nicht die Positionen, sondern die Mengen werden addiert.",
        "Tabelle Auftragspositionen, GROUP BY Art_Nr, SUM(Menge).",
        "Struktur: SELECT Art_Nr, SUM(Menge) AS Gesamtmenge FROM … GROUP BY Art_Nr ORDER BY Gesamtmenge DESC, Art_Nr;",
      ],
    },
    {
      order: 5,
      title: "Kennzahlen der Lieferprogramme",
      description:
        "Kennzahlen je Lieferant: Lief_Nr, Anzahl_Teile, Min_Preis und Max_Preis (Einkaufspreise) – sortiert nach Lief_Nr.",
      difficulty: "medium",
      topics: ["GROUP BY", "COUNT", "MIN", "MAX"],
      expectedColumns: ["Lief_Nr", "Anzahl_Teile", "Min_Preis", "Max_Preis"],
      solutionSql:
        "SELECT Lief_Nr, COUNT(*) AS Anzahl_Teile,\n       MIN(Einkaufspreis) AS Min_Preis,\n       MAX(Einkaufspreis) AS Max_Preis\nFROM Lieferprogramme\nGROUP BY Lief_Nr\nORDER BY Lief_Nr;",
      validation: sorted(["Lief_Nr", "asc"]),
      hints: [
        "Pro Lieferant entsteht genau eine Zeile mit drei Kennzahlen.",
        "Tabelle Lieferprogramme, GROUP BY Lief_Nr, Funktionen COUNT, MIN und MAX.",
        "Struktur: SELECT Lief_Nr, COUNT(*) AS …, MIN(…) AS …, MAX(…) AS … FROM … GROUP BY Lief_Nr ORDER BY Lief_Nr;",
      ],
    },
    {
      order: 6,
      title: "Mehrfach lieferbare Teile",
      description:
        "Welche Teile bieten mehrere Lieferanten an? Ausgabe: TNr, Anzahl_Lieferanten, Durchschnittspreis (2 Nachkommastellen) – sortiert nach TNr.",
      difficulty: "medium",
      topics: ["HAVING", "AVG", "ROUND", "GROUP BY"],
      expectedColumns: ["TNr", "Anzahl_Lieferanten", "Durchschnittspreis"],
      solutionSql:
        "SELECT TNr, COUNT(*) AS Anzahl_Lieferanten,\n       ROUND(AVG(Einkaufspreis), 2) AS Durchschnittspreis\nFROM Lieferprogramme\nGROUP BY TNr\nHAVING COUNT(*) > 1\nORDER BY TNr;",
      validation: sorted(["TNr", "asc"]),
      hints: [
        "Die Bedingung bezieht sich auf das Ergebnis einer Zählung – sie kann erst nach dem Gruppieren geprüft werden.",
        "Tabelle Lieferprogramme, GROUP BY TNr, HAVING, AVG und ROUND(…, 2).",
        "Struktur: SELECT TNr, COUNT(*) AS …, ROUND(AVG(…), 2) AS … FROM … GROUP BY TNr HAVING COUNT(*) > 1 ORDER BY TNr;",
      ],
    },
    {
      order: 7,
      title: "Gehaltssummen der Abteilungen",
      description:
        "Gehaltssumme je Abteilung, nur Abteilungen über 15.000 €. Angestellte ohne Abteilung zählen nicht. Ausgabe: Abt_Nr, Gehaltssumme – sortiert nach Gehaltssumme, größte zuerst.",
      difficulty: "hard",
      topics: ["WHERE vor GROUP BY", "HAVING", "SUM", "IS NOT NULL"],
      expectedColumns: ["Abt_Nr", "Gehaltssumme"],
      solutionSql:
        "SELECT Abt_Nr, SUM(Gehalt) AS Gehaltssumme\nFROM Angestellte\nWHERE Abt_Nr IS NOT NULL\nGROUP BY Abt_Nr\nHAVING SUM(Gehalt) > 15000\nORDER BY Gehaltssumme DESC;",
      validation: sorted(["Gehaltssumme", "desc"]),
      hints: [
        "Angestellte ohne Abteilung bilden beim Gruppieren eine eigene NULL-Gruppe. Filtern Sie sie vor dem Gruppieren heraus.",
        "Tabelle Angestellte. WHERE … IS NOT NULL, GROUP BY Abt_Nr, HAVING SUM(Gehalt) > 15000.",
        "Struktur: SELECT Abt_Nr, SUM(Gehalt) AS Gehaltssumme FROM … WHERE … GROUP BY … HAVING … ORDER BY Gehaltssumme DESC;",
      ],
    },
    {
      order: 8,
      title: "Bilanz der Sachbearbeitung",
      description:
        "Nur Aufträge: je bearbeitendem Angestellten Ang_Nr, Anzahl_Auftraege, Erste_Bestellung und Durchschnitt_Lieferdauer (Tage von Bestellung bis Lieferung, 1 Nachkommastelle). Sortiert nach Anzahl_Auftraege (meiste zuerst), dann Ang_Nr.",
      difficulty: "hard",
      topics: ["GROUP BY", "COUNT", "MIN", "AVG", "DATEDIFF", "ROUND"],
      expectedColumns: ["Ang_Nr", "Anzahl_Auftraege", "Erste_Bestellung", "Durchschnitt_Lieferdauer"],
      solutionSql:
        "SELECT Ang_Nr,\n       COUNT(*) AS Anzahl_Auftraege,\n       MIN(Bestelldatum) AS Erste_Bestellung,\n       ROUND(AVG(DATEDIFF(Lieferdatum, Bestelldatum)), 1) AS Durchschnitt_Lieferdauer\nFROM Auftraege\nWHERE Auftrags_Typ = 'Auftrag'\nGROUP BY Ang_Nr\nORDER BY Anzahl_Auftraege DESC, Ang_Nr;",
      validation: sorted(["Anzahl_Auftraege", "desc"], ["Ang_Nr", "asc"]),
      hints: [
        "Kombinieren Sie eine Datumsfunktion aus Lektion 2 mit einer Aggregatfunktion. Ein noch nicht gelieferter Auftrag zählt mit, geht aber nicht in den Durchschnitt ein (AVG ignoriert NULL).",
        "Tabelle Auftraege. COUNT(*), MIN(Bestelldatum), AVG(DATEDIFF(Lieferdatum, Bestelldatum)), ROUND(…, 1).",
        "Struktur: SELECT Ang_Nr, COUNT(*) AS …, MIN(…) AS …, ROUND(AVG(DATEDIFF(…, …)), 1) AS … FROM … WHERE Auftrags_Typ = 'Auftrag' GROUP BY Ang_Nr ORDER BY … DESC, Ang_Nr;",
      ],
    },
  ]),
};
