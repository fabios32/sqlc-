import { defineTasks, sorted } from "./helpers";
import type { LessonDefinition } from "./types";

/**
 * Lektion 7 – Komplexe Abfragen
 * Eigene Abschlussaufgaben, die alles kombinieren: mehrere Joins, Outer Joins, Gruppierung,
 * Unterabfragen in SELECT und FROM, COALESCE und CASE. Jede Aufgabe enthält eine typische Falle
 * (doppelt gezählte Zeilen, fehlende Partner, NULL), die erst mit den Prüfdaten auffällt.
 */
export const lesson7: LessonDefinition = {
  id: "lesson-7",
  order: 7,
  title: "Komplexe Abfragen",
  subtitle: "Lange Abfragen, die alles aus Lektion 1–6 kombinieren",
  tasks: defineTasks("lesson-7", [
    {
      order: 1,
      title: "Kundenranking",
      description:
        "Ranking aller Kunden mit mindestens einem Auftrag (Angebote zählen nicht): Kun_Nr, Nachname, Anzahl_Auftraege, Umsatz (Menge × Verkaufspreis) und Anteil_Prozent – der Anteil des Kunden am Gesamtumsatz aller Aufträge in Prozent, auf eine Nachkommastelle gerundet. Sortiert nach Umsatz (größter zuerst), dann Kun_Nr.",
      difficulty: "hard",
      topics: ["JOIN über vier Tabellen", "COUNT(DISTINCT)", "Unterabfrage in SELECT", "Prozentrechnung"],
      expectedColumns: ["Kun_Nr", "Nachname", "Anzahl_Auftraege", "Umsatz", "Anteil_Prozent"],
      solutionSql:
        "SELECT k.Kun_Nr, k.Nachname,\n       COUNT(DISTINCT au.AuftragsNr) AS Anzahl_Auftraege,\n       SUM(ap.Menge * ar.Verkaufspreis) AS Umsatz,\n       ROUND(SUM(ap.Menge * ar.Verkaufspreis) * 100 / (\n         SELECT SUM(ap2.Menge * ar2.Verkaufspreis)\n         FROM Auftraege au2\n         JOIN Auftragspositionen ap2 ON au2.AuftragsNr = ap2.AuftragsNr\n         JOIN Artikel ar2 ON ap2.Art_Nr = ar2.Art_Nr\n         WHERE au2.Auftrags_Typ = 'Auftrag'\n       ), 1) AS Anteil_Prozent\nFROM Kunden k\nJOIN Auftraege au ON k.Kun_Nr = au.Kun_Nr\nJOIN Auftragspositionen ap ON au.AuftragsNr = ap.AuftragsNr\nJOIN Artikel ar ON ap.Art_Nr = ar.Art_Nr\nWHERE au.Auftrags_Typ = 'Auftrag'\nGROUP BY k.Kun_Nr, k.Nachname\nORDER BY Umsatz DESC, k.Kun_Nr;",
      validation: sorted(["Umsatz", "desc"], ["Kun_Nr", "asc"]),
      hints: [
        "Bauen Sie in zwei Schritten: erst Umsatz und Anzahl je Kunde, dann den Gesamtumsatz aller Aufträge als eigene kleine Abfrage. Nach dem Join gibt es eine Zeile je Position – nicht je Auftrag.",
        "Kunden → Auftraege → Auftragspositionen → Artikel. Anzahl der Aufträge mit COUNT(DISTINCT au.AuftragsNr). Der Gesamtumsatz ist eine Unterabfrage mit denselben Joins, aber ohne Gruppierung.",
        "Struktur: SELECT k.Kun_Nr, k.Nachname, COUNT(DISTINCT au.AuftragsNr) AS Anzahl_Auftraege, SUM(…) AS Umsatz, ROUND(SUM(…) * 100 / (SELECT SUM(…) FROM … WHERE au2.Auftrags_Typ = 'Auftrag'), 1) AS Anteil_Prozent FROM … WHERE au.Auftrags_Typ = 'Auftrag' GROUP BY k.Kun_Nr, k.Nachname ORDER BY …;",
      ],
    },
    {
      order: 2,
      title: "Abteilungsreport",
      description:
        "Ein Bericht über alle Abteilungen: Abteilung (Name), Leitung (Nachname der Leitung, ohne Leitung der Text „unbesetzt“), Mitarbeiter (Anzahl Angestellte), Gehaltssumme und Geh_Klasse – die Gehaltsklasse des Durchschnittsgehalts der Abteilung (auf 2 Nachkommastellen gerundet). Abteilungen ohne Angestellte erscheinen mit 0 und ohne Gehaltsklasse. Sortiert nach Gehaltssumme (größte zuerst), dann Abteilung.",
      difficulty: "hard",
      topics: ["mehrere LEFT JOINs", "Unterabfrage in FROM", "COALESCE", "BETWEEN-Join"],
      expectedColumns: ["Abteilung", "Leitung", "Mitarbeiter", "Gehaltssumme", "Geh_Klasse"],
      solutionSql:
        "SELECT ab.Name AS Abteilung,\n       COALESCE(le.Nachname, 'unbesetzt') AS Leitung,\n       COALESCE(s.Mitarbeiter, 0) AS Mitarbeiter,\n       COALESCE(s.Gehaltssumme, 0) AS Gehaltssumme,\n       g.Geh_Klasse\nFROM Abteilungen ab\nLEFT JOIN Angestellte le ON ab.Leiter = le.Ang_Nr\nLEFT JOIN (\n  SELECT Abt_Nr, COUNT(*) AS Mitarbeiter, SUM(Gehalt) AS Gehaltssumme, ROUND(AVG(Gehalt), 2) AS Schnitt\n  FROM Angestellte\n  GROUP BY Abt_Nr\n) s ON s.Abt_Nr = ab.Abt_Nr\nLEFT JOIN Geh_Klassen g ON s.Schnitt BETWEEN g.Min_Gehalt AND g.Max_Gehalt\nORDER BY Gehaltssumme DESC, Abteilung;",
      validation: sorted(["Gehaltssumme", "desc"], ["Abteilung", "asc"]),
      hints: [
        "Jede Abteilung muss erscheinen – auch eine ohne Leitung und ohne Angestellte. Jeder Join an die Abteilungen muss deshalb ein LEFT JOIN sein.",
        "Die Angestellten kommen zweimal vor: einmal als Leitung (über Abteilungen.Leiter) und einmal als Mitarbeiter. Die Kennzahlen je Abteilung rechnen Sie am einfachsten vorher in einer Unterabfrage in FROM aus und verbinden dann das Durchschnittsgehalt per BETWEEN mit Geh_Klassen.",
        "Struktur: SELECT ab.Name AS Abteilung, COALESCE(le.Nachname, 'unbesetzt') AS Leitung, COALESCE(s.Mitarbeiter, 0) …, g.Geh_Klasse FROM Abteilungen ab LEFT JOIN Angestellte le ON ab.Leiter = le.Ang_Nr LEFT JOIN (SELECT Abt_Nr, COUNT(*) …, SUM(Gehalt) …, ROUND(AVG(Gehalt), 2) AS Schnitt FROM Angestellte GROUP BY Abt_Nr) s ON … LEFT JOIN Geh_Klassen g ON s.Schnitt BETWEEN … ORDER BY …;",
      ],
    },
    {
      order: 3,
      title: "Preisvergleich der Lieferanten",
      description:
        "Für jedes Teil, das mindestens zwei Lieferanten anbieten: Teil (Bezeichnung), Guenstigster_Lieferant (Name), Bester_Preis, Teuerster_Preis und Ersparnis_Prozent – um wie viel Prozent der beste Preis unter dem teuersten liegt, auf eine Nachkommastelle gerundet. Sortiert nach Ersparnis_Prozent (größte zuerst), dann Teil.",
      difficulty: "hard",
      topics: ["Unterabfrage in FROM", "HAVING", "Join auf Aggregatwert", "Prozentrechnung"],
      expectedColumns: ["Teil", "Guenstigster_Lieferant", "Bester_Preis", "Teuerster_Preis", "Ersparnis_Prozent"],
      solutionSql:
        "SELECT t.Bezeichnung AS Teil,\n       l.Name AS Guenstigster_Lieferant,\n       p.Bester_Preis,\n       p.Teuerster_Preis,\n       ROUND((p.Teuerster_Preis - p.Bester_Preis) * 100 / p.Teuerster_Preis, 1) AS Ersparnis_Prozent\nFROM (\n  SELECT TNr, MIN(Einkaufspreis) AS Bester_Preis, MAX(Einkaufspreis) AS Teuerster_Preis\n  FROM Lieferprogramme\n  GROUP BY TNr\n  HAVING COUNT(*) >= 2\n) p\nJOIN Teile t ON t.TNr = p.TNr\nJOIN Lieferprogramme lp ON lp.TNr = p.TNr AND lp.Einkaufspreis = p.Bester_Preis\nJOIN Lieferanten l ON l.Lief_Nr = lp.Lief_Nr\nORDER BY Ersparnis_Prozent DESC, Teil;",
      validation: sorted(["Ersparnis_Prozent", "desc"], ["Teil", "asc"]),
      hints: [
        "Den Namen des günstigsten Lieferanten bekommen Sie nicht direkt aus MIN() – MIN liefert nur den Preis. Rechnen Sie erst je Teil den besten und teuersten Preis aus und suchen Sie dann die Zeile im Lieferprogramm, die genau den besten Preis hat.",
        "Unterabfrage in FROM: Lieferprogramme gruppiert nach TNr mit MIN, MAX und HAVING COUNT(*) >= 2. Danach Join mit Teile, mit Lieferprogramme (gleiche TNr UND Einkaufspreis = bester Preis) und mit Lieferanten.",
        "Struktur: SELECT t.Bezeichnung AS Teil, l.Name AS Guenstigster_Lieferant, p.Bester_Preis, p.Teuerster_Preis, ROUND((p.Teuerster_Preis - p.Bester_Preis) * 100 / p.Teuerster_Preis, 1) AS Ersparnis_Prozent FROM (SELECT TNr, MIN(…) AS Bester_Preis, MAX(…) AS Teuerster_Preis FROM Lieferprogramme GROUP BY TNr HAVING …) p JOIN Teile t ON … JOIN Lieferprogramme lp ON lp.TNr = p.TNr AND lp.Einkaufspreis = p.Bester_Preis JOIN Lieferanten l ON … ORDER BY …;",
      ],
    },
    {
      order: 4,
      title: "Reicht der Lagerbestand?",
      description:
        "Für jeden Artikel: Art_Nr, Bezeichnung, Bestellt (insgesamt in Aufträgen bestellte Menge, Angebote zählen nicht), Auf_Lager (Bestand über alle Lager) und Status – „ausreichend“, wenn Auf_Lager mindestens so groß ist wie Bestellt, sonst „nachbestellen“. Fehlende Werte zählen als 0. Sortiert nach Art_Nr.",
      difficulty: "hard",
      topics: ["zwei Unterabfragen in FROM", "LEFT JOIN", "COALESCE", "CASE", "Doppelzählung vermeiden"],
      expectedColumns: ["Art_Nr", "Bezeichnung", "Bestellt", "Auf_Lager", "Status"],
      solutionSql:
        "SELECT ar.Art_Nr, ar.Bezeichnung,\n       COALESCE(b.Bestellt, 0) AS Bestellt,\n       COALESCE(l.Auf_Lager, 0) AS Auf_Lager,\n       CASE WHEN COALESCE(l.Auf_Lager, 0) >= COALESCE(b.Bestellt, 0) THEN 'ausreichend' ELSE 'nachbestellen' END AS Status\nFROM Artikel ar\nLEFT JOIN (\n  SELECT ap.Art_Nr, SUM(ap.Menge) AS Bestellt\n  FROM Auftragspositionen ap\n  JOIN Auftraege au ON ap.AuftragsNr = au.AuftragsNr\n  WHERE au.Auftrags_Typ = 'Auftrag'\n  GROUP BY ap.Art_Nr\n) b ON b.Art_Nr = ar.Art_Nr\nLEFT JOIN (\n  SELECT Art_Nr, SUM(Bestand) AS Auf_Lager\n  FROM Lagerbestand\n  GROUP BY Art_Nr\n) l ON l.Art_Nr = ar.Art_Nr\nORDER BY ar.Art_Nr;",
      validation: sorted(["Art_Nr", "asc"]),
      hints: [
        "Vorsicht: Verbinden Sie Artikel gleichzeitig mit Auftragspositionen und Lagerbestand, wird jede Position mit jedem Lagerplatz kombiniert – beide Summen werden dann vervielfacht. Summieren Sie jede Seite getrennt.",
        "Zwei Unterabfragen in FROM: eine summiert die bestellten Mengen je Art_Nr (nur Aufträge), die andere den Bestand je Art_Nr. Beide per LEFT JOIN an Artikel hängen. Den Status liefert CASE WHEN bedingung THEN 'a' ELSE 'b' END.",
        "Struktur: SELECT ar.Art_Nr, ar.Bezeichnung, COALESCE(b.Bestellt, 0) AS Bestellt, COALESCE(l.Auf_Lager, 0) AS Auf_Lager, CASE WHEN … >= … THEN 'ausreichend' ELSE 'nachbestellen' END AS Status FROM Artikel ar LEFT JOIN (SELECT ap.Art_Nr, SUM(ap.Menge) AS Bestellt FROM … GROUP BY ap.Art_Nr) b ON … LEFT JOIN (SELECT Art_Nr, SUM(Bestand) AS Auf_Lager FROM Lagerbestand GROUP BY Art_Nr) l ON … ORDER BY ar.Art_Nr;",
      ],
    },
  ]),
};
