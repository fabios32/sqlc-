# Übungsplattform SQL, C#, Mathe, ELT & RST

Interaktive Übungsplattform im Browser mit vier Bereichen, die auf der Startseite ausgewählt werden:
- **SQL** (`/sql`): Abfragen laufen gegen eine echte MySQL-Datenbank (ByceDB), das Ergebnis wird automatisch geprüft.
- **C#** (`/csharp`): objektorientierte Programmierung. Der Code wird mit dem echten C#-Compiler (Roslyn) übersetzt, ausgeführt und mit verborgenen Tests geprüft.
- **Mathe** (`/mathe`): Exponentialfunktionen und Logarithmen. Jede Lektion beginnt mit einer Erklärung in einfachen Worten, Regeln, Beispielen, typischen Fehlern und Graphen zum Ausprobieren (Schieberegler, wie in GeoGebra). Einige Aufgaben werden gezeichnet: Punkte ins Koordinatensystem setzen oder Regler einstellen. Geprüft wird direkt im Browser.
- **ELT** (`/elt`): Elektrotechnik, Energieversorgung (Lernsituation NEXUS). Erklärungen mit Diagrammen (Bierglas, Leistungsdreieck, LS-Kennlinie, Summenstromwandler, Körperstrom-Zonen) und Rechenaufgaben. Läuft mit derselben Technik wie Mathe, geprüft wird im Browser.

In beiden Editoren werden Fehler schon beim Tippen **rot unterstrichen**, fragwürdiger Code gelb (siehe „Fehlermarkierungen“).

### SQL-Lektionen

Enthalten sind die Lektionen 1 bis 7 (Lektion 1–5 mit je 8 Aufgaben, Lektion 6 mit 9, Lektion 7 mit 4 langen Abschlussaufgaben) sowie die **Probeklausur Busunternehmen** (21 Aufgaben, 70 Punkte) mit 6 **Bonusaufgaben** für die Schnellen. Die Probeklausur läuft auf einer eigenen Datenbank (`db/busunternehmen.sql`, verborgene Prüfdaten in `db/busunternehmen_pruef.sql`); welche Datenbank eine Lektion nutzt, legt der dritte Parameter von `defineTasks` fest. Die Aufgabentexte sind bewusst knapp wie in einer Klassenarbeit; die Themen-Schildchen erscheinen erst nach dem Lösen. In Lektion 4–6 sind je drei eigene Aufgaben mit festen IDs (`id: "lesson-4-task-9"` …) dazugekommen – eine neue Aufgabe bekommt nie die ID einer gelöschten, damit der gespeicherte Fortschritt passt.

| Lektion | Thema | Inhalte |
| --- | --- | --- |
| 1 | SQL-Grundlagen | SELECT, WHERE, DISTINCT, Aliase, ORDER BY, IN, BETWEEN, LIKE, IS NULL, Rechnen |
| 2 | Funktionen | Text-, Zahl- und Datumsfunktionen (CONCAT, ROUND, TRUNCATE, DATE_FORMAT, DATE_ADD …) |
| 3 | Gruppierung | COUNT, SUM, AVG, MIN, MAX, GROUP BY, HAVING |
| 4 | Joins | INNER JOIN über mehrere Tabellen, gleiche Spaltennamen, Self Join |
| 5 | Outer Joins | LEFT/RIGHT JOIN, Zeilen ohne Partner (IS NULL), ON vs. WHERE, COUNT(spalte), COALESCE, FULL OUTER JOIN mit UNION |
| 6 | Unterabfragen | Unterabfrage als Wert, Werteliste (IN, NOT IN, ANY, ALL) und Tabelle in FROM, korreliert, in HAVING, NULL in Wertelisten |
| 7 | Komplexe Abfragen | Lange Abfragen: Kundenranking mit Prozentanteil, Abteilungsreport, Preisvergleich, Lagerreichweite (CASE, Doppelzählung vermeiden) |

Jede SQL- und C#-Lektion beginnt wie in Mathe mit einer **Erklärseite** (Einfach erklärt, Merke, Beispiel, Vorsicht). Die Texte stehen in `src/lib/theory/sql.ts` und `src/lib/theory/csharp.ts`; `tests/theory.test.ts` prüft, dass jede Lektion eine hat und jedes SQL-Beispiel auf der ByceDB läuft.

### C#-Lektionen

Die Bezeichnungen folgen dem Unterricht. Zu OOP 2 liegt kein Material vor, deshalb gibt es diese Lektion nicht.

| Lektion | Thema | Inhalte |
| --- | --- | --- |
| OOP 1 | Objekte, Attribute, Klassen | `class`, öffentliche Attribute, `new`, Listen von Objekten, Programmierrichtlinien |
| OOP 3 | Datenkapselung / Eigenschaften | `private`, `get`/`set`, `value`, Prüfungen im `set`, berechnete Eigenschaften, Ausnahmen |
| OOP 4 | Konstruktoren | Konstruktor, Überladung, `this`, `: this(…)`, kein Standardkonstruktor |
| OOP 5 | Methoden | Methoden mit Parametern und Rückgabewerten (z. B. `bool` als Erfolgsmeldung) |
| OOP 6 | Übung Spielfigur | Klasse aus UML-Diagramm und fachlichen Regeln umsetzen: Attribute, Eigenschaften mit Prüfung, überladene Konstruktoren, Methoden |
| Dateien | Klassen in eigenen Dateien | Program.cs plus eine Datei pro Klasse: Klasse auslagern, mehrere Klassen, die sich gegenseitig nutzen, Fehlersuche über zwei Dateien |

Aufgaben, die im Unterricht mit Windows Forms gelöst werden, sind als Konsolenprogramm bzw. als Klassen umgesetzt, die automatisch getestet werden.

### Mathe-Lektionen

Passend zur Checkliste der 2. Klassenarbeit (Exponentialfunktionen). Die Aufgaben sind eigene Aufgaben im Stil des Unterrichts, nicht aus dem Schulbuch abgeschrieben.

| Lektion | Thema | Inhalte |
| --- | --- | --- |
| M1 | Potenzen und Wurzeln | Potenzgesetze, negative und rationale Exponenten |
| M2 | Lineares und exponentielles Wachstum | Differenzen/Quotienten in Tabellen, Wachstumsfaktor aus Prozent, Funktionsterm aufstellen |
| M3 | Exponentialfunktionen | f(x) = a · qˣ, Einfluss von a und q, Spiegelung, Term aus Graph und aus zwei Punkten |
| M4 | e-Funktion und Transformationen | eulersche Zahl, Verschieben, Strecken, Spiegeln, Asymptote, y-Achsenabschnitt |
| M5 | Logarithmen | Definition, ln und lg, Logarithmusgesetze, Basiswechsel, Ablesen am Graphen |
| M6 | Exponentialgleichungen | Exponentenvergleich, Logarithmieren, e-Gleichungen, Substitution, unlösbare Gleichungen |
| M7 | Wachstum und Zerfall | Zinsen, Bestände, Verdopplungs- und Halbwertszeit, Wachstumskonstante k = ln(q) |

### ELT-Lektionen

Nach den sechs Themen des Lernpfads „Fit für die Klausur“. Eigene Aufgaben im Stil des Unterrichts; E7 enthält die kurzen Aufgaben des Lernpfads.

| Lektion | Thema | Inhalte |
| --- | --- | --- |
| E1 | Leistungsarten | P, Q, S, cos φ, Bierglas-Modell, Leistungsdreieck |
| E2 | Leistung berechnen | Rechenschema S → Q → I, Rückwärtsrechnen, Gesamtlast, Kapazität des Hausanschlusses |
| E3 | Plan und Schutzorgane | Weg des Stroms, Bestandsplan lesen, Stromkreise auf L1–L3 verteilen |
| E4 | Leitungsschutzschalter und Kennlinie | Aufdruck, Bimetall und Spule, Kennlinie ablesen, B/C/D, Einschaltströme |
| E5 | Fehlerstromschutzschalter (RCD) | Summenstromwandler, Differenzstrom, Prüftaste, Typen A/F/B, Ableitströme |
| E6 | Gefahren des Stroms | Körperwiderstand, Körperstrom, Zonen-Diagramm, fünf Sicherheitsregeln, Stromunfall, TN-S |
| E7 | Fit für die Klausur | gemischte Kurzaufgaben aus allen Themen mit Selbstcheck |

### RST-Lektionen

Rechner- und Systemtechnik nach den OneNote-Abschnitten „Grundlagen PC“ und „PC-Kundenservice“ (Fall Hueske, ByteBude).

| Lektion | Thema | Inhalte |
| --- | --- | --- |
| R1 | PC-Komponenten | Bauteile und Kennwerte, RAM/SSD/HDD, EVA-Prinzip |
| R2 | Passt alles zusammen? | Kennwerte paarweise vergleichen, Fall Hueske, Ersatzteile aus dem Katalog |
| R3 | PC-Kundenservice | Widerruf, Gewährleistung, Garantie, Antwortmail, Bedarfsanalyse |
| R4 | PC zusammenstellen und bauen | Teile nach Wunsch und Budget aus dem Katalog wählen, Einbaureihenfolge |

Die Zonen- und Kennlinien-Antworten werden in `tests/elt-lessons.test.ts` gegen das Rechenmodell in `src/lib/elt/physics.ts` geprüft.

**Antworten eingeben:** Zahlen mit Komma oder Punkt; Rechenausdrücke sind erlaubt (`1/8`, `2^-3`, `ln(5)/ln(2)`, `log_2(8)`, `sqrt(2)`, `root(3; 8)`, `e`, `π`). Funktionsterme werden durch Einsetzen mehrerer Werte geprüft, daher zählt jede gleichwertige Schreibweise. Mehrere Lösungen werden mit Semikolon getrennt, „keine“ steht für eine leere Lösungsmenge. Unter jedem Feld zeigt eine Vorschau, wie die Eingabe verstanden wird.

## Starten

Voraussetzungen:
- Node.js 20 oder neuer.
- MySQL Server 8 ist installiert. Gebraucht wird nur das Programm `mysqld`; ein laufender MySQL-Dienst wird nicht verändert.
- Für den C#-Bereich: das [.NET-SDK 10](https://dotnet.microsoft.com/download). Ohne SDK funktioniert der SQL-Bereich trotzdem; der C#-Bereich meldet dann, dass die Umgebung fehlt.

```powershell
npm install
npm run db:setup
npm run dev
```

Danach öffnen Sie http://localhost:3000.

`npm run dev` startet die Datenbank bei Bedarf selbst (`db.mjs ensure`) und baut den C#-Dienst, falls er fehlt oder sich seine Quelltexte geändert haben (`scripts/csharp-runner.mjs`). `db:setup` ist nur beim ersten Mal nötig.

| Befehl | Wirkung |
| --- | --- |
| `npm run csharp:build` | C#-Dienst neu bauen (`csharp-runner/`, `dotnet build -c Release`) |
| `npm run csharp:selftest` | Kurzer Selbsttest des C#-Dienstes (Ausführen, Prüfen, Sperren, Zeitlimit) |

### Die lokale Datenbank

`scripts/db.mjs` verwaltet eine **eigene MySQL-Instanz nur für dieses Projekt**:
- Port 3399, nur `127.0.0.1`.
- Eigenes Datenverzeichnis:
  - `.mysql/` im Projekt.
  - `%LOCALAPPDATA%\sqltrainer-mysql`, wenn der Projektpfad Umlaute enthält, die `mysqld` nicht verarbeiten kann.
  - Mit `MYSQL_DIR` lässt sich das Verzeichnis selbst festlegen.
- Wird `mysqld` nicht gefunden, setzen Sie `MYSQLD_PATH`.
- Zugangsdaten mit Zufallspasswörtern stehen in `.env.local`. Die Datei wird automatisch erzeugt und nicht eingecheckt.

| Befehl | Wirkung |
| --- | --- |
| `npm run db:setup` | Instanz anlegen, starten, Datenbanken laden, Leser-Konto anlegen |
| `npm run db:start` / `db:stop` / `db:status` | Instanz starten / beenden / Zustand anzeigen |
| `npm run db:reload` | Datenbanken neu aus `db/*.sql` laden (z. B. nach Änderungen an den Prüfdaten) |

Startet die Instanz nicht mehr, wird sie automatisch neu aufgebaut. Das passiert etwa, wenn der Rechner hart abgeschaltet wurde. Das alte Datenverzeichnis wird dabei in `data.defekt-…` umbenannt, nicht gelöscht. Alle Inhalte stammen aus `db/*.sql`, es geht also nichts verloren.

Geladen werden zwei Datenbanken:
- **ByceDB** – `db/byce_komplett.sql`, unverändert. Diese Daten sehen und durchsuchen die Lernenden.
- **ByceDB_Pruef** – derselbe Dump plus `db/pruefdaten.sql` mit zusätzlichen Zeilen. Diese Datenbank ist verborgen und dient nur der Prüfung (siehe unten).
- **Busunternehmen** und **Busunternehmen_Pruef** – die Datenbank der Probeklausur, nach demselben Muster (sichtbar und verborgen).

## Tests und Qualität

```powershell
npm test
```

```powershell
npm run typecheck
```

```powershell
npm run lint
```

`npm test` startet die Datenbank bei Bedarf und führt alle Vitest-Suiten in `tests/` aus:
- **`sql-guard.test.ts`** – blockierte Befehle (INSERT, UPDATE, DELETE, DROP, ALTER, TRUNCATE …), mehrere Anweisungen, Kommentartricks, `INTO`, Variablen, `SLEEP`.
- **`validator.test.ts`** – Ergebnisvergleich:
  - Spaltenanzahl, Spaltennamen und Spaltenreihenfolge
  - Zeilen, Duplikate, NULL und Zahlentoleranz
  - Sortierung mit Gleichstand
- **`progress.test.ts`** – Fortschrittsmodell und Local-Storage-Speicher.
- **`database.test.ts`** – Laden der Datenbank, gültige Abfragen, Syntaxfehler, Schreibschutz, Zeitlimit, Zeilenlimit, Tabellenvorschau.
- **`sql-lint.test.ts`** – Live-Prüfung für die Unterstreichungen: Position bei unbekannten Spalten/Tabellen, Syntaxfehlern und Kommentaren, Hinweise auf `= NULL`, `ORDER BY 'Text'`, `LIKE` ohne Platzhalter.
- **`csharp.test.ts`**:
  - Jede C#-Musterlösung besteht alle Prüfungen, jeder Startcode noch nicht.
  - Typische Fehler werden erkannt (z. B. `name = name;` statt `this.name = name;`, fehlende Grenzwertprüfung, Werte nur ausgegeben statt gespeichert).
  - Ausführen mit deutscher Zahlenformatierung, Laufzeitfehler mit Zeilennummer, Abbruch von Endlosschleifen.
  - Gesperrte Zugriffe (Dateien, Prozesse, Netzwerk, Reflection …).
  - Compiler-Diagnosen und eigene Regeln mit Zeile/Spalte.
  - Die Daten für den Browser enthalten weder Lösungen noch Prüfungen.
- **`lessons.test.ts`**:
  - Jede Musterlösung ist auf beiden Datenbanken korrekt und liefert die angegebenen Spalten.
  - Typische falsche Lösungen aus jeder Lektion werden erkannt, auch fest eingetragene Werte über die Prüfdatenbank.
  - Gleichwertige andere Lösungswege werden akzeptiert.
  - Die Daten für den Browser enthalten keine Lösungen.

`PRINT_SOLUTIONS=1 npx vitest run tests/print-solutions.test.ts` gibt die Ergebnisse aller Musterlösungen aus. Das ist praktisch beim Anlegen neuer Aufgaben.

## Architektur

```
db/                       SQL-Dump und zusätzliche Prüfdaten
scripts/db.mjs            lokale MySQL-Instanz verwalten
scripts/csharp-runner.mjs C#-Dienst bei Bedarf bauen
scripts/copy-monaco.mjs   Monaco-Editor nach public/monaco kopieren (kein CDN nötig)
csharp-runner/            C#-Dienst (.NET 10, Roslyn): übersetzen, prüfen, ausführen
  Compiler.cs             Übersetzen, Diagnosen (deutsche Compilermeldungen)
  Security.cs             erlaubte Namespaces/Typen (Allowlist)
  Analyzers.cs            Zusatzregeln für sinnlosen Code (UEBUNG10–12)
  Executor.cs, Server.cs  Ausführung im Kindprozess mit Zeit-/Speicher-/Ausgabelimit
  Support/Pruefer.cs      Prüf-API für die verborgenen Tests (wird mitübersetzt)
src/server/               nur auf dem Server (import "server-only")
  lessons/                SQL-Lektionen und Aufgaben inkl. Lösung, Validierung, Hinweise
  csharp/lessons/         C#-Lektionen inkl. Musterlösung, verborgener Prüfung, Hinweise
  csharp/runner.ts        Verbindung zum C#-Dienst (dauerhaft laufender Prozess)
  csharp/checker.ts       C#-Ausführen/Prüfen, deutsche Rückmeldungen
  sqlGuard.ts             statische Vorprüfung der eingereichten SQL-Texte
  sqlLint.ts              Live-Diagnosen für den SQL-Editor (über EXPLAIN)
  db.ts                   Verbindungs-Pools, schreibgeschützte Sitzungen, Limits
  checker.ts              Ausführen und Prüfen (Beispieldaten + verborgene Prüfdaten)
  validator.ts            Ergebnisvergleich mit deutschem Feedback
  errors.ts               MySQL-Fehler → verständliche deutsche Meldungen
  schema.ts               Schema- und Datenvorschau (Whitelist, parametrisiert)
src/app/                  Seiten: / (Auswahl), /sql, /csharp
src/app/api/              Route Handler: query, check, schema, tables/[table],
                          tasks/[taskId]/hint, tasks/[taskId]/solution, sql/lint,
                          csharp/diagnose, csharp/run, csharp/check,
                          csharp/tasks/[taskId]/hint, csharp/tasks/[taskId]/solution
src/lib/                  gemeinsame Typen, API-Client, Fortschrittsmodell
src/components/start/     Startseite mit Bereichsauswahl
src/components/trainer/   SQL-Oberfläche (Sidebar und Aufgabe werden auch für C# genutzt)
src/components/csharp/    C#-Oberfläche (Editor, Ausgabe, Probleme, Aufgabentext)
src/components/editor/    Live-Diagnosen → Monaco-Markierungen
tests/                    Vitest
```

**Ablauf:**
1. Die Seite erhält vom Server nur öffentliche Aufgabendaten: Titel, Text, Themen, erwartete Spalten und die Anzahl der Hinweise.
2. Musterlösung, Validierungsregeln und Hinweistexte bleiben auf dem Server.
3. Hinweise holt der Browser einzeln über `/api/tasks/…/hint` ab.
4. Die Lösung gibt es nur über `POST /api/tasks/…/solution` mit ausdrücklicher Bestätigung.

### Sicherheit im SQL-Bereich (mehrere Schichten)

1. **Vorprüfung** (`sqlGuard.ts`):
   - Erlaubt nur eine einzige Anweisung, und sie muss mit `SELECT` beginnen.
   - Blockiert Schreib- und Verwaltungsbefehle, ausführbare Kommentare (`/*! */`, `/*+ */`), `SELECT … INTO`, Sperren, Variablen und Funktionen wie `SLEEP`/`BENCHMARK`.
   - Zeichenketten und Kommentare werden vor der Prüfung korrekt ausgeblendet. Ein `DELETE` in einem String stört also nicht, ein `DELETE` nach einem Kommentar wird erkannt.
   - `TRUNCATE(` und `INSERT(` gelten als Zahl- bzw. Textfunktion.
2. **Datenbankkonto** `sqltrainer`: hat nur `SELECT` auf den beiden Übungsdatenbanken.
3. **Sitzung**:
   - `transaction_read_only = ON`
   - `max_execution_time = 3000` ms (lange Abfragen werden abgebrochen)
   - `sql_select_limit` (maximal 2000 Zeilen werden übertragen)
   - Keine Mehrfach-Anweisungen im Treiber.
4. **Schemavorschau**: Tabellen- und Spaltennamen nur aus einer Whitelist, Suchbegriffe als Parameter.

### Sicherheit im C#-Bereich

1. **Allowlist beim Übersetzen** (`Security.cs`): Erlaubt sind nur `System`, `System.Collections.Generic`, `System.Linq`, `System.Text` und `System.Globalization`. Gesperrt sind u. a. Dateien, Prozesse, Netzwerk, `Environment`, Reflection (`typeof`, `GetType()`), `unsafe`, `extern`, `dynamic` sowie Bezeichner mit `__` (interne Prüfklassen). Verstöße werden als Fehler markiert und nicht ausgeführt.
2. **Eigener Prozess je Ausführung** mit 5 Sekunden Zeitlimit, 256 MB Speichergrenze und höchstens 20 000 Zeichen Ausgabe. Endlosschleifen und Stapelüberläufe beenden nur diesen Prozess.
3. **Musterlösungen und Prüfungen** bleiben auf dem Server. Die Prüfung wird erst beim Prüfen zusammen mit dem Code übersetzt und gibt nur bestanden/nicht bestanden mit einer Meldung zurück.

Der Dienst ist für den lokalen Unterrichtsbetrieb gedacht. Für einen öffentlich erreichbaren Server sollte er zusätzlich in einem Container ohne Netzwerk laufen.

### Fehlermarkierungen (rote Unterstreichung)

Nach einer kurzen Tipp-Pause prüft der Server den Editorinhalt, ohne ihn auszuführen. Fehler werden rot, Warnungen gelb und Hinweise blau unterstrichen; die Meldung erscheint beim Darüberfahren mit der Maus.

- **SQL** (`/api/sql/lint`):
  - Verbotene Befehle (Vorprüfung) an der genauen Stelle.
  - `EXPLAIN` auf den Beispieldaten findet Syntaxfehler, unbekannte Tabellen und Spalten, mehrdeutige Spalten, GROUP-BY-Fehler und unbekannte Funktionen. Die Position wird aus der MySQL-Meldung ermittelt.
  - Gültiges, aber sinnloses SQL: `= NULL` / `<> NULL` (nie wahr), `ORDER BY 'Spalte'` (sortiert nach einem festen Text), `LIKE` ohne `%` oder `_`.
- **C#** (`/api/csharp/diagnose`):
  - Alle Fehler und Warnungen des C#-Compilers mit deutschen Meldungen.
  - Eigene Regeln für typische Denkfehler:
    - `UEBUNG10` (Fehler): Eine Eigenschaft ruft sich selbst auf (`get { return Name; }`), was zu einer Endlosrekursion führt.
    - `UEBUNG11` (Warnung): Ein `set`-Block verwendet `value` nicht.
    - `UEBUNG12` (Warnung): `name = name;` im Konstruktor statt `this.name = name;`.
  - Laufzeitfehler markieren nach dem Ausführen die betroffene Zeile.
  - Der Reiter „Probleme“ listet alle Meldungen; ein Klick springt zur Stelle.

### Prüfung der Lösungen

Die eingereichte Abfrage und die Musterlösung laufen beide auf den Beispieldaten. Verglichen wird das **Ergebnis**, nicht der SQL-Text:
- Spaltenanzahl und Spaltennamen (Groß-/Kleinschreibung egal) sowie die Spaltenreihenfolge.
- Zeilen als Multimenge, d. h. Duplikate zählen.
- NULL.
- Zahlen mit Toleranz, z. B. `10000.00` = `10000`.
- Sortierung nur, wenn die Aufgabe sie verlangt. Bei Gleichstand im Sortierschlüssel ist jede Reihenfolge richtig.

Stimmt das Ergebnis, wird dieselbe Abfrage zusätzlich auf der **verborgenen Prüfdatenbank** ausgeführt. Damit fallen Abfragen auf, die nur zufällig passen, zum Beispiel:
- fest eingetragene Nummern statt Bedingungen
- vergessene Bedingungen
- falsch behandelte NULL-Werte

Das Feedback ist deutsch und nennt die Art des Fehlers, ohne die Lösung zu verraten.

### Fortschritt

Gespeichert wird im Local Storage, getrennt nach Bereich: `sql-trainer:progress:v1` (SQL) und `sql-trainer:csharp-progress:v1` (C#). Je Aufgabe:
- gelöste Aufgaben und Status
- Prüfversuche und Ausführungen
- letzter SQL-Text bzw. C#-Code
- aufgedeckte Hinweise
- angesehene Lösung
- Bearbeitungszeit

Das Modell (`src/lib/progress/model.ts`) besteht aus reinen Funktionen. Der Speicher ist hinter dem Interface `ProgressStore` gekapselt. Für Benutzerkonten genügt später eine weitere Implementierung, etwa per API und Datenbank, ohne Änderungen an den Komponenten.

## Neue SQL-Lektion hinzufügen

1. **Lektionsdatei anlegen:** `src/server/lessons/lesson-N.ts` nach dem Muster der bestehenden Dateien.
   - `defineTasks("lesson-N", [...])` vergibt IDs und Standardwerte.
   - Je Aufgabe:
     - `title`, `description`, `difficulty`, `topics`
     - `expectedColumns` in genau der Reihenfolge der Musterlösung
     - `solutionSql`
     - `hints` (3 Stufen)
   - Verlangt die Aufgabe eine Sortierung, steht sie ausdrücklich im Text und als `validation: sorted(["Spalte", "asc"], …)`.
   - Spaltennamen und Aliase immer ausdrücklich nennen, damit die Aufgabe eindeutig prüfbar ist.
   - Nur Tabellen und Spalten aus `db/byce_komplett.sql` verwenden.
2. **Registrieren:** in `src/server/lessons/index.ts` im Array `lessons` eintragen.
   Die Erklärseite kommt in `src/lib/theory/sql.ts` unter der Lektions-ID dazu (erster Kasten „idea“). Beispiele dort dürfen keine Aufgabe lösen.
3. **Prüfdaten ergänzen:** In `db/pruefdaten.sql` Zeilen hinzufügen, für die eine falsche oder fest verdrahtete Abfrage ein anderes Ergebnis liefert als die Musterlösung. Danach `npm run db:reload` ausführen.
4. **Kontrollieren:**
   - `PRINT_SOLUTIONS=1 npx vitest run tests/print-solutions.test.ts` – Ergebnisse auf beiden Datenbanken ansehen.
   - In `tests/lessons.test.ts` falsche Varianten für die neue Lektion ergänzen. Die erwartete Lektionsanzahl im Strukturtest anpassen.
   - `npm test`, `npm run typecheck`, `npm run lint`.

Bestehende Lektionen bleiben dabei unverändert. Neue Lektionen kommen nur aus vorgegebenem Material hinzu.

## Neue C#-Lektion hinzufügen

1. **Lektionsdatei anlegen:** `src/server/csharp/lessons/oop-N.ts` nach dem Muster der bestehenden Dateien.
   - `defineCSharpTasks("oop-N", [...])` vergibt die IDs.
   - Je Aufgabe:
     - `title`, `description` (Absätze mit Leerzeile, Listen mit `- `, Code in Backticks), `difficulty`, `topics`
     - `starterCode` und `solutionCode` (`programFrame(main, klassen)` erzeugt den üblichen Rahmen mit `Program.Main`)
     - `requirements`: was geprüft wird, ohne Testwerte (wird angezeigt)
     - `harness`: C#-Anweisungen der verborgenen Prüfung mit dem Prüfer `p`, z. B. `p.Eigenschaft("Konto", "Stand", typeof(double), false);`, `p.Gleich("Titel", erwartet, () => …);`, `p.Wirft<ArgumentException>("Titel", () => …);`. Die vollständige API steht in `csharp-runner/Support/Pruefer.cs`.
     - optional `sourceChecks`: Regeln auf dem Quelltext (ohne Kommentare und Zeichenketten), wenn das Ergebnis allein nicht reicht
     - `hints` (3 Stufen: allgemein, benötigte Bausteine, Aufbau des Codes)
   - Namen von Klassen, Eigenschaften und Methoden im Text genau vorgeben, damit die Prüfung sie findet.
2. **Registrieren:** in `src/server/csharp/lessons/index.ts` im Array `csharpLessons` eintragen.
   Die Erklärseite kommt in `src/lib/theory/csharp.ts` unter der Lektions-ID dazu.
3. **Kontrollieren:** In `tests/csharp.test.ts` die erwarteten Lektionen anpassen und falsche Varianten ergänzen, dann `npm test`, `npm run typecheck`, `npm run lint`.

## Neue Mathe-Lektion hinzufügen

1. **Lektionsdatei anlegen:** `src/lib/math/lessons/mN-thema.ts` nach dem Muster der bestehenden Dateien. Texte sind einfaches Markdown mit Formeln in `$…$` bzw. `$$…$$` (KaTeX); ``md`…` `` (= `String.raw`) erspart das Verdoppeln der Backslashes.
   - `theory`: Blöcke `idea` (Einfach erklärt: Alltagsbild, wozu und warum), `text`, `rule` (Merke), `example`, `pitfall` (Vorsicht), `plot` (fester Graph: Bereich, Funktionsterme, Punkte, Asymptoten) und `explore` (Zeichenbrett mit Schiebereglern, z. B. `a*e^(x-c)+d` mit Reglern für a, c, d).
   - `tasks` mit `defineMathTasks("mN", [...])`: Einleitung, optional `plot`, Teilaufgaben und `hints`.
   - Teilaufgaben: `number` (Zahl, optional `digits` für die geforderte Rundung), `set` (mehrere Lösungen), `expr` (Funktionsterm), `choice` (Auswahl), `points` (Graph zeichnen: Punkte an den Stellen `xs` setzen, Raster `snap`) oder `slider` (Regler so einstellen, dass der Graph auf dem Zielgraphen `target` liegt). Jede hat eine Erklärung `explain` und optional `mistakes` mit gezielter Rückmeldung für typische Fehler.
   - Erwartete Werte am besten berechnen lassen (z. B. `answer: Math.log(2) / Math.log(1.05)`), dann stimmen sie sicher.
2. **Registrieren:** in `src/lib/math/lessons/index.ts` im Array `mathLessons` eintragen.
3. **Kontrollieren:** `npm test` prüft automatisch, dass jede Musterlösung als richtig erkannt wird, typische Fehler als falsch gelten und alle Formeln fehlerfrei gerendert werden.

## Online veröffentlichen (Vercel, TiDB Cloud, Render)

Online besteht die App aus drei Teilen, weil Vercel weder MySQL noch .NET bereitstellt:

| Teil | Dienst | Warum |
| --- | --- | --- |
| Web-App (Next.js) | **Vercel** | Seiten und API-Routen |
| Übungsdatenbank | **TiDB Cloud** (Serverless, kostenlos) | MySQL-kompatibel; PostgreSQL (z. B. Supabase) würde die MySQL-Funktionen und Musterlösungen der Lektionen nicht unterstützen |
| C#-Dienst | **Render** (Docker, kostenlos) | braucht .NET und eigene Prozesse |

### 1. Datenbank (TiDB Cloud)

1. Unter tidbcloud.com einen kostenlosen **Serverless**-Cluster anlegen (Region z. B. Frankfurt).
2. Unter „Connect“ Host, Port, Benutzer (`xxxx.root`) und Passwort ablesen und in eine neue Datei `.env.remote` im Projektordner schreiben:
   ```
   REMOTE_DB_HOST=gateway01.eu-central-1.prod.aws.tidbcloud.com
   REMOTE_DB_PORT=4000
   REMOTE_DB_USER=xxxx.root
   REMOTE_DB_PASSWORD=…
   ```
3. `npm run db:remote` ausführen. Das Skript lädt ByceDB, ByceDB_Pruef, Busunternehmen und Busunternehmen_Pruef, legt das Leser-Konto (nur SELECT) an und schreibt die Werte für Vercel nach `.env.vercel`. Mit `npm run db:remote -- --nur-bus` werden nur die Busunternehmen-Datenbanken geladen; Leser-Konto und Vercel-Werte bleiben gleich.

`.env.remote` und `.env.vercel` werden nicht eingecheckt.

### 2. C#-Dienst (Render)

1. Auf render.com „New → Blueprint“ wählen und das GitHub-Repository verbinden. `render.yaml` legt den Dienst `uebungen-csharp` an (Docker, `csharp-runner/Dockerfile`).
2. Nach dem ersten Deploy unter „Environment“ den automatisch erzeugten `RUNNER_TOKEN` kopieren und die Adresse des Dienstes notieren (`https://uebungen-csharp-….onrender.com`).

Der kostenlose Plan schläft nach etwa 15 Minuten ohne Anfragen ein; der erste C#-Aufruf danach dauert bis zu einer Minute.

Sicherheit im Container: Der Code der Lernenden wird nur mit der Namespace-Allowlist übersetzt (kein Datei-, Netzwerk-, Prozess- oder Reflection-Zugriff), läuft als Benutzer ohne Root-Rechte in einem eigenen Prozess mit Zeit-, Speicher- und Ausgabelimit. Das Zugangstoken wird an diesen Prozess nicht weitergegeben. Jede Anfrage an den Dienst braucht das Token.

### 3. Web-App (Vercel)

1. Auf vercel.com „Add New → Project“ und das GitHub-Repository importieren (Framework: Next.js, sonst nichts ändern).
2. Unter „Environment Variables“ eintragen:
   - alle Zeilen aus `.env.vercel` (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_CHECK_NAME`, `DB_SSL=true`)
   - `CSHARP_RUNNER_URL` = Adresse des Render-Dienstes
   - `CSHARP_RUNNER_TOKEN` = `RUNNER_TOKEN` aus Render
3. Deployen. Jeder Push auf `main` aktualisiert Vercel und Render automatisch.
