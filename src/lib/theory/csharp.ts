import type { LessonTheories } from "./types";

/**
 * Erklärseiten der C#-Lektionen. Der Code folgt den Programmierrichtlinien aus dem Unterricht
 * (geschweifte Klammern in eigener Zeile, eine Anweisung pro Zeile). Die Beispiele nutzen eigene Klassen,
 * damit sie keine Aufgabe vorwegnehmen.
 */
export const CSHARP_THEORY: LessonTheories = {
  "oop-1": [
    {
      kind: "idea",
      title: "Worum geht es?",
      md: `Eine **Klasse** ist ein **Bauplan**, ein **Objekt** ist ein Ding, das nach diesem Bauplan gebaut wurde.

Denk an ein Formular „Fahrrad“ mit den Feldern Marke und Gänge. Das leere Formular ist die Klasse. Jedes ausgefüllte Formular – „Cube, 21 Gänge“, „Gazelle, 7 Gänge“ – ist ein Objekt.

Die Felder heißen **Attribute**. Jedes Objekt hat dieselben Attribute, aber **eigene Werte** darin.`,
    },
    {
      kind: "rule",
      title: "Eine Klasse schreiben",
      md: `\`\`\`csharp
class Fahrrad
{
    // Attribute
    public string Marke;
    public int Gaenge;
    public double Preis;
}
\`\`\`

- \`class\` + Name. Der Klassenname steht im **Singular** und beginnt **groß** (PascalCase): \`Fahrrad\`, nicht \`fahrraeder\`.
- Ein Attribut = **Datentyp + Name**. \`public\` heißt: Man darf von außen darauf zugreifen.
- Häufige Datentypen: \`string\` (Text), \`int\` (ganze Zahl), \`double\` (Kommazahl), \`bool\` (true/false).
- Die Klasse steht **außerhalb** von \`Program\`, meist darunter.`,
    },
    {
      kind: "rule",
      title: "Objekte erzeugen und benutzen",
      md: `Mit \`new\` baust du ein Objekt nach dem Bauplan. Mit dem **Punkt** greifst du auf seine Attribute zu:

\`\`\`csharp
Fahrrad rad1 = new Fahrrad();
rad1.Marke = "Cube";
rad1.Gaenge = 21;

Fahrrad rad2 = new Fahrrad();
rad2.Marke = "Gazelle";
rad2.Gaenge = 7;

Console.WriteLine(rad1.Marke + " hat " + rad1.Gaenge + " Gänge");
\`\`\`

\`rad1\` und \`rad2\` sind zwei **verschiedene** Objekte – ändert man \`rad1.Gaenge\`, bleibt \`rad2\` gleich.`,
    },
    {
      kind: "rule",
      title: "Viele Objekte in einer Liste",
      md: `\`\`\`csharp
List<Fahrrad> fahrraeder = new List<Fahrrad>();
fahrraeder.Add(rad1);
fahrraeder.Add(rad2);

foreach (Fahrrad f in fahrraeder)
{
    Console.WriteLine(f.Marke);
}
\`\`\`

- \`List<Fahrrad>\` heißt „Liste, in der nur Fahrrad-Objekte liegen dürfen“.
- \`Add\` legt ein Objekt hinein, \`Count\` sagt, wie viele drin sind.
- \`foreach\` geht die Liste der Reihe nach durch; \`f\` ist dabei immer das aktuelle Objekt.
- Für \`List\` braucht man oben \`using System.Collections.Generic;\`.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: `- \`new\` vergessen: \`Fahrrad rad;\` legt nur eine leere Variable an, noch kein Objekt.
- Groß-/Kleinschreibung: \`rad1.marke\` und \`rad1.Marke\` sind für C# zwei verschiedene Namen.
- Texte brauchen doppelte Anführungszeichen \`"Cube"\`, Kommazahlen einen **Punkt**: \`499.99\`.
- Benennst du die Klasse um, musst du den Namen **überall** ändern – auch bei \`new\`.`,
    },
  ],

  "oop-3": [
    {
      kind: "idea",
      title: "Worum geht es?",
      md: `Mit \`public\`-Attributen kann **jeder** jeden Wert hineinschreiben – auch Unsinn wie ein Thermostat mit –500 °C.

**Datenkapselung** heißt: Die Daten werden **weggeschlossen** (\`private\`). Wer sie lesen oder ändern will, muss durch eine **Tür mit Türsteher** gehen – die **Eigenschaft**. Der Türsteher (\`set\`) kann prüfen, ob ein Wert sinnvoll ist, und Unsinn einfach abweisen.

So kann ein Objekt nie in einen falschen Zustand geraten.`,
    },
    {
      kind: "rule",
      title: "Attribut privat, Eigenschaft öffentlich",
      md: `\`\`\`csharp
class Konto
{
    // Attribute
    private double kontostand;

    // Eigenschaften
    public double Kontostand
    {
        get { return kontostand; }
        set
        {
            if (value >= 0)
            {
                kontostand = value;
            }
        }
    }
}
\`\`\`

- Das **Attribut** ist \`private\` und klein geschrieben (camelCase): \`kontostand\`.
- Die **Eigenschaft** ist \`public\` und groß geschrieben (PascalCase): \`Kontostand\`.
- \`get\` gibt den Wert heraus, \`set\` nimmt einen neuen Wert an. Der neue Wert heißt im set-Block immer \`value\`.`,
    },
    {
      kind: "example",
      title: "So benutzt man die Eigenschaft",
      md: `\`\`\`csharp
Konto k = new Konto();
k.Kontostand = 250;   // ruft set auf, value = 250 → wird gespeichert
k.Kontostand = -40;   // ruft set auf, value = -40 → wird abgewiesen
Console.WriteLine(k.Kontostand);   // ruft get auf → 250
\`\`\`

Von außen sieht eine Eigenschaft aus wie ein Attribut – in Wirklichkeit läuft dabei der Code von get bzw. set.`,
    },
    {
      kind: "rule",
      title: "Nur lesen und berechnen",
      md: `- Lässt du \`set\` weg, ist die Eigenschaft **schreibgeschützt**: man kann sie lesen, aber nicht ändern.
- Eine **berechnete Eigenschaft** speichert nichts, sondern rechnet bei jedem Lesen neu:

\`\`\`csharp
public double Diagonale
{
    get { return Math.Sqrt(breite * breite + hoehe * hoehe); }
}
\`\`\``,
    },
    {
      kind: "rule",
      title: "Ungültige Werte ignorieren",
      md: `Ein ungültiger Wert wird im set-Block einfach **nicht gespeichert** – der alte Wert bleibt:

\`\`\`csharp
set
{
    if (value >= 0 && value <= 59)
    {
        minuten = value;
    }
}
\`\`\`

Alternative: auf einen gültigen Wert **korrigieren** (z. B. \`if (value < 0) { value = 0; }\`). Welche Variante gewünscht ist, steht in der Aufgabe.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: `- **Endlosschleife:** \`set { Kontostand = value; }\` ruft die Eigenschaft immer wieder selbst auf → Absturz (StackOverflow). Im set-Block wird ins **kleingeschriebene Attribut** gespeichert.
- \`value\` vergessen und stattdessen einen festen Wert speichern.
- Attribut \`public\` gelassen – dann kann man die Prüfung einfach umgehen.
- \`get { return kontostand }\` – das Semikolon fehlt.`,
    },
  ],

  "oop-4": [
    {
      kind: "idea",
      title: "Worum geht es?",
      md: `Bisher war ein neues Objekt erst einmal **leer**, und man musste jeden Wert einzeln setzen. Das vergisst man leicht.

Ein **Konstruktor** ist die **Startausrüstung**: Er wird automatisch ausgeführt, wenn du \`new\` schreibst, und sorgt dafür, dass ein Objekt **von Anfang an vollständig und gültig** ist.

\`new Buch("Momo", 304)\` – Titel und Seitenzahl werden gleich beim Bauen mitgegeben.`,
    },
    {
      kind: "rule",
      title: "Einen Konstruktor schreiben",
      md: `\`\`\`csharp
class Buch
{
    // Attribute
    private string titel;
    private int seiten;

    // Konstruktor
    public Buch(string titel, int seiten)
    {
        this.titel = titel;
        this.seiten = seiten;
    }
}
\`\`\`

- Der Konstruktor heißt **genau wie die Klasse** und hat **keinen Rückgabetyp** (auch kein \`void\`).
- Die Werte in der Klammer heißen **Parameter**.
- Benutzt wird er so: \`Buch b = new Buch("Momo", 304);\``,
    },
    {
      kind: "rule",
      title: "this: Attribut oder Parameter?",
      md: `Heißen Parameter und Attribut gleich (\`titel\`), meint C# innerhalb des Konstruktors **den Parameter**.

- \`this.titel\` = das **Attribut** dieses Objekts
- \`titel\` = der **Parameter**, der gerade übergeben wurde

\`titel = titel;\` würde den Parameter sich selbst zuweisen – das Attribut bliebe leer. Darum: \`this.titel = titel;\``,
    },
    {
      kind: "rule",
      title: "Überladung: mehrere Konstruktoren",
      md: `Eine Klasse darf **mehrere Konstruktoren** haben, wenn sich ihre **Parameterlisten unterscheiden** (Anzahl oder Datentypen):

\`\`\`csharp
public Buch(string titel, int seiten)
{
    this.titel = titel;
    this.seiten = seiten;
}

public Buch(string titel)
{
    this.titel = titel;
    seiten = 100;
}
\`\`\`

C# sucht sich anhand der Werte bei \`new\` den passenden aus: \`new Buch("Momo")\` nimmt den zweiten.

**Standardkonstruktor:** Schreibst du **gar keinen** Konstruktor, gibt es automatisch \`new Buch()\` ohne Parameter. Sobald du einen eigenen schreibst, **verschwindet** er.`,
    },
    {
      kind: "rule",
      title: "Prüfen im Konstruktor",
      md: `Auch der Konstruktor kann ungültige Werte korrigieren:

\`\`\`csharp
if (seiten < 1)
{
    this.seiten = 1;
}
else
{
    this.seiten = seiten;
}
\`\`\`

So entsteht ein Objekt mit falschen Werten gar nicht erst.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: `- \`public void Buch(…)\` – mit \`void\` ist es eine Methode, **kein** Konstruktor.
- \`this\` vergessen: \`titel = titel;\` ändert das Attribut nicht.
- Zwei Konstruktoren mit **gleichen** Parametertypen, z. B. \`(string titel)\` und \`(string autor)\` – das ist nicht erlaubt, weil C# sie nicht unterscheiden kann.
- Nach dem Schreiben eines eigenen Konstruktors noch \`new Buch()\` benutzen – den gibt es dann nicht mehr.`,
    },
  ],

  "oop-5": [
    {
      kind: "idea",
      title: "Worum geht es?",
      md: `Attribute und Eigenschaften beschreiben, **was ein Objekt ist**. **Methoden** beschreiben, **was ein Objekt kann**.

Ein Auto **hat** einen Tankinhalt (Attribut) und **kann** fahren und tanken (Methoden). Eine Methode ist ein Stück Code mit Namen, das man beliebig oft aufrufen kann: \`auto.Fahren(120);\`

Die Methode kümmert sich selbst darum, dass alles stimmt – z. B. dass der Tank beim Fahren nicht unter 0 fällt.`,
    },
    {
      kind: "rule",
      title: "Aufbau einer Methode",
      md: `\`\`\`csharp
public bool Fahren(double km)
{
    double verbrauch = km * 0.06;
    if (verbrauch > tank)
    {
        return false;
    }
    tank = tank - verbrauch;
    kilometerstand = kilometerstand + km;
    return true;
}
\`\`\`

- \`public\` – von außen aufrufbar
- **Rückgabetyp** – was die Methode zurückgibt: \`void\` (nichts), \`bool\`, \`int\`, \`double\`, \`string\` …
- **Name** im PascalCase, meist ein Verb: \`Fahren\`, \`Tanken\`, \`Einzahlen\`
- **Parameter** in Klammern – Werte, die beim Aufruf mitgegeben werden. Keine Parameter: leere Klammern \`()\`.`,
    },
    {
      kind: "rule",
      title: "return: das Ergebnis zurückgeben",
      md: `- Hat die Methode einen Rückgabetyp (nicht \`void\`), **muss** jeder Weg durch die Methode mit \`return wert;\` enden.
- \`return\` beendet die Methode **sofort**. Code danach wird nicht mehr ausgeführt.
- Eine \`bool\`-Rückgabe ist praktisch, um zu melden, ob etwas geklappt hat.

\`\`\`csharp
public double Tanken(double liter)
{
    double passtRein = tankgroesse - tank;
    double getankt = Math.Min(liter, passtRein);
    tank = tank + getankt;
    return getankt;
}
\`\`\`

\`Math.Min(a, b)\` liefert den kleineren der beiden Werte – hier: Es kann nicht mehr getankt werden, als in den Tank passt.`,
    },
    {
      kind: "example",
      title: "Methoden aufrufen",
      md: `\`\`\`csharp
Auto a = new Auto(50);
bool geklappt = a.Fahren(200);
Console.WriteLine(geklappt);

double menge = a.Tanken(30);
Console.WriteLine("Getankt: " + menge + " l");
\`\`\`

Den Rückgabewert kannst du in einer Variablen speichern, direkt ausgeben oder in einer Bedingung benutzen: \`if (a.Fahren(200))\`.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: `- **„Nicht alle Codepfade geben einen Wert zurück“:** Bei einer \`bool\`- oder \`int\`-Methode fehlt in einem Zweig das \`return\`.
- Mit \`void\` deklariert, aber \`return wert;\` geschrieben – void gibt nichts zurück.
- Den Parameter benutzt, wo das Attribut gemeint ist (oder umgekehrt).
- Beim Aufruf die Klammern vergessen: \`a.Fahren\` statt \`a.Fahren(200)\`.
- Die Methode gibt etwas zurück, aber das Ergebnis wird beim Aufruf nicht benutzt – dann geht es verloren.`,
    },
  ],

  "oop-6": [
    {
      kind: "idea",
      title: "Worum geht es?",
      md: `Diese Lektion ist eine **Übung**, in der alles zusammenkommt: Attribute, Eigenschaften, Konstruktoren und Methoden. Grundlage ist ein **UML-Klassendiagramm** – die Zeichnung des Bauplans.

Vorgehen in kleinen Schritten, wie in den Aufgaben:

- erst die Attribute und Eigenschaften
- dann die Konstruktoren
- dann die Methoden
- zum Schluss alles im Hauptprogramm ausprobieren`,
    },
    {
      kind: "rule",
      title: "UML-Klassendiagramm lesen",
      md: `Ein Klassendiagramm hat drei Fächer: **Name**, **Attribute**, **Methoden** (Konstruktoren stehen bei den Methoden).

\`\`\`
┌──────────────────────────────┐
│ Lampe                        │
├──────────────────────────────┤
│ - helligkeit : int           │
├──────────────────────────────┤
│ + Lampe(helligkeit : int)    │
│ + Heller(stufen : int) : void│
│ + IstAn() : bool             │
└──────────────────────────────┘
\`\`\`

- \`-\` heißt \`private\`, \`+\` heißt \`public\`
- \`name : typ\` – in C# umgekehrt: \`int helligkeit\`
- \`: void\` / \`: bool\` hinter einer Methode ist der **Rückgabetyp**`,
    },
    {
      kind: "example",
      title: "Aus dem Diagramm wird Code",
      md: `\`\`\`csharp
class Lampe
{
    // Attribute
    private int helligkeit;

    // Konstruktor
    public Lampe(int helligkeit)
    {
        this.helligkeit = helligkeit;
    }

    // Methoden
    public void Heller(int stufen)
    {
        if (stufen > 0)
        {
            helligkeit = Math.Min(helligkeit + stufen, 10);
        }
    }

    public bool IstAn()
    {
        return helligkeit > 0;
    }
}
\`\`\``,
    },
    {
      kind: "rule",
      title: "Grenzen einhalten",
      md: `Viele Regeln lauten „nie kleiner als 0“ oder „nie größer als das Maximum“. Zwei bewährte Muster:

\`\`\`csharp
wert = wert - punkte;
if (wert < 0)
{
    wert = 0;
}

wert = Math.Min(wert + punkte, maximum);
\`\`\`

Und: Ungültige Eingaben (z. B. negative Punkte) **zuerst** abfangen – \`if (punkte < 0) { return; }\` beendet eine void-Methode sofort.`,
    },
    {
      kind: "rule",
      title: "Checkliste aus dem Unterricht",
      md: `- Attribute \`private\` und camelCase, Eigenschaften und Methoden \`public\` und PascalCase
- Abschnitte mit Kommentaren gliedern: \`// Attribute\`, \`// Eigenschaften\`, \`// Konstruktoren\`, \`// Methoden\`
- Geschweifte Klammern stehen **allein in einer Zeile**
- **Eine Anweisung pro Zeile**
- Bei zwei Konstruktoren: Die Parameterlisten müssen sich unterscheiden (Überladung)`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: `- Eine Regel nur an einer Stelle umgesetzt – z. B. „leerer Name → Namenlos“ im set-Block, aber nicht im Konstruktor. Am einfachsten: Im Konstruktor die **Eigenschaft** benutzen (\`Name = name;\`), dann läuft die Prüfung mit.
- Reihenfolge vertauscht: erst den Höchstwert erhöhen, **dann** die Lebenspunkte auf den neuen Höchstwert setzen.
- Text zusammensetzen mit fehlenden Leerzeichen oder Klammern – vergleiche Zeichen für Zeichen mit dem Beispiel aus der Aufgabe.`,
    },
  ],
  dateien: [
    {
      kind: "idea",
      title: "Warum mehrere Dateien?",
      md: `Bisher stand alles in einer Datei: \`Program\` mit \`Main\` und darunter Ihre Klassen. Das geht, wird aber schnell unübersichtlich.

In echten Projekten (z. B. in Visual Studio) gilt deshalb: **eine Klasse – eine Datei**, und die Datei heißt wie die Klasse.

- \`Program.cs\` enthält nur das Hauptprogramm (\`Main\`).
- \`Konto.cs\` enthält die Klasse \`Konto\`, \`Kunde.cs\` die Klasse \`Kunde\` usw.

Alle Dateien zusammen sind **ein** Programm. Program.cs kann \`Konto\` benutzen, obwohl die Klasse in einer anderen Datei steht – ganz ohne \`import\` oder Verweis.`,
    },
    {
      kind: "rule",
      title: "So geht es im Editor",
      md: `- **Neue Datei** (über dem Editor) legt eine Datei an. Geben Sie den Namen der Klasse ein, z. B. \`Konto\` – die Endung \`.cs\` kommt automatisch dazu, und die Datei startet mit einer leeren Klasse.
- Ein Klick auf einen **Reiter** öffnet die Datei. **Doppelklick** oder der Stift benennt sie um, **✕** löscht sie.
- \`Program.cs\` bleibt immer da, denn dort steht \`Main\`.
- Die **rote Zahl** am Reiter zeigt, wie viele Fehler in dieser Datei stecken. Ein Klick auf eine Meldung unter „Probleme“ springt in die richtige Datei.
- Verlangt eine Aufgabe eine bestimmte Datei, erscheint sie gestrichelt neben den Reitern – ein Klick legt sie an.`,
    },
    {
      kind: "example",
      title: "Zwei Dateien, ein Programm",
      md: `**Program.cs**

\`\`\`csharp
using System;

public class Program
{
    public static void Main()
    {
        Hund bello = new Hund("Bello");
        Console.WriteLine(bello.Bellen());
    }
}
\`\`\`

**Hund.cs**

\`\`\`csharp
using System;

public class Hund
{
    private string name;

    public Hund(string name)
    {
        this.name = name;
    }

    public string Bellen()
    {
        return name + " sagt: Wuff!";
    }
}
\`\`\`

Ausgabe: \`Bello sagt: Wuff!\``,
    },
    {
      kind: "rule",
      title: "Was in jede Datei gehört",
      md: `- Oben die \`using\`-Zeilen, die **diese** Datei braucht (z. B. \`using System.Collections.Generic;\` für \`List\`).
- Dann **genau eine** Klasse mit dem Namen der Datei.
- Klassen, die von außen benutzt werden, sind \`public\`. Was andere Dateien aufrufen sollen (Konstruktor, Eigenschaften, Methoden), muss ebenfalls \`public\` sein.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: `- **Klasse kopiert statt verschoben:** Steht \`class Konto\` in Program.cs **und** in Konto.cs, meldet der Compiler „enthält bereits eine Definition für Konto“. Ausschneiden (Strg+X), nicht kopieren.
- **Methode private:** Program.cs meldet „nicht zugreifbar aufgrund des Schutzgrads“ – der Fehler steht in Program.cs, behoben wird er in der anderen Datei (\`public\` statt \`private\`).
- **Tippfehler im Klassennamen:** \`new Knto()\` findet keine Klasse. Datei- und Klassenname sollten übereinstimmen, dann fällt so etwas schneller auf.
- \`Main\` in zwei Dateien – es darf nur ein Hauptprogramm geben.`,
    },
  ],
  probe: [
    {
      kind: "idea",
      title: "So läuft die Probeklausur",
      md: `Die Probeklausur ist wie die echte Arbeit aufgebaut: **90 Minuten, 100 Punkte**, jedes Thema kommt einmal dran. Meist liest und versteht man Code, statt ihn selbst zu schreiben.

- **Seite 1** · Grundbegriffe (OOP 1) – 7 P
- **Seite 2–4** · Die Klasse Fahrrad, verteilt auf drei Seiten: Attribute und Konstruktoren, Eigenschaften, Methoden (OOP 3 · 4 · 5) – 33 P
- **Seite 5** · UML-Klassendiagramm und Objektdiagramm (OOP 6) – 7 P
- **Seite 6** · Aussagenpaare (NumProg) – 12 P
- **Seite 7** · Fehler finden – 6 P
- **Code 1** · Klasse Kunde nach dem UML von Seite 5 – 20 P
- **Code 2** · Hauptprogramm mit fester Ausgabe – 15 P

Fragetypen: Richtig/Falsch, Multiple Choice, „Was gibt der Code aus?“, Lückentext, Aussagenpaare (0/1/2/3) und Erklärfragen. Erklärfragen bewerten Sie nach dem Abgeben selbst mit der Musterantwort.

**Zeitplan:** 1 Punkt ≈ 1 Minute. Arbeiten Sie die Seiten der Reihe nach ab und heben Sie sich die Code-Aufgaben (ca. 35 Minuten) für den Schluss auf. Bleiben Sie nicht an einer Aufgabe hängen – lieber erst die nächste machen und später zurückkommen.

**Bewertung:** Fragen werden nach „Klausur abgeben“ ausgewertet. Eine gelöste Code-Aufgabe gibt die vollen Punkte, mit Musterlösung 0 Punkte. Notenschlüssel: ab 92 P eine 1, ab 81 eine 2, ab 67 eine 3, ab 50 eine 4, ab 30 eine 5.`,
    },
    {
      kind: "rule",
      title: "Checkliste für jede Klasse",
      md: `1. **Attribute**: \`private\`, camelCase, Datentyp aus der Vorgabe.
2. **Konstruktoren**: heißen wie die Klasse, kein Rückgabetyp. Gleiche Namen von Parameter und Attribut mit \`this.\` unterscheiden.
3. **Eigenschaften**: PascalCase. Nur lesbar → nur \`get\`. Prüfung im \`set\`, der neue Wert steht in \`value\`.
4. **Ungültige Werte**: entweder ignorieren (nicht speichern) oder korrigieren (z. B. auf 0 setzen) – was genau, steht in der Aufgabe.
5. **Methoden** mit Rückgabetyp brauchen auf **jedem** Weg ein \`return\`.
6. Im Konstruktor Werte über die **Eigenschaft** setzen (\`Modell = modell;\`), wenn die Prüfung auch dort gelten soll.`,
    },
    {
      kind: "example",
      title: "Minimum in einer Liste suchen",
      md: `\`\`\`csharp
Fahrrad guenstigstes = fahrraeder[0];
foreach (Fahrrad rad in fahrraeder)
{
    if (rad.Tagespreis < guenstigstes.Tagespreis)
    {
        guenstigstes = rad;
    }
}
\`\`\`

Mit \`<\` bleibt bei Gleichstand das **erste** Element. Vorher prüfen, ob die Liste leer ist – sonst gibt es bei \`fahrraeder[0]\` einen Fehler.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler in der Arbeit",
      md: `- \`code = code;\` im Konstruktor ändert nichts – gemeint ist \`this.code = code;\`.
- \`if (a = b)\` ist eine Zuweisung, verglichen wird mit \`==\`.
- \`get { return Lautstaerke; }\` ruft sich selbst auf (Endlosschleife) – zurückgegeben wird das **Attribut** in Kleinschreibung.
- Grenzen genau lesen: „ab 7 Tagen“ heißt \`>= 7\`, „mehr als 7“ heißt \`> 7\`.
- \`(int)(135 / 10.0)\` ergibt 13 – die Umwandlung schneidet ab, sie rundet nicht.
- Werte im Hauptprogramm **nicht fest eintippen**, sondern über die Methoden berechnen.`,
    },
  ],
  sprint: [
    {
      kind: "idea",
      title: "So läuft der Sprint",
      md: `Der Sprint bringt dich in **8 kurzen Leveln** durch alles aus OOP 1–6 – am Ende steht die komplette **Spielfigur** aus dem Unterricht.

Jedes Level hat drei Schritte:

- **Lesen** – ein paar kurze Karten, nur das Wichtigste
- **Mini-Boss** – Aussagenpaare wie in der Arbeit (0, 1, 2 oder 3)
- **Coden** – du baust im Editor weiter, ab Level 2 an **deinem eigenen Code**`,
    },
    {
      kind: "rule",
      title: "Damit du dranbleibst",
      md: `- Handy weg, Timer an: Neben jedem Level steht, wie lange es ungefähr dauert.
- Nach Level 3 und Level 6: **10 Minuten Pause**.
- Erst selbst versuchen, dann Hinweise. Die Musterlösung ist der letzte Ausweg.`,
    },
    {
      kind: "pitfall",
      title: "Wenn du hängst",
      md: `- Rote Unterstreichung? Maus drauf – da steht, was fehlt.
- Ein Level übersprungen? Im nächsten Level kannst du den **Musterstand** laden und weitermachen.`,
    },
  ],
};
