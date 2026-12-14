import type { LessonTheories } from "./types";

/**
 * Erklärseiten der SQL-Lektionen. Die Beispiele laufen auf der ByceDB, verraten aber keine
 * Aufgabenlösung (ein Test führt jeden ```sql-Block aus).
 */
export const SQL_THEORY: LessonTheories = {
  "lesson-1": [
    {
      kind: "idea",
      title: "Worum geht es?",
      md: `Eine Datenbank besteht aus **Tabellen** – ähnlich wie Blätter in Excel. Jede Zeile ist ein Datensatz (z. B. ein Kunde), jede Spalte eine Angabe (z. B. der Ort).

Eine SQL-Abfrage ist eine **Frage an diese Tabellen**. Du beantwortest dabei immer dieselben vier Fragen:

- **SELECT** – Welche Spalten will ich sehen?
- **FROM** – Aus welcher Tabelle?
- **WHERE** – Welche Zeilen? (optional)
- **ORDER BY** – In welcher Reihenfolge? (optional)

Die Datenbank liefert als Antwort wieder eine Tabelle. Welche Tabellen und Spalten es gibt, siehst du unten im Reiter „Tabellen & Schema“.`,
    },
    {
      kind: "rule",
      title: "Aufbau einer Abfrage",
      md: `Die Reihenfolge der Teile ist fest. Was du nicht brauchst, lässt du weg:

\`\`\`text
SELECT Spalte1, Spalte2
FROM Tabelle
WHERE Bedingung
ORDER BY Spalte1;
\`\`\`

- \`SELECT *\` zeigt alle Spalten.
- \`ORDER BY\` sortiert aufsteigend (\`ASC\`, Standard) oder absteigend (\`DESC\`). Nach mehreren Spalten sortierst du mit Komma: \`ORDER BY Ort, Nachname\`.
- Texte und Datumswerte stehen in **einfachen Anführungszeichen**: \`'Köln'\`, \`'2015-12-31'\` (Datum immer als Jahr-Monat-Tag).`,
    },
    {
      kind: "example",
      title: "Kunden aus Köln, nach Nachname sortiert",
      md: `\`\`\`sql
SELECT Nachname, Vorname, Ort
FROM Kunden
WHERE Ort = 'Köln'
ORDER BY Nachname;
\`\`\`

Gelesen: „Zeig mir Nachname, Vorname und Ort **aus** der Kundentabelle, **aber nur** die Zeilen mit Ort Köln, **sortiert** nach Nachname.“`,
    },
    {
      kind: "rule",
      title: "Bedingungen in WHERE",
      md: `- Vergleiche: \`=\`, \`<>\` (ungleich), \`<\`, \`>\`, \`<=\`, \`>=\`
- Verknüpfen: \`AND\` (beides muss stimmen), \`OR\` (eines reicht), \`NOT\` (Gegenteil)
- \`IN ('Köln', 'Bonn')\` – der Wert steht in der Liste (kürzer als viele OR)
- \`BETWEEN 1000 AND 2000\` – zwischen zwei Werten, **beide Grenzen gehören dazu**
- \`LIKE 'S%'\` – Textmuster: \`%\` steht für beliebig viele Zeichen, \`_\` für genau ein Zeichen
- \`IS NULL\` / \`IS NOT NULL\` – das Feld ist leer bzw. nicht leer`,
    },
    {
      kind: "example",
      title: "Artikel, die mit S beginnen, zwischen 500 und 1500 €",
      md: `\`\`\`sql
SELECT Bezeichnung, Verkaufspreis
FROM Artikel
WHERE Bezeichnung LIKE 'S%'
  AND Verkaufspreis BETWEEN 500 AND 1500
ORDER BY Verkaufspreis DESC;
\`\`\`

\`'S%'\` heißt „fängt mit S an, danach egal was“. \`'%bike%'\` würde „enthält irgendwo bike“ bedeuten.`,
    },
    {
      kind: "rule",
      title: "Doppelte entfernen, rechnen und umbenennen",
      md: `- \`SELECT DISTINCT Beruf FROM Angestellte\` zeigt jeden Beruf nur **einmal**.
- In SELECT darfst du rechnen: \`Gehalt * 12\`. Es gilt Punkt vor Strich, also Klammern setzen: \`(Gehalt - Abzuege) * 12\`.
- Mit \`AS\` gibst du einer Spalte einen neuen Namen (Alias): \`Gehalt * 12 AS Jahresgehalt\`. Nach diesem Namen darfst du auch sortieren.`,
    },
    {
      kind: "example",
      title: "Jahresgehalt berechnen",
      md: `\`\`\`sql
SELECT Nachname, Gehalt * 12 AS Jahresgehalt
FROM Angestellte
WHERE Beruf IN ('Ingenieur', 'Organisator')
ORDER BY Jahresgehalt DESC;
\`\`\``,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: `- \`WHERE Lieferdatum = NULL\` findet **nie** etwas. Richtig ist \`WHERE Lieferdatum IS NULL\`.
- \`AND\` wird vor \`OR\` ausgewertet. \`WHERE Ort = 'Köln' OR Ort = 'Bonn' AND Gehalt > 4000\` bedeutet etwas anderes als gedacht – setze Klammern: \`(Ort = 'Köln' OR Ort = 'Bonn') AND …\`
- Text ohne Anführungszeichen (\`WHERE Ort = Köln\`) hält SQL für einen Spaltennamen.
- \`DESC\` gilt nur für die Spalte direkt davor: \`ORDER BY Ort, Gehalt DESC\` sortiert den Ort aufsteigend.`,
    },
  ],

  "lesson-2": [
    {
      kind: "idea",
      title: "Worum geht es?",
      md: `Eine **Funktion** ist wie eine kleine Maschine: Du gibst einen Wert hinein und bekommst ein Ergebnis heraus.

\`UPPER('köln')\` ergibt \`'KÖLN'\`, \`ROUND(2.678, 1)\` ergibt \`2.7\`.

So kannst du Daten **umformen**, ohne sie in der Tabelle zu ändern: Namen zusammensetzen, Preise runden, aus einem Datum das Jahr holen. Funktionen lassen sich auch **verschachteln** – das Ergebnis der inneren Funktion geht in die äußere: \`UPPER(SUBSTRING(Nachname, 1, 3))\`.`,
    },
    {
      kind: "rule",
      title: "Textfunktionen",
      md: `- \`CONCAT(a, b, …)\` – hängt Texte zusammen: \`CONCAT(Vorname, ' ', Nachname)\`
- \`UPPER(text)\` / \`LOWER(text)\` – groß bzw. klein schreiben
- \`SUBSTRING(text, start, länge)\` – schneidet ein Stück heraus. Gezählt wird **ab 1**.
- \`CHAR_LENGTH(text)\` – Anzahl der Zeichen
- \`LENGTH(text)\` – Anzahl der **Bytes** (ein ä zählt dabei 2)`,
    },
    {
      kind: "example",
      title: "Name und Kürzel bilden",
      md: `\`\`\`sql
SELECT CONCAT(Vorname, ' ', Nachname) AS Name,
       UPPER(SUBSTRING(Ort, 1, 3)) AS Ortskuerzel
FROM Kunden
ORDER BY Name;
\`\`\`

Aus „Köln“ wird so das Kürzel „KÖL“.`,
    },
    {
      kind: "rule",
      title: "Zahlenfunktionen",
      md: `- \`ROUND(zahl, stellen)\` – kaufmännisch runden
- \`TRUNCATE(zahl, stellen)\` – einfach **abschneiden**, nie aufrunden
- \`/\` teilt mit Nachkommastellen: \`17 / 5\` ergibt \`3.4\`

\`\`\`sql
SELECT ROUND(2.678, 1) AS gerundet, TRUNCATE(2.678, 1) AS abgeschnitten, TRUNCATE(17 / 5, 0) AS ganze;
\`\`\`

Ergebnis: 2.7 · 2.6 · 3. Abschneiden brauchst du z. B. bei „Wie viele **volle** Kartons?“.`,
    },
    {
      kind: "rule",
      title: "Datumsfunktionen",
      md: `- \`YEAR(datum)\`, \`MONTH(datum)\`, \`DAY(datum)\` – Teil eines Datums als Zahl
- \`CURDATE()\` – das heutige Datum
- \`DATE_ADD(datum, INTERVAL 30 DAY)\` – rechnet Tage, Monate (\`MONTH\`) oder Jahre (\`YEAR\`) dazu
- \`DATEDIFF(datum1, datum2)\` – Abstand in Tagen (datum1 minus datum2)
- \`DATE_FORMAT(datum, '%d.%m.%Y')\` – deutsches Format, z. B. 05.03.2025`,
    },
    {
      kind: "example",
      title: "Lieferzeiten von Aufträgen",
      md: `\`\`\`sql
SELECT AuftragsNr,
       DATE_FORMAT(Bestelldatum, '%d.%m.%Y') AS Bestellt,
       DATEDIFF(Lieferdatum, Bestelldatum) AS Liefertage
FROM Auftraege
WHERE Lieferdatum IS NOT NULL
ORDER BY Liefertage DESC;
\`\`\``,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: `- Kein Leerzeichen zwischen Funktionsname und Klammer: \`ROUND (x, 2)\` kann einen Fehler geben.
- Einen Alias aus SELECT darfst du **nicht in WHERE** benutzen. Schreib dort die Funktion noch einmal: \`WHERE YEAR(Bestelldatum) = 2025\`.
- \`LENGTH\` zählt Bytes. Für die echte Zeichenzahl nimm \`CHAR_LENGTH\`.
- \`SUBSTRING(text, 0, 3)\` liefert einen leeren Text – die Zählung beginnt bei 1.`,
    },
  ],

  "lesson-3": [
    {
      kind: "idea",
      title: "Worum geht es?",
      md: `Bisher hat jede Zeile der Tabelle eine Zeile im Ergebnis ergeben. Jetzt **fasst du Zeilen zusammen**.

Stell dir vor, du sortierst alle Angestellten-Karteikarten auf **Stapel** – einen Stapel je Abteilung. Das macht \`GROUP BY Abt_Nr\`. Danach rechnest du für jeden Stapel **eine** Zahl aus: wie viele Karten (\`COUNT\`), die Summe der Gehälter (\`SUM\`), den Durchschnitt (\`AVG\`) …

Ergebnis: **eine Zeile pro Stapel**.`,
    },
    {
      kind: "rule",
      title: "Aggregatfunktionen",
      md: `- \`COUNT(*)\` – Anzahl der Zeilen
- \`COUNT(spalte)\` – Anzahl der Zeilen, in denen die Spalte **nicht NULL** ist
- \`COUNT(DISTINCT spalte)\` – Anzahl verschiedener Werte
- \`SUM(spalte)\`, \`AVG(spalte)\`, \`MIN(spalte)\`, \`MAX(spalte)\`

Ohne GROUP BY gilt die ganze Tabelle als **ein** Stapel:

\`\`\`sql
SELECT COUNT(*) AS Anzahl, ROUND(AVG(Gehalt), 2) AS Durchschnitt, MAX(Gehalt) AS Hoechstes
FROM Angestellte;
\`\`\``,
    },
    {
      kind: "rule",
      title: "GROUP BY",
      md: `\`\`\`sql
SELECT Beruf, COUNT(*) AS Anzahl
FROM Angestellte
GROUP BY Beruf
ORDER BY Anzahl DESC;
\`\`\`

**Goldene Regel:** Jede Spalte in SELECT steht entweder in **GROUP BY** oder **in einer Aggregatfunktion**. \`SELECT Beruf, Nachname … GROUP BY Beruf\` ergibt keinen Sinn – welcher Nachname vom Stapel sollte angezeigt werden?`,
    },
    {
      kind: "rule",
      title: "WHERE oder HAVING?",
      md: `- **WHERE** filtert **einzelne Zeilen**, bevor die Stapel gebildet werden.
- **HAVING** filtert **ganze Stapel**, nachdem gerechnet wurde. Nur hier darfst du Aggregatfunktionen in eine Bedingung schreiben.

Die Reihenfolge ist fest: \`SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY …\``,
    },
    {
      kind: "example",
      title: "Berufe mit mindestens zwei Personen, ohne Schreibkräfte",
      md: `\`\`\`sql
SELECT Beruf, COUNT(*) AS Anzahl, MIN(Gehalt) AS Niedrigstes
FROM Angestellte
WHERE Beruf <> 'Schreibkraft'
GROUP BY Beruf
HAVING COUNT(*) >= 2
ORDER BY Anzahl DESC, Beruf;
\`\`\`

Erst wirft WHERE die Schreibkräfte raus, dann wird nach Beruf gestapelt, dann wirft HAVING alle Stapel mit nur einer Person weg.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: `- \`WHERE COUNT(*) > 2\` geht nicht – Bedingungen mit Aggregaten gehören in **HAVING**.
- Eine Spalte in SELECT, die weder gruppiert noch aggregiert ist (siehe goldene Regel).
- \`COUNT(*)\` zählt auch Zeilen mit leeren Feldern, \`COUNT(spalte)\` nicht.
- \`AVG\` ignoriert NULL-Werte – sie zählen nicht als 0.`,
    },
  ],

  "lesson-4": [
    {
      kind: "idea",
      title: "Worum geht es?",
      md: `In einer guten Datenbank steht jede Information **nur einmal**. Ein Auftrag speichert deshalb nicht den Kundennamen, sondern nur die **Kundennummer**. Der Name steht in der Kundentabelle.

Ein **Join** klebt die Zeilen zweier Tabellen über diese gemeinsame Nummer zusammen. Kleines Beispiel (ausgedachte Daten):

\`\`\`
Kunden              Auftraege
Kun_Nr  Nachname    AuftragsNr  Kun_Nr
1       Arndt       101         1
2       Berg        102         1

Ergebnis von Kunden JOIN Auftraege ON Kun_Nr = Kun_Nr:
AuftragsNr  Nachname
101         Arndt
102         Arndt
\`\`\`

Berg hat keinen Auftrag, deshalb fehlt er beim (INNER) JOIN. Wie man ihn trotzdem bekommt, lernst du mit dem LEFT JOIN.`,
    },
    {
      kind: "rule",
      title: "Aufbau eines Joins",
      md: `\`\`\`text
SELECT a.Spalte, b.Spalte
FROM TabelleA a
JOIN TabelleB b ON a.Schluessel = b.Schluessel;
\`\`\`

- \`a\` und \`b\` sind **Tabellenaliase** – Abkürzungen, damit du nicht immer den ganzen Namen schreiben musst.
- \`ON\` sagt, **welche Spalten zusammenpassen** – meist Fremdschlüssel = Primärschlüssel (im Schema mit Schlüsselsymbol).
- \`JOIN\` und \`INNER JOIN\` bedeuten dasselbe.
- Gibt es eine Spalte in beiden Tabellen (z. B. \`Ort\`), musst du sagen, welche gemeint ist: \`ab.Ort\`.`,
    },
    {
      kind: "example",
      title: "Angestellte mit Abteilungsname",
      md: `\`\`\`sql
SELECT an.Nachname, an.Beruf, ab.Name AS Abteilung
FROM Angestellte an
JOIN Abteilungen ab ON an.Abt_Nr = ab.Abt_Nr
ORDER BY Abteilung, an.Nachname;
\`\`\``,
    },
    {
      kind: "rule",
      title: "Mehr als zwei Tabellen",
      md: `Du hängst einfach weitere JOINs an – **jeder** mit seinem eigenen ON. Oft liegt dazwischen eine **Verbindungstabelle**: \`Lagerbestand\` verbindet Lager und Artikel, \`Auftragspositionen\` verbindet Aufträge und Artikel.

\`\`\`sql
SELECT l.Bezeichnung AS Lager, ar.Bezeichnung AS Artikel, lb.Bestand
FROM Lager l
JOIN Lagerbestand lb ON l.LaNr = lb.LaNr
JOIN Artikel ar ON lb.Art_Nr = ar.Art_Nr
ORDER BY Lager, Artikel;
\`\`\`

Join und GROUP BY lassen sich kombinieren: erst zusammenkleben, dann stapeln.`,
    },
    {
      kind: "rule",
      title: "LEFT JOIN und Self Join",
      md: `- \`LEFT JOIN\` behält **alle Zeilen der linken Tabelle**. Fehlt rechts ein Partner, stehen dort NULL-Werte. (Mehr dazu in Lektion 5.)
- **Self Join:** Dieselbe Tabelle kommt **zweimal** vor, mit zwei verschiedenen Aliasen. Beispiel: Die Abteilungsleitung ist selbst ein Angestellter.

\`\`\`sql
SELECT ab.Name AS Abteilung, le.Nachname AS Leitung, an.Nachname AS Mitarbeiter
FROM Angestellte an
JOIN Abteilungen ab ON an.Abt_Nr = ab.Abt_Nr
JOIN Angestellte le ON ab.Leiter = le.Ang_Nr
ORDER BY Abteilung, Mitarbeiter;
\`\`\`

\`an\` ist „der Mitarbeiter“, \`le\` ist „seine Leitung“ – dieselbe Tabelle in zwei Rollen.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: `- **ON vergessen:** Dann wird jede Zeile mit jeder kombiniert – aus 10 × 25 Zeilen werden 250 sinnlose Zeilen.
- **„Column 'Ort' is ambiguous“:** Die Spalte gibt es in beiden Tabellen. Schreib den Alias davor.
- Falsche Spalten im ON verbunden (z. B. \`Kun_Nr = AuftragsNr\`) – das gibt keinen Fehler, aber falsche Daten.
- Bei GROUP BY mit Namen besser auch die Nummer gruppieren (\`GROUP BY l.LaNr, l.Bezeichnung\`), falls zwei Dinge gleich heißen.`,
    },
  ],

  "lesson-5": [
    {
      kind: "idea",
      title: "Worum geht es?",
      md: `Ein normaler (INNER) JOIN zeigt nur **Paare**. Manchmal sind aber gerade die **ohne Partner** spannend: Kunden ohne Auftrag, Artikel ohne Lager, Teile ohne Lieferant.

Ein **LEFT JOIN** heißt: „**Alle** von links – und rechts dazu, was passt. Passt nichts, bleibt rechts **leer** (NULL).“

\`\`\`
Kunden LEFT JOIN Auftraege (ausgedachte Daten):
Nachname  AuftragsNr
Arndt     101
Arndt     102
Berg      NULL      ← Berg bleibt drin, ohne Auftrag
\`\`\``,
    },
    {
      kind: "rule",
      title: "LEFT und RIGHT JOIN",
      md: `- \`A LEFT JOIN B\` – alle Zeilen aus **A** bleiben.
- \`A RIGHT JOIN B\` – alle Zeilen aus **B** bleiben.
- \`A LEFT JOIN B\` ist dasselbe wie \`B RIGHT JOIN A\`. Entscheidend ist, **welche Tabelle vollständig bleiben soll**.

**Zeilen ohne Partner finden:** Nach dem LEFT JOIN auf NULL in der rechten Tabelle prüfen.`,
    },
    {
      kind: "example",
      title: "Angestellte, die nie einen Vorgang bearbeitet haben",
      md: `\`\`\`sql
SELECT an.Ang_Nr, an.Nachname
FROM Angestellte an
LEFT JOIN Auftraege au ON an.Ang_Nr = au.Ang_Nr
WHERE au.AuftragsNr IS NULL
ORDER BY an.Ang_Nr;
\`\`\`

Prüfe eine Spalte der rechten Tabelle, die sonst **nie** leer ist – am besten ihren Schlüssel.`,
    },
    {
      kind: "rule",
      title: "Bedingung in ON oder in WHERE?",
      md: `- **WHERE** wird **nach** dem Join ausgeführt. Eine Bedingung auf die rechte Tabelle (z. B. \`au.Auftrags_Typ = 'Angebot'\`) wirft dort die NULL-Zeilen wieder raus – der LEFT JOIN wird heimlich zum INNER JOIN.
- Steht die Bedingung im **ON**, sucht der Join nur passende Partner – Zeilen ohne Partner **bleiben** erhalten.

Faustregel: Bedingungen für die **linke** Tabelle in WHERE, für die **rechte** in ON.`,
    },
    {
      kind: "rule",
      title: "Zählen und Lücken füllen",
      md: `- \`COUNT(*)\` zählt die NULL-Zeile eines Kunden ohne Auftrag als **1**. \`COUNT(au.AuftragsNr)\` zählt richtig **0**.
- \`COALESCE(wert, ersatz)\` liefert den ersten Wert, der nicht NULL ist: \`COALESCE(SUM(x), 0)\` macht aus „nichts“ eine 0.

\`\`\`sql
SELECT an.Nachname, COUNT(au.AuftragsNr) AS Vorgaenge
FROM Angestellte an
LEFT JOIN Auftraege au ON an.Ang_Nr = au.Ang_Nr
GROUP BY an.Ang_Nr, an.Nachname
ORDER BY Vorgaenge DESC, an.Nachname;
\`\`\``,
    },
    {
      kind: "rule",
      title: "FULL OUTER JOIN mit UNION",
      md: `Ein FULL OUTER JOIN behält **beide Seiten** vollständig. MySQL kennt ihn nicht – man baut ihn aus zwei Teilen:

\`\`\`sql
SELECT l.Ort, l.Bezeichnung AS Lager, ab.Name AS Abteilung
FROM Lager l LEFT JOIN Abteilungen ab ON l.Ort = ab.Ort
UNION
SELECT ab.Ort, l.Bezeichnung, ab.Name
FROM Lager l RIGHT JOIN Abteilungen ab ON l.Ort = ab.Ort;
\`\`\`

- \`UNION\` hängt zwei Ergebnisse untereinander und **entfernt doppelte Zeilen**. \`UNION ALL\` lässt Doppelte stehen.
- Beide Teile brauchen **gleich viele Spalten** in passender Reihenfolge. Die Spaltennamen kommen aus dem ersten Teil.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: `- Bedingung auf die rechte Tabelle in WHERE statt in ON (siehe oben).
- \`COUNT(*)\` statt \`COUNT(spalte)\` – Zeilen ohne Partner zählen dann als 1.
- Bei mehreren Joins hintereinander: Ein einziger INNER JOIN in der Kette wirft die Zeilen ohne Partner wieder raus. Dann **alle** als LEFT JOIN schreiben.
- Beim FULL OUTER JOIN im zweiten Teil die Spalten aus der falschen Tabelle nehmen – dort sind sie NULL.`,
    },
  ],

  "lesson-6": [
    {
      kind: "idea",
      title: "Worum geht es?",
      md: `Manche Fragen kann man nicht in einem Schritt beantworten. „Wer verdient **mehr als der Durchschnitt**?“ – dafür musst du **erst** den Durchschnitt kennen und **dann** vergleichen.

Eine **Unterabfrage** ist eine Abfrage in Klammern **innerhalb** einer anderen Abfrage. Sie wird zuerst ausgeführt, ihr Ergebnis wird dann in die äußere Abfrage eingesetzt – wie ein Zwischenergebnis beim Rechnen.

Tipp: Schreib und teste die **innere Abfrage zuerst allein**. Wenn sie stimmt, setzt du sie in Klammern ein.`,
    },
    {
      kind: "rule",
      title: "Drei Arten von Unterabfragen",
      md: `Was eine Unterabfrage liefert, bestimmt, **wo** und **wie** du sie benutzt:

- **Ein einzelner Wert** (eine Zeile, eine Spalte) → in WHERE mit \`=\`, \`<\`, \`>\` … oder als Spalte in SELECT
- **Eine Liste** (eine Spalte, mehrere Zeilen) → in WHERE mit \`IN\`, \`NOT IN\`, \`ANY\`, \`ALL\`
- **Eine ganze Tabelle** → in FROM, dann **mit Aliasnamen**: \`FROM (SELECT …) x\``,
    },
    {
      kind: "example",
      title: "Ein Wert: mehr als der Durchschnitt",
      md: `\`\`\`sql
SELECT Nachname, Gehalt
FROM Angestellte
WHERE Gehalt > (SELECT AVG(Gehalt) FROM Angestellte)
ORDER BY Gehalt DESC;
\`\`\`

Die Klammer liefert genau **eine Zahl** (gerade etwa 4 741). Danach steht da sinngemäß nur noch \`WHERE Gehalt > 4741.2\`.`,
    },
    {
      kind: "example",
      title: "Eine Liste: Kunden mit einem Angebot",
      md: `\`\`\`sql
SELECT Kun_Nr, Nachname
FROM Kunden
WHERE Kun_Nr IN (SELECT Kun_Nr FROM Auftraege WHERE Auftrags_Typ = 'Angebot')
ORDER BY Kun_Nr;
\`\`\`

Die Klammer liefert eine **Liste** von Kundennummern. \`IN\` prüft: Steht die Nummer in der Liste? Mit \`NOT IN\` bekommst du genau die anderen Kunden.`,
    },
    {
      kind: "rule",
      title: "ANY und ALL",
      md: `Für Vergleiche mit einer **Liste**:

- \`> ANY (…)\` – größer als **mindestens einer** der Werte (also größer als der kleinste)
- \`> ALL (…)\` – größer als **jeder** Wert (also größer als der größte)
- \`= ANY (…)\` bedeutet dasselbe wie \`IN (…)\`

\`\`\`sql
SELECT Nachname, Beruf, Gehalt
FROM Angestellte
WHERE Gehalt > ALL (SELECT Gehalt FROM Angestellte WHERE Beruf = 'Ingenieur')
ORDER BY Gehalt;
\`\`\`

„Wer verdient mehr als **alle** Ingenieure?“`,
    },
    {
      kind: "example",
      title: "Eine Tabelle in FROM",
      md: `Zwei Aggregate lassen sich nicht verschachteln (\`MAX(SUM(…))\` geht nicht). Mit einer Unterabfrage in FROM rechnest du in zwei Stufen:

\`\`\`sql
SELECT MAX(s.Summe) AS Hoechste_Gehaltssumme
FROM (
  SELECT Abt_Nr, SUM(Gehalt) AS Summe
  FROM Angestellte
  GROUP BY Abt_Nr
) s;
\`\`\`

Die innere Abfrage ergibt eine kleine Tabelle „eine Zeile je Abteilung“. Die äußere Abfrage arbeitet damit wie mit einer echten Tabelle \`s\`.`,
    },
    {
      kind: "rule",
      title: "Korrelierte Unterabfrage",
      md: `Normalerweise läuft die Unterabfrage **einmal**. Eine **korrelierte** Unterabfrage benutzt eine Spalte der äußeren Abfrage und läuft deshalb **für jede Zeile neu**:

\`\`\`sql
SELECT a.Nachname, a.Gehalt, a.Abt_Nr
FROM Angestellte a
WHERE a.Gehalt = (SELECT MAX(b.Gehalt) FROM Angestellte b WHERE b.Abt_Nr = a.Abt_Nr)
ORDER BY a.Abt_Nr;
\`\`\`

„Wer verdient **in seiner eigenen Abteilung** am meisten?“ – für jeden Angestellten \`a\` wird das Maximum seiner Abteilung gesucht.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: `- **NULL in der Liste:** Steht bei \`NOT IN\` oder \`ALL\` auch nur ein NULL in der Liste, kommt **gar nichts** heraus. Filtere in der Unterabfrage mit \`WHERE spalte IS NOT NULL\`.
- **„Subquery returns more than 1 row“:** Du vergleichst mit \`=\`, die Klammer liefert aber eine Liste. Nimm \`IN\` oder sorge dafür, dass nur ein Wert herauskommt.
- \`WHERE Gehalt = MAX(Gehalt)\` geht nicht – das Maximum muss in einer Unterabfrage berechnet werden.
- Eine Unterabfrage in FROM ohne Alias gibt einen Fehler.`,
    },
  ],
  "lesson-7": [
    {
      kind: "idea",
      title: "Worum geht es?",
      md: `Hier kommt alles zusammen. Die Abfragen sind lang – aber keine ist schwer, wenn man sie **in Stücken** baut, wie ein Haus aus Bausteinen:

- Erst überlegen: **Welche Zahlen** brauche ich, und **aus welchen Tabellen** kommen sie?
- Jede Zahl erst **allein** ausrechnen und ausführen.
- Erst wenn jedes Stück stimmt, die Stücke mit Joins oder Unterabfragen zusammensetzen.

Nach jedem Schritt auf **Ausführen** drücken und das Zwischenergebnis ansehen – nicht alles auf einmal schreiben.`,
    },
    {
      kind: "rule",
      title: "Die gefährlichste Falle: doppelt gezählt",
      md: `Hängt man an eine Tabelle **zwei** andere Tabellen, die jeweils mehrere passende Zeilen haben, wird **jede mit jeder** kombiniert.

Ein Artikel mit 3 Auftragspositionen und 2 Lagerplätzen ergibt nach beiden Joins **3 × 2 = 6 Zeilen**. \`SUM(Menge)\` zählt dann jede Menge doppelt, \`SUM(Bestand)\` jeden Bestand dreifach – ohne Fehlermeldung.

**Abhilfe:** Jede Seite **vorher** in einer Unterabfrage in FROM zusammenfassen (eine Zeile je Artikel) und erst dann verbinden.`,
    },
    {
      kind: "example",
      title: "Zwei Kennzahlen sauber getrennt",
      md: `\`\`\`sql
SELECT ab.Name, m.Anzahl, v.Vorgaenge
FROM Abteilungen ab
LEFT JOIN (SELECT Abt_Nr, COUNT(*) AS Anzahl FROM Angestellte GROUP BY Abt_Nr) m ON m.Abt_Nr = ab.Abt_Nr
LEFT JOIN (
  SELECT an.Abt_Nr, COUNT(*) AS Vorgaenge
  FROM Auftraege au JOIN Angestellte an ON au.Ang_Nr = an.Ang_Nr
  GROUP BY an.Abt_Nr
) v ON v.Abt_Nr = ab.Abt_Nr
ORDER BY ab.Name;
\`\`\`

Jede Unterabfrage liefert **eine Zeile je Abteilung** – deshalb kann beim Verbinden nichts doppelt gezählt werden.`,
    },
    {
      kind: "rule",
      title: "Fallunterscheidung mit CASE",
      md: `\`CASE\` ist das „wenn – dann – sonst“ von SQL. Es liefert je Zeile einen Wert:

\`\`\`sql
SELECT Nachname, Gehalt,
       CASE WHEN Gehalt >= 5000 THEN 'hoch'
            WHEN Gehalt >= 3000 THEN 'mittel'
            ELSE 'niedrig' END AS Stufe
FROM Angestellte
ORDER BY Gehalt DESC;
\`\`\`

Die Bedingungen werden **von oben nach unten** geprüft, die erste zutreffende gewinnt. \`END\` nicht vergessen.`,
    },
    {
      kind: "rule",
      title: "Anteile in Prozent",
      md: `Ein Anteil ist **Teil × 100 / Ganzes**. Das Ganze ist meist **eine** Zahl über alle Zeilen – also eine Unterabfrage:

\`\`\`sql
SELECT Beruf, COUNT(*) AS Anzahl,
       ROUND(COUNT(*) * 100 / (SELECT COUNT(*) FROM Angestellte), 1) AS Prozent
FROM Angestellte
GROUP BY Beruf
ORDER BY Anzahl DESC, Beruf;
\`\`\``,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: `- **Doppelt gezählt** (siehe oben): Summen sind plötzlich zu groß, \`COUNT(*)\` zählt Positionen statt Aufträge. Hilft: Unterabfrage in FROM oder \`COUNT(DISTINCT …)\`.
- Ein **INNER JOIN** irgendwo in einer Kette von LEFT JOINs wirft die Zeilen ohne Partner wieder raus.
- Bedingungen wie „nur Aufträge“ müssen in **jeder** Teilabfrage stehen, die Aufträge auswertet – auch in der Unterabfrage für das Ganze.
- NULL aus LEFT JOINs mit \`COALESCE\` ersetzen, **bevor** man damit rechnet oder vergleicht.`,
    },
  ],
  "probe-bus": [
    {
      kind: "idea",
      title: "Die Datenbank Busunternehmen",
      md: `Ein Busunternehmen speichert seine **Fahrer**, **Busse**, **Fahrtziele**, **Fahrten** und **Wartungen**. Die Fahrt ist der Mittelpunkt: Sie verweist auf den Bus, den Fahrer und das Ziel.

\`\`\`text
fahrer    (fahrerid, name, vorname, plz, wohnort, strasse, gehalt, telefon)
bus       (kennzeichen, anschaffungspreis, erstzulassung, hersteller, anz_plaetze)
fahrtziel (zielid, fahrtziel, fahrtzeit)
fahrt     (fahrtid, abfahrtszeit, gebuchte_plaetze, kennzeichen → bus,
           fahrerid → fahrer, zielid → fahrtziel)
wartung   (kennzeichen → bus, gewartet_am, gewartet_von, maengel, kosten)
\`\`\`

Alle Daten siehst du unten im Reiter „Tabellen & Schema“. Wie in der echten Klausur gilt: **Die Prüfung läuft zusätzlich auf verborgenen Daten.** Werte wie IDs, das Minimum oder den Durchschnitt nicht ablesen und eintippen – die Abfrage muss sie selbst ermitteln.`,
    },
    {
      kind: "rule",
      title: "Checkliste für jede Aufgabe",
      md: `1. **Welche Spalten** will die Aufgabe sehen? Die Namen stehen unter „Erwartete Ausgabespalten“ – fehlende Namen gibst du mit \`AS\` vor.
2. **Welche Tabellen** brauche ich? Stehen die Spalten in verschiedenen Tabellen, verbindest du sie mit \`JOIN … ON\` über den Fremdschlüssel.
3. **Welche Zeilen?** Bedingungen auf einzelne Zeilen in \`WHERE\`, auf Gruppen (\`COUNT\`, \`SUM\` …) in \`HAVING\`.
4. Steht **„je“ oder „pro“** in der Aufgabe, brauchst du \`GROUP BY\`.
5. **Kommt etwas doppelt** vor, wo es nur einmal stehen soll? Dann \`DISTINCT\`.

Nützliche Funktionen: \`CONCAT(a, b)\`, \`LEFT(text, n)\`, \`UPPER(text)\`, \`ROUND(zahl, n)\`, \`DATE(zeitpunkt)\`, \`DATEDIFF(spaeter, frueher)\`.`,
    },
    {
      kind: "pitfall",
      title: "Typische Klausurfallen",
      md: `- **NULL** prüfst du mit \`IS NULL\`, nie mit \`= NULL\`.
- **\`NOT IN\` mit NULL**: Enthält die Liste der Unterabfrage ein NULL, liefert \`NOT IN\` keine einzige Zeile. Fahrt 733 hat keinen Fahrer – also \`WHERE fahrerid IS NOT NULL\` in die Unterabfrage.
- **Datum und Uhrzeit**: \`abfahrtszeit = '2011-04-19'\` trifft nur 00:00 Uhr. Mit \`DATE(abfahrtszeit)\` vergleichst du den ganzen Tag.
- **\`LIKE 'SU%'\`** heißt „beginnt mit SU“, \`'%SU%'\` heißt „enthält SU irgendwo“.
- **Kleinster Wert**: \`ORDER BY … LIMIT 1\` zeigt bei Gleichstand nur eine Zeile – \`= (SELECT MIN(…))\` zeigt alle.`,
    },
  ],
  "probe-bus-bonus": [
    {
      kind: "idea",
      title: "Für alle, die schon fertig sind",
      md: `Diese Aufgaben gehen über die Probeklausur hinaus. Sie laufen auf derselben Datenbank Busunternehmen und kombinieren mehrere Techniken in einer Abfrage – so, wie es in der Praxis oft vorkommt.`,
    },
    {
      kind: "rule",
      title: "Neue Werkzeuge",
      md: `- \`DATE_ADD(zeitpunkt, INTERVAL n HOUR)\` rechnet mit Datum und Uhrzeit (auch \`MINUTE\`, \`DAY\`, \`MONTH\`).
- **Mehrere LEFT JOINs**: Soll eine Zeile auch ohne Partner erscheinen, muss **jeder** Join in der Kette ein LEFT JOIN sein.
- **\`COUNT(spalte)\`** zählt nur Werte, die nicht NULL sind – \`COUNT(*)\` zählt jede Zeile.
- **Unterabfrage in FROM**: Erst in einer kleinen Abfrage zählen oder summieren, dann das Ergebnis wie eine Tabelle anhängen.
- **Korrelierte Unterabfrage**: Die innere Abfrage bezieht sich auf die äußere Zeile (z. B. „derselbe Tag wie die äußere Fahrt“).
- **Self-Join**: Eine Tabelle zweimal mit verschiedenen Aliasen, z. B. \`fahrer a JOIN fahrer b\`.`,
    },
    {
      kind: "pitfall",
      title: "Vorsicht, doppelt gezählt",
      md: `Verbindest du eine Tabelle mit einer anderen, in der es **mehrere passende Zeilen** gibt, vervielfacht sich jede Zeile. \`COUNT(*)\` und \`AVG(...)\` liefern dann falsche Werte. Zähle die zweite Tabelle vorher in einer Unterabfrage, dann gibt es wieder genau eine Zeile je Datensatz.`,
    },
  ],
};
