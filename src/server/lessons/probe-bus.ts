import { defineTasks, sorted } from "./helpers";
import type { LessonDefinition } from "./types";

/**
 * Probeklausur „Auswahlabfragen mit SQL“ auf der Datenbank Busunternehmen (70 Punkte).
 * Die Spaltennamen der Ausgabe sind festgelegt, damit das Ergebnis automatisch geprüft werden kann.
 * Die verborgenen Prüfdaten (db/busunternehmen_pruef.sql) erkennen fest eingetragene Werte.
 */
export const probeBus: LessonDefinition = {
  id: "probe-bus",
  order: 8,
  label: "Probe",
  title: "Probeklausur Busunternehmen",
  subtitle: "21 Klausuraufgaben auf der Datenbank Busunternehmen (70 Punkte)",
  tasks: defineTasks(
    "probe-bus",
    [
      {
        order: 1,
        title: "Große Busse",
        description: "Welche Busse (Kennzeichen) haben mehr als 60 Sitzplätze? (2 Punkte)",
        difficulty: "easy",
        topics: ["WHERE", "Vergleich"],
        expectedColumns: ["kennzeichen"],
        solutionSql: "SELECT kennzeichen\nFROM bus\nWHERE anz_plaetze > 60;",
        hints: [
          "Gefragt ist nur eine Spalte aus einer Tabelle – mit einer Bedingung.",
          "Tabelle bus, Spalte anz_plaetze. „Mehr als 60“ heißt > – nicht >=.",
          "Struktur: SELECT kennzeichen FROM bus WHERE anz_plaetze … ;",
        ],
      },
      {
        order: 2,
        title: "Fahrer ohne Telefon",
        description: "Geben Sie die Busfahrer (alle Informationen) aus, die keine Telefonnummer hinterlegt haben. (2 Punkte)",
        difficulty: "easy",
        topics: ["SELECT *", "IS NULL"],
        expectedColumns: ["fahrerid", "name", "vorname", "plz", "wohnort", "strasse", "gehalt", "telefon"],
        solutionSql: "SELECT *\nFROM fahrer\nWHERE telefon IS NULL;",
        hints: [
          "„Keine Telefonnummer“ heißt: Das Feld ist leer, also NULL.",
          "Mit = NULL findet MySQL nichts – NULL prüft man mit IS NULL.",
          "Struktur: SELECT * FROM fahrer WHERE telefon IS … ;",
        ],
      },
      {
        order: 3,
        title: "Busse je Hersteller",
        description: "Geben Sie die Anzahl der Busse je Hersteller aus (Spalten hersteller und anzahl). (3 Punkte)",
        difficulty: "easy",
        topics: ["GROUP BY", "COUNT"],
        expectedColumns: ["hersteller", "anzahl"],
        solutionSql: "SELECT hersteller, COUNT(*) AS anzahl\nFROM bus\nGROUP BY hersteller;",
        hints: [
          "„Je Hersteller“ bedeutet: eine Ergebniszeile pro Hersteller – also gruppieren.",
          "GROUP BY hersteller und COUNT(*) für die Anzahl. Den Spaltennamen geben Sie mit AS anzahl.",
          "Struktur: SELECT hersteller, COUNT(*) AS anzahl FROM bus GROUP BY … ;",
        ],
      },
      {
        order: 4,
        title: "Mängel ohne Wiederholung",
        description: "Geben Sie die unterschiedlichen Mängel aller Wartungen aus (jeden Mangel nur einmal). (2 Punkte)",
        difficulty: "easy",
        topics: ["DISTINCT"],
        expectedColumns: ["maengel"],
        solutionSql: "SELECT DISTINCT maengel\nFROM wartung;",
        hints: [
          "Derselbe Mangel kommt bei mehreren Wartungen vor – Doppelte sollen verschwinden.",
          "DISTINCT direkt hinter SELECT entfernt doppelte Zeilen. Tabelle wartung.",
          "Struktur: SELECT DISTINCT … FROM wartung;",
        ],
      },
      {
        order: 5,
        title: "Fahrerkürzel",
        description:
          "Erzeugen Sie für jeden Fahrer ein Kürzel aus den ersten drei Buchstaben des Nachnamens und dem ersten Buchstaben des Vornamens, alles in Großbuchstaben (Beispiel: Max Mustermann → MUSM). Geben Sie name, vorname und kuerzel aus. (Hinweis: CONCAT(a, b) verbindet Texte.) (3 Punkte)",
        difficulty: "medium",
        topics: ["CONCAT", "LEFT", "UPPER"],
        expectedColumns: ["name", "vorname", "kuerzel"],
        solutionSql: "SELECT name, vorname, UPPER(CONCAT(LEFT(name, 3), LEFT(vorname, 1))) AS kuerzel\nFROM fahrer;",
        hints: [
          "Drei Schritte: Teile herausschneiden, zusammenfügen, in Großbuchstaben umwandeln.",
          "LEFT(text, n) liefert die ersten n Zeichen (alternativ SUBSTRING(text, 1, n)). UPPER(text) macht Großbuchstaben.",
          "Struktur: SELECT name, vorname, UPPER(CONCAT(LEFT(name, …), LEFT(vorname, …))) AS kuerzel FROM fahrer;",
        ],
      },
      {
        order: 6,
        title: "Auslastung der Fahrten",
        description:
          "Erzeugen Sie eine Übersicht der Fahrten (fahrtid, kennzeichen) mit ihrer auslastung in Prozent der Sitzplätze, gerundet auf eine Nachkommastelle. (4 Punkte)",
        difficulty: "medium",
        topics: ["JOIN", "Rechnen", "ROUND"],
        expectedColumns: ["fahrtid", "kennzeichen", "auslastung"],
        solutionSql:
          "SELECT f.fahrtid, f.kennzeichen, ROUND(f.gebuchte_plaetze * 100 / b.anz_plaetze, 1) AS auslastung\nFROM fahrt f\nJOIN bus b ON f.kennzeichen = b.kennzeichen;",
        hints: [
          "Die gebuchten Plätze stehen bei der Fahrt, die Sitzplätze beim Bus – Sie brauchen beide Tabellen.",
          "fahrt und bus über kennzeichen verbinden. Prozent = gebuchte_plaetze * 100 / anz_plaetze, dann ROUND(…, 1).",
          "Struktur: SELECT f.fahrtid, f.kennzeichen, ROUND(… * 100 / …, 1) AS auslastung FROM fahrt f JOIN bus b ON … ;",
        ],
      },
      {
        order: 7,
        title: "Einsatz am 19. April 2011",
        description: "Welche Fahrer (name, vorname) sind am 19. April 2011 zum Einsatz gekommen? Jeder Fahrer nur einmal. (4 Punkte)",
        difficulty: "medium",
        topics: ["JOIN", "DATE()", "DISTINCT"],
        expectedColumns: ["name", "vorname"],
        solutionSql:
          "SELECT DISTINCT fa.name, fa.vorname\nFROM fahrer fa\nJOIN fahrt f ON fa.fahrerid = f.fahrerid\nWHERE DATE(f.abfahrtszeit) = '2011-04-19';",
        hints: [
          "abfahrtszeit enthält Datum und Uhrzeit. Ein Vergleich mit '2011-04-19' allein trifft nur 00:00 Uhr.",
          "fahrer und fahrt über fahrerid verbinden. DATE(abfahrtszeit) schneidet die Uhrzeit ab. Fährt jemand zweimal am Tag, hilft DISTINCT.",
          "Struktur: SELECT DISTINCT fa.name, fa.vorname FROM fahrer fa JOIN fahrt f ON … WHERE DATE(f.abfahrtszeit) = '2011-04-19';",
        ],
      },
      {
        order: 8,
        title: "Alter bei der Wartung",
        description:
          "Geben Sie für jede Wartung das kennzeichen, das Wartungsdatum (gewartet_am) und das Alter des Busses in Tagen am Tag der Wartung aus (Spalte alter_tage: Anzahl der Tage zwischen Erstzulassung und Wartung). (3 Punkte)",
        difficulty: "medium",
        topics: ["JOIN", "DATEDIFF"],
        expectedColumns: ["kennzeichen", "gewartet_am", "alter_tage"],
        solutionSql:
          "SELECT w.kennzeichen, w.gewartet_am, DATEDIFF(w.gewartet_am, b.erstzulassung) AS alter_tage\nFROM wartung w\nJOIN bus b ON w.kennzeichen = b.kennzeichen;",
        hints: [
          "Das Wartungsdatum steht in wartung, die Erstzulassung in bus.",
          "DATEDIFF(spaeter, frueher) liefert die Tage dazwischen – das spätere Datum zuerst, sonst wird das Ergebnis negativ.",
          "Struktur: SELECT w.kennzeichen, w.gewartet_am, DATEDIFF(w.gewartet_am, b.erstzulassung) AS alter_tage FROM wartung w JOIN bus b ON … ;",
        ],
      },
      {
        order: 9,
        title: "Wer fuhr K-KL-7771?",
        description:
          "Welche Fahrer sind den Bus mit dem Kennzeichen K-KL-7771 gefahren? Geben Sie Vor- und Nachname zusammengesetzt in einer Spalte fahrer aus (Beispiel: Alfred Gollann), jeden Fahrer nur einmal. (4 Punkte)",
        difficulty: "medium",
        topics: ["JOIN", "CONCAT", "DISTINCT"],
        expectedColumns: ["fahrer"],
        solutionSql:
          "SELECT DISTINCT CONCAT(fa.vorname, ' ', fa.name) AS fahrer\nFROM fahrer fa\nJOIN fahrt f ON fa.fahrerid = f.fahrerid\nWHERE f.kennzeichen = 'K-KL-7771';",
        hints: [
          "Welcher Bus gefahren wurde, steht in fahrt; der Name in fahrer.",
          "CONCAT(vorname, ' ', name) setzt die Teile mit Leerzeichen zusammen. Wer den Bus mehrmals gefahren ist, soll nur einmal erscheinen.",
          "Struktur: SELECT DISTINCT CONCAT(fa.vorname, ' ', fa.name) AS fahrer FROM fahrer fa JOIN fahrt f ON … WHERE f.kennzeichen = '…';",
        ],
      },
      {
        order: 10,
        title: "Alle Busse gleichzeitig",
        description:
          "Wie viele Personen kann das Busunternehmen befördern, wenn alle Busse gleichzeitig eingesetzt würden? (Spalte plaetze_gesamt) (2 Punkte)",
        difficulty: "easy",
        topics: ["SUM"],
        expectedColumns: ["plaetze_gesamt"],
        solutionSql: "SELECT SUM(anz_plaetze) AS plaetze_gesamt\nFROM bus;",
        hints: [
          "Gesucht ist eine einzige Zahl: die Sitzplätze aller Busse zusammen.",
          "SUM(anz_plaetze) über die ganze Tabelle bus – ohne GROUP BY.",
          "Struktur: SELECT SUM(…) AS plaetze_gesamt FROM bus;",
        ],
      },
      {
        order: 11,
        title: "Siegburger Busse",
        description:
          "Geben Sie die Busse (alle Spalten) mit Siegburger Kennzeichen (Kennzeichen beginnt mit SU) aufsteigend sortiert nach der Anzahl der Plätze aus. (3 Punkte)",
        difficulty: "easy",
        topics: ["LIKE", "ORDER BY"],
        expectedColumns: ["kennzeichen", "anschaffungspreis", "erstzulassung", "hersteller", "anz_plaetze"],
        solutionSql: "SELECT *\nFROM bus\nWHERE kennzeichen LIKE 'SU-%'\nORDER BY anz_plaetze;",
        validation: sorted(["anz_plaetze", "asc"]),
        hints: [
          "„Beginnt mit“ heißt: Das Muster steht vorne, danach darf alles kommen.",
          "LIKE 'SU%' – das % steht nur hinten. Mit '%SU%' würde auch ein Kölner Kennzeichen wie K-SU-… passen.",
          "Struktur: SELECT * FROM bus WHERE kennzeichen LIKE '…' ORDER BY anz_plaetze;",
        ],
      },
      {
        order: 12,
        title: "Fahrer ohne Fahrt",
        description: "Geben Sie alle Fahrer (alle Spalten) aus, die noch keine Fahrt hatten. (4 Punkte)",
        difficulty: "medium",
        topics: ["NOT IN", "NULL", "LEFT JOIN"],
        expectedColumns: ["fahrerid", "name", "vorname", "plz", "wohnort", "strasse", "gehalt", "telefon"],
        solutionSql: "SELECT *\nFROM fahrer\nWHERE fahrerid NOT IN (SELECT fahrerid FROM fahrt WHERE fahrerid IS NOT NULL);",
        hints: [
          "Gesucht sind Fahrer, deren fahrerid in der Tabelle fahrt nicht vorkommt. Achtung: Fahrt 733 hat noch keinen Fahrer (NULL).",
          "NOT IN mit einer Liste, die NULL enthält, liefert nie eine Zeile. Filtern Sie NULL in der Unterabfrage heraus – oder nehmen Sie LEFT JOIN … WHERE f.fahrtid IS NULL bzw. NOT EXISTS.",
          "Struktur: SELECT * FROM fahrer WHERE fahrerid NOT IN (SELECT fahrerid FROM fahrt WHERE fahrerid IS NOT NULL);",
        ],
      },
      {
        order: 13,
        title: "Fahrer und Fahrten komplett",
        description:
          "Erstellen Sie eine Übersicht aller Fahrer (name) und aller Fahrten (fahrtid). Es sollen auch Fahrer ohne Fahrt und Fahrten ohne zugeteilten Fahrer erscheinen. (Hinweis: MySQL unterstützt FULL OUTER JOIN nicht direkt.) (4 Punkte)",
        difficulty: "hard",
        topics: ["LEFT JOIN", "RIGHT JOIN", "UNION"],
        expectedColumns: ["name", "fahrtid"],
        solutionSql:
          "SELECT fa.name, f.fahrtid\nFROM fahrer fa\nLEFT JOIN fahrt f ON fa.fahrerid = f.fahrerid\nUNION\nSELECT fa.name, f.fahrtid\nFROM fahrer fa\nRIGHT JOIN fahrt f ON fa.fahrerid = f.fahrerid;",
        hints: [
          "Ein FULL OUTER JOIN ist ein LEFT JOIN plus ein RIGHT JOIN – zusammengeklebt.",
          "Zwei Abfragen mit denselben Spalten, verbunden durch UNION. UNION (ohne ALL) entfernt die Zeilen, die in beiden Teilen vorkommen.",
          "Struktur: SELECT fa.name, f.fahrtid FROM fahrer fa LEFT JOIN fahrt f ON … UNION SELECT fa.name, f.fahrtid FROM fahrer fa RIGHT JOIN fahrt f ON … ;",
        ],
      },
      {
        order: 14,
        title: "Der kleinste Bus",
        description:
          "Geben Sie das Kennzeichen des Busses mit der geringsten Anzahl an Sitzplätzen aus. Haben mehrere Busse gleich wenige Plätze, erscheinen alle. (3 Punkte)",
        difficulty: "medium",
        topics: ["Unterabfrage", "MIN"],
        expectedColumns: ["kennzeichen"],
        solutionSql: "SELECT kennzeichen\nFROM bus\nWHERE anz_plaetze = (SELECT MIN(anz_plaetze) FROM bus);",
        hints: [
          "Den kleinsten Wert dürfen Sie nicht ablesen und eintippen – die Datenbank soll ihn selbst ermitteln.",
          "Eine Unterabfrage mit MIN(anz_plaetze) liefert die kleinste Platzzahl. ORDER BY … LIMIT 1 fände bei Gleichstand nur einen Bus.",
          "Struktur: SELECT kennzeichen FROM bus WHERE anz_plaetze = (SELECT MIN(…) FROM bus);",
        ],
      },
      {
        order: 15,
        title: "Fahrten mit Ziel",
        description: "Geben Sie alle Fahrten (fahrtid, abfahrtszeit) mit ihrem fahrtziel und der fahrtzeit aus. (3 Punkte)",
        difficulty: "easy",
        topics: ["JOIN"],
        expectedColumns: ["fahrtid", "abfahrtszeit", "fahrtziel", "fahrtzeit"],
        solutionSql:
          "SELECT f.fahrtid, f.abfahrtszeit, z.fahrtziel, z.fahrtzeit\nFROM fahrt f\nJOIN fahrtziel z ON f.zielid = z.zielid;",
        hints: [
          "Ziel und Fahrtzeit stehen in der Tabelle fahrtziel, die Fahrt verweist über zielid darauf.",
          "fahrt JOIN fahrtziel ON f.zielid = z.zielid.",
          "Struktur: SELECT f.fahrtid, f.abfahrtszeit, z.fahrtziel, z.fahrtzeit FROM fahrt f JOIN fahrtziel z ON … ;",
        ],
      },
      {
        order: 16,
        title: "Das beliebteste Ziel",
        description:
          "Welches Fahrtziel wurde am häufigsten angefahren? Geben Sie das Ziel (fahrtziel) und die Anzahl der Fahrten (anzahl) aus. (Hinweis: LIMIT schränkt die Zeilen der Ausgabe ein.) (4 Punkte)",
        difficulty: "medium",
        topics: ["JOIN", "GROUP BY", "ORDER BY", "LIMIT"],
        expectedColumns: ["fahrtziel", "anzahl"],
        solutionSql:
          "SELECT z.fahrtziel, COUNT(*) AS anzahl\nFROM fahrt f\nJOIN fahrtziel z ON f.zielid = z.zielid\nGROUP BY z.zielid, z.fahrtziel\nORDER BY anzahl DESC\nLIMIT 1;",
        hints: [
          "Erst je Ziel zählen, dann das größte nach oben sortieren und nur die erste Zeile zeigen.",
          "fahrt mit fahrtziel verbinden, GROUP BY nach dem Ziel, COUNT(*), ORDER BY anzahl DESC, LIMIT 1.",
          "Struktur: SELECT z.fahrtziel, COUNT(*) AS anzahl FROM fahrt f JOIN fahrtziel z ON … GROUP BY … ORDER BY anzahl DESC LIMIT 1;",
        ],
      },
      {
        order: 17,
        title: "Über dem Durchschnitt",
        description: "Geben Sie alle Busfahrer (alle Spalten) aus, deren Gehalt über dem Durchschnittsgehalt liegt. (4 Punkte)",
        difficulty: "medium",
        topics: ["Unterabfrage", "AVG"],
        expectedColumns: ["fahrerid", "name", "vorname", "plz", "wohnort", "strasse", "gehalt", "telefon"],
        solutionSql: "SELECT *\nFROM fahrer\nWHERE gehalt > (SELECT AVG(gehalt) FROM fahrer);",
        hints: [
          "AVG darf nicht direkt in WHERE stehen – der Durchschnitt muss vorher berechnet werden.",
          "Eine Unterabfrage (SELECT AVG(gehalt) FROM fahrer) liefert den Durchschnitt als einzelnen Wert.",
          "Struktur: SELECT * FROM fahrer WHERE gehalt > (SELECT AVG(…) FROM fahrer);",
        ],
      },
      {
        order: 18,
        title: "Neoplan-Fahrer ohne JOIN",
        description:
          "Welche Fahrer (name, vorname) haben Fahrten mit einem Bus des Herstellers Neoplan durchgeführt? Lösen Sie die Aufgabe ausschließlich mit Unterabfragen in der WHERE-Klausel, ohne JOIN. (5 Punkte)",
        difficulty: "hard",
        topics: ["verschachtelte Unterabfragen", "IN"],
        expectedColumns: ["name", "vorname"],
        solutionSql:
          "SELECT name, vorname\nFROM fahrer\nWHERE fahrerid IN (\n  SELECT fahrerid FROM fahrt\n  WHERE kennzeichen IN (SELECT kennzeichen FROM bus WHERE hersteller = 'Neoplan')\n);",
        hints: [
          "Arbeiten Sie von innen nach außen: Welche Busse sind Neoplan? Welche Fahrten liefen mit diesen Bussen? Welche Fahrer hatten diese Fahrten?",
          "Zwei verschachtelte IN-Unterabfragen: fahrerid IN (… fahrt … WHERE kennzeichen IN (… bus WHERE hersteller = 'Neoplan')).",
          "Struktur: SELECT name, vorname FROM fahrer WHERE fahrerid IN (SELECT fahrerid FROM fahrt WHERE kennzeichen IN (SELECT kennzeichen FROM bus WHERE …));",
        ],
      },
      {
        order: 19,
        title: "Fahrer mit mehreren Fahrten",
        description:
          "Geben Sie die Anzahl der Fahrten pro Fahrer (fahrerid, name und anzahl_fahrten) aus, jedoch nur für Fahrer, die mehr als eine Fahrt gemacht haben. (4 Punkte)",
        difficulty: "medium",
        topics: ["JOIN", "GROUP BY", "HAVING"],
        expectedColumns: ["fahrerid", "name", "anzahl_fahrten"],
        solutionSql:
          "SELECT fa.fahrerid, fa.name, COUNT(*) AS anzahl_fahrten\nFROM fahrer fa\nJOIN fahrt f ON fa.fahrerid = f.fahrerid\nGROUP BY fa.fahrerid, fa.name\nHAVING COUNT(*) > 1;",
        hints: [
          "Erst je Fahrer zählen, dann nur die Gruppen mit mehr als einer Fahrt behalten.",
          "Bedingungen auf Gruppen (COUNT) gehören in HAVING, nicht in WHERE.",
          "Struktur: SELECT fa.fahrerid, fa.name, COUNT(*) AS anzahl_fahrten FROM fahrer fa JOIN fahrt f ON … GROUP BY fa.fahrerid, fa.name HAVING … ;",
        ],
      },
      {
        order: 20,
        title: "Wartungskosten je Hersteller",
        description: "Geben Sie die Summe der Wartungskosten pro Bushersteller aus (Spalten hersteller und wartungskosten). (4 Punkte)",
        difficulty: "medium",
        topics: ["JOIN", "GROUP BY", "SUM"],
        expectedColumns: ["hersteller", "wartungskosten"],
        solutionSql:
          "SELECT b.hersteller, SUM(w.kosten) AS wartungskosten\nFROM wartung w\nJOIN bus b ON w.kennzeichen = b.kennzeichen\nGROUP BY b.hersteller;",
        hints: [
          "Die Kosten stehen in wartung, der Hersteller in bus.",
          "wartung und bus über kennzeichen verbinden, dann nach hersteller gruppieren und SUM(kosten).",
          "Struktur: SELECT b.hersteller, SUM(w.kosten) AS wartungskosten FROM wartung w JOIN bus b ON … GROUP BY … ;",
        ],
      },
      {
        order: 21,
        title: "Freie Plätze",
        description: "Geben Sie alle Fahrten (fahrtid) mit der Anzahl der nicht besetzten Plätze aus (Spalte freie_plaetze). (3 Punkte)",
        difficulty: "easy",
        topics: ["JOIN", "Rechnen"],
        expectedColumns: ["fahrtid", "freie_plaetze"],
        solutionSql:
          "SELECT f.fahrtid, b.anz_plaetze - f.gebuchte_plaetze AS freie_plaetze\nFROM fahrt f\nJOIN bus b ON f.kennzeichen = b.kennzeichen;",
        hints: [
          "Freie Plätze = Sitzplätze des Busses minus gebuchte Plätze der Fahrt.",
          "fahrt und bus über kennzeichen verbinden und die beiden Spalten voneinander abziehen.",
          "Struktur: SELECT f.fahrtid, b.anz_plaetze - f.gebuchte_plaetze AS freie_plaetze FROM fahrt f JOIN bus b ON … ;",
        ],
      },
    ],
    "bus",
  ),
};

/** Zusatzaufgaben für alle, die mit der Probeklausur früher fertig sind. */
export const probeBusBonus: LessonDefinition = {
  id: "probe-bus-bonus",
  order: 9,
  label: "Bonus",
  title: "Bonusaufgaben für die Schnellen",
  subtitle: "Schwierigere Abfragen auf der Datenbank Busunternehmen",
  tasks: defineTasks(
    "probe-bus-bonus",
    [
      {
        order: 1,
        title: "Ankunftszeiten",
        description:
          "Geben Sie für jede Fahrt fahrtid, abfahrtszeit, fahrtziel und die ankunft aus (Abfahrtszeit plus Fahrtzeit in Stunden). Sortiert nach ankunft, dann fahrtid.",
        difficulty: "medium",
        topics: ["JOIN", "DATE_ADD", "INTERVAL"],
        expectedColumns: ["fahrtid", "abfahrtszeit", "fahrtziel", "ankunft"],
        solutionSql:
          "SELECT f.fahrtid, f.abfahrtszeit, z.fahrtziel, DATE_ADD(f.abfahrtszeit, INTERVAL z.fahrtzeit HOUR) AS ankunft\nFROM fahrt f\nJOIN fahrtziel z ON f.zielid = z.zielid\nORDER BY ankunft, f.fahrtid;",
        validation: sorted(["ankunft", "asc"], ["fahrtid", "asc"]),
        hints: [
          "Zu einem Zeitpunkt Stunden addieren: Dafür gibt es eine eigene Datumsfunktion – einfaches + rechnet falsch.",
          "DATE_ADD(zeitpunkt, INTERVAL anzahl HOUR) addiert Stunden. Die Fahrtzeit kommt aus fahrtziel.",
          "Struktur: SELECT f.fahrtid, f.abfahrtszeit, z.fahrtziel, DATE_ADD(f.abfahrtszeit, INTERVAL z.fahrtzeit HOUR) AS ankunft FROM fahrt f JOIN fahrtziel z ON … ORDER BY ankunft, f.fahrtid;",
        ],
      },
      {
        order: 2,
        title: "Stunden am Steuer",
        description:
          "Wie viele Stunden ist jeder Fahrer insgesamt gefahren (Summe der Fahrtzeiten seiner Fahrten)? Geben Sie name, vorname und stunden aus – auch Fahrer ohne Fahrt, mit 0. Sortiert nach stunden (meiste zuerst), dann name.",
        difficulty: "hard",
        topics: ["LEFT JOIN über drei Tabellen", "SUM", "COALESCE"],
        expectedColumns: ["name", "vorname", "stunden"],
        solutionSql:
          "SELECT fa.name, fa.vorname, COALESCE(SUM(z.fahrtzeit), 0) AS stunden\nFROM fahrer fa\nLEFT JOIN fahrt f ON fa.fahrerid = f.fahrerid\nLEFT JOIN fahrtziel z ON f.zielid = z.zielid\nGROUP BY fa.fahrerid, fa.name, fa.vorname\nORDER BY stunden DESC, fa.name;",
        validation: sorted(["stunden", "desc"], ["name", "asc"]),
        hints: [
          "Fahrer ohne Fahrt sollen trotzdem erscheinen – also LEFT JOIN, und zwar bei beiden Joins.",
          "fahrer → fahrt → fahrtziel, je Fahrer gruppieren, SUM(fahrtzeit). Ohne Fahrt ist die Summe NULL – COALESCE(…, 0) macht 0 daraus.",
          "Struktur: SELECT fa.name, fa.vorname, COALESCE(SUM(z.fahrtzeit), 0) AS stunden FROM fahrer fa LEFT JOIN fahrt f ON … LEFT JOIN fahrtziel z ON … GROUP BY fa.fahrerid, fa.name, fa.vorname ORDER BY …;",
        ],
      },
      {
        order: 3,
        title: "Wartungsreport",
        description:
          "Für jeden Bus: kennzeichen, anzahl_wartungen, letzte_wartung (Datum) und kosten_gesamt. Busse ohne Wartung erscheinen mit 0 Wartungen, ohne Datum und mit Kosten 0. Sortiert nach kosten_gesamt (höchste zuerst), dann kennzeichen.",
        difficulty: "hard",
        topics: ["LEFT JOIN", "COUNT(spalte)", "MAX", "COALESCE"],
        expectedColumns: ["kennzeichen", "anzahl_wartungen", "letzte_wartung", "kosten_gesamt"],
        solutionSql:
          "SELECT b.kennzeichen, COUNT(w.gewartet_am) AS anzahl_wartungen, MAX(w.gewartet_am) AS letzte_wartung, COALESCE(SUM(w.kosten), 0) AS kosten_gesamt\nFROM bus b\nLEFT JOIN wartung w ON b.kennzeichen = w.kennzeichen\nGROUP BY b.kennzeichen\nORDER BY kosten_gesamt DESC, b.kennzeichen;",
        validation: sorted(["kosten_gesamt", "desc"], ["kennzeichen", "asc"]),
        hints: [
          "Alle Busse sollen erscheinen – auch die ohne Wartung. Achten Sie darauf, was COUNT(*) bei einem Bus ohne Wartung zählt.",
          "LEFT JOIN von bus zu wartung. COUNT(w.gewartet_am) zählt nur echte Wartungen (NULL zählt nicht), COUNT(*) dagegen auch die leere Zeile.",
          "Struktur: SELECT b.kennzeichen, COUNT(w.gewartet_am) AS anzahl_wartungen, MAX(…) AS letzte_wartung, COALESCE(SUM(…), 0) AS kosten_gesamt FROM bus b LEFT JOIN wartung w ON … GROUP BY b.kennzeichen ORDER BY …;",
        ],
      },
      {
        order: 4,
        title: "Statistik je Wohnort",
        description:
          "Für jeden Wohnort der Fahrer: wohnort, anzahl_fahrer, durchschnittsgehalt (auf 2 Nachkommastellen gerundet) und anzahl_fahrten (alle Fahrten der Fahrer aus diesem Ort, sonst 0). Sortiert nach wohnort.",
        difficulty: "hard",
        topics: ["Unterabfrage in FROM", "LEFT JOIN", "Doppelzählung vermeiden"],
        expectedColumns: ["wohnort", "anzahl_fahrer", "durchschnittsgehalt", "anzahl_fahrten"],
        solutionSql:
          "SELECT fa.wohnort, COUNT(*) AS anzahl_fahrer, ROUND(AVG(fa.gehalt), 2) AS durchschnittsgehalt, COALESCE(SUM(n.fahrten), 0) AS anzahl_fahrten\nFROM fahrer fa\nLEFT JOIN (\n  SELECT fahrerid, COUNT(*) AS fahrten\n  FROM fahrt\n  GROUP BY fahrerid\n) n ON n.fahrerid = fa.fahrerid\nGROUP BY fa.wohnort\nORDER BY fa.wohnort;",
        validation: sorted(["wohnort", "asc"]),
        hints: [
          "Vorsicht: Verbinden Sie fahrer direkt mit fahrt, erscheint ein Fahrer mit drei Fahrten dreimal – Anzahl und Durchschnitt stimmen dann nicht mehr.",
          "Zählen Sie die Fahrten je Fahrer vorher in einer Unterabfrage in FROM und hängen Sie diese per LEFT JOIN an fahrer. Dann gibt es genau eine Zeile je Fahrer.",
          "Struktur: SELECT fa.wohnort, COUNT(*) AS anzahl_fahrer, ROUND(AVG(fa.gehalt), 2) AS durchschnittsgehalt, COALESCE(SUM(n.fahrten), 0) AS anzahl_fahrten FROM fahrer fa LEFT JOIN (SELECT fahrerid, COUNT(*) AS fahrten FROM fahrt GROUP BY fahrerid) n ON … GROUP BY fa.wohnort ORDER BY fa.wohnort;",
        ],
      },
      {
        order: 5,
        title: "Die vollste Fahrt des Tages",
        description:
          "Für jeden Tag mit Fahrten: datum, fahrtid und gebuchte_plaetze der Fahrt mit den meisten gebuchten Plätzen an diesem Tag (bei Gleichstand alle). Sortiert nach datum, dann fahrtid.",
        difficulty: "hard",
        topics: ["korrelierte Unterabfrage", "DATE()", "MAX"],
        expectedColumns: ["datum", "fahrtid", "gebuchte_plaetze"],
        solutionSql:
          "SELECT DATE(f.abfahrtszeit) AS datum, f.fahrtid, f.gebuchte_plaetze\nFROM fahrt f\nWHERE f.gebuchte_plaetze = (\n  SELECT MAX(f2.gebuchte_plaetze)\n  FROM fahrt f2\n  WHERE DATE(f2.abfahrtszeit) = DATE(f.abfahrtszeit)\n)\nORDER BY datum, f.fahrtid;",
        validation: sorted(["datum", "asc"], ["fahrtid", "asc"]),
        hints: [
          "Für jede Fahrt fragen Sie: Hat an ihrem Tag keine andere Fahrt mehr gebuchte Plätze?",
          "Eine korrelierte Unterabfrage berechnet das Maximum nur für den Tag der äußeren Fahrt: WHERE DATE(f2.abfahrtszeit) = DATE(f.abfahrtszeit).",
          "Struktur: SELECT DATE(f.abfahrtszeit) AS datum, f.fahrtid, f.gebuchte_plaetze FROM fahrt f WHERE f.gebuchte_plaetze = (SELECT MAX(f2.gebuchte_plaetze) FROM fahrt f2 WHERE … = …) ORDER BY datum, f.fahrtid;",
        ],
      },
      {
        order: 6,
        title: "Fahrgemeinschaften",
        description:
          "Welche Fahrer wohnen im selben Ort und könnten zusammen zur Arbeit fahren? Geben Sie jedes Paar genau einmal aus: wohnort, fahrer_1 und fahrer_2 (jeweils Vorname und Name, z. B. Claudia Brock), wobei fahrer_1 die kleinere fahrerid hat. Sortiert nach wohnort, dann fahrer_1, dann fahrer_2.",
        difficulty: "hard",
        topics: ["Self-Join", "CONCAT"],
        expectedColumns: ["wohnort", "fahrer_1", "fahrer_2"],
        solutionSql:
          "SELECT a.wohnort, CONCAT(a.vorname, ' ', a.name) AS fahrer_1, CONCAT(b.vorname, ' ', b.name) AS fahrer_2\nFROM fahrer a\nJOIN fahrer b ON a.wohnort = b.wohnort AND a.fahrerid < b.fahrerid\nORDER BY a.wohnort, fahrer_1, fahrer_2;",
        validation: sorted(["wohnort", "asc"], ["fahrer_1", "asc"], ["fahrer_2", "asc"]),
        hints: [
          "Die Tabelle fahrer wird mit sich selbst verbunden – zwei Aliase, a und b.",
          "Gleicher Wohnort reicht nicht: Mit a.fahrerid <> b.fahrerid käme jedes Paar doppelt vor. a.fahrerid < b.fahrerid nimmt jedes Paar nur einmal.",
          "Struktur: SELECT a.wohnort, CONCAT(a.vorname, ' ', a.name) AS fahrer_1, CONCAT(b.vorname, ' ', b.name) AS fahrer_2 FROM fahrer a JOIN fahrer b ON a.wohnort = b.wohnort AND a.fahrerid < b.fahrerid ORDER BY …;",
        ],
      },
    ],
    "bus",
  ),
};
