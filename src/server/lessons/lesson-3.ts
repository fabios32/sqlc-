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
        "Wie viele verschiedene Kunden haben bereits mindestens einen Auftrag oder ein Angebot erhalten? Werten Sie dazu die Tabelle Auftraege aus und nennen Sie die Ergebnisspalte Anzahl_Kunden.",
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
        "Wie viele Artikel gibt es je Artikeltyp? Geben Sie Artikel_Typ und Anzahl_Artikel aus. Sortieren Sie nach Anzahl_Artikel absteigend und bei Gleichstand nach Artikel_Typ aufsteigend.",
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
        "Ermitteln Sie aus den Auftragspositionen für jeden Artikel (Art_Nr) die insgesamt bestellte Menge – Aufträge und Angebote zusammen. Geben Sie Art_Nr und Gesamtmenge aus. Sortieren Sie nach Gesamtmenge absteigend und bei Gleichstand nach Art_Nr aufsteigend.",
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
        "Erstellen Sie für jeden Lieferanten (Lief_Nr) eine Kennzahlenübersicht seines Lieferprogramms: die Anzahl der Teile (Anzahl_Teile), den niedrigsten Einkaufspreis (Min_Preis) und den höchsten Einkaufspreis (Max_Preis). Sortieren Sie nach Lief_Nr.",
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
        "Welche Teile (TNr) werden von mehr als einem Lieferanten angeboten? Geben Sie TNr, die Anzahl der Lieferanten als Anzahl_Lieferanten und den durchschnittlichen Einkaufspreis auf zwei Nachkommastellen gerundet als Durchschnittspreis aus. Sortieren Sie nach TNr.",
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
        "Ermitteln Sie für jede Abteilung (Abt_Nr) die Summe der Monatsgehälter als Gehaltssumme. Berücksichtigen Sie nur Angestellte, die einer Abteilung zugeordnet sind, und zeigen Sie nur Abteilungen mit einer Gehaltssumme von mehr als 15.000 €. Sortieren Sie absteigend nach Gehaltssumme.",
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
        "Werten Sie nur Vorgänge vom Typ „Auftrag“ aus. Ermitteln Sie je bearbeitendem Angestellten (Ang_Nr) die Anzahl der Aufträge (Anzahl_Auftraege), das früheste Bestelldatum (Erste_Bestellung) und die durchschnittliche Lieferdauer in Tagen zwischen Bestell- und Lieferdatum, gerundet auf eine Nachkommastelle (Durchschnitt_Lieferdauer). Sortieren Sie nach Anzahl_Auftraege absteigend und bei Gleichstand nach Ang_Nr aufsteigend.",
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
