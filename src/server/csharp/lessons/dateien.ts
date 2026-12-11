import { serializeFiles } from "@/lib/csharp-files";
import { type CSharpLessonDefinition, defineCSharpTasks, programFrame } from "../types";

/**
 * Klassen in eigenen Dateien – wie in Visual Studio: Program.cs enthält nur Main, jede Klasse
 * steht in einer eigenen Datei mit ihrem Namen. Code mit mehreren Dateien wird als Bündel
 * gespeichert (siehe src/lib/csharp-files.ts).
 */

const files = (f: Record<string, string>) => serializeFiles(Object.entries(f).map(([name, code]) => ({ name, code: code.trimEnd() + "\n" })));

const classFile = (body: string) => `using System;\n\n${body.trim()}\n`;

// ---------------------------------------------------------------- Aufgabe 1: Temperatur

const temperaturKlasse = `public class Temperatur
{
    // Attribute
    private double celsius;

    // Konstruktor
    public Temperatur(double celsius)
    {
        this.celsius = celsius;
    }

    // Eigenschaften
    public double Celsius
    {
        get
        {
            return celsius;
        }
    }

    // Methoden
    public double InFahrenheit()
    {
        return celsius * 1.8 + 32;
    }
}`;

const temperaturMain = `Temperatur heute = new Temperatur(21.5);
Console.WriteLine(heute.Celsius + " °C = " + heute.InFahrenheit() + " °F");`;

// ---------------------------------------------------------------- Aufgabe 2: Buch

const buchKlasse = `public class Buch
{
    // Attribute
    private string titel;
    private string autor;
    private bool ausgeliehen;

    // Konstruktor
    public Buch(string titel, string autor)
    {
        this.titel = titel;
        this.autor = autor;
        ausgeliehen = false;
    }

    // Eigenschaften
    public string Titel
    {
        get
        {
            return titel;
        }
    }

    public string Autor
    {
        get
        {
            return autor;
        }
    }

    public bool Ausgeliehen
    {
        get
        {
            return ausgeliehen;
        }
    }

    // Methoden
    public bool Ausleihen()
    {
        if (ausgeliehen)
        {
            return false;
        }
        ausgeliehen = true;
        return true;
    }

    public void Zurueckgeben()
    {
        ausgeliehen = false;
    }

    public string Info()
    {
        if (ausgeliehen)
        {
            return titel + " von " + autor + " (ausgeliehen)";
        }
        return titel + " von " + autor + " (verfügbar)";
    }
}`;

const buchMain = `Buch b1 = new Buch("Momo", "Michael Ende");
Buch b2 = new Buch("Krabat", "Otfried Preußler");

Console.WriteLine(b1.Ausleihen());
Console.WriteLine(b1.Ausleihen());
Console.WriteLine(b1.Info());
Console.WriteLine(b2.Info());`;

// ---------------------------------------------------------------- Aufgabe 3: Warenkorb

const artikelKlasse = `public class Artikel
{
    // Attribute
    private string name;
    private double preis;

    // Konstruktor
    public Artikel(string name, double preis)
    {
        this.name = name;
        if (preis < 0)
        {
            preis = 0;
        }
        this.preis = preis;
    }

    // Eigenschaften
    public string Name
    {
        get
        {
            return name;
        }
    }

    public double Preis
    {
        get
        {
            return preis;
        }
    }
}`;

const warenkorbKlasse = `using System.Collections.Generic;

public class Warenkorb
{
    // Attribute
    private List<Artikel> artikel;

    // Konstruktor
    public Warenkorb()
    {
        artikel = new List<Artikel>();
    }

    // Eigenschaften
    public int Anzahl
    {
        get
        {
            return artikel.Count;
        }
    }

    // Methoden
    public void Hinzufuegen(Artikel a)
    {
        artikel.Add(a);
    }

    public double Gesamtpreis()
    {
        double summe = 0;
        foreach (Artikel a in artikel)
        {
            summe = summe + a.Preis;
        }
        return summe;
    }

    public Artikel TeuersterArtikel()
    {
        Artikel teuerster = null;
        foreach (Artikel a in artikel)
        {
            if (teuerster == null || a.Preis > teuerster.Preis)
            {
                teuerster = a;
            }
        }
        return teuerster;
    }
}`;

const warenkorbMain = `Warenkorb korb = new Warenkorb();
korb.Hinzufuegen(new Artikel("Maus", 12.75));
korb.Hinzufuegen(new Artikel("Mauspad", 2.5));
korb.Hinzufuegen(new Artikel("Headset", 8.25));

Console.WriteLine(korb.Anzahl + " Artikel, " + korb.Gesamtpreis() + " €");
Console.WriteLine("Teuerster: " + korb.TeuersterArtikel().Name);`;

// ---------------------------------------------------------------- Aufgabe 4: Lampe (Fehler suchen)

const lampeMainFalsch = `Lampe flur = new Lampe();
flur.Einschalten();
Console.WriteLine(flur.Raum + ": " + flur.IstAn);`;

const lampeMain = `Lampe flur = new Lampe("Flur");
flur.Einschalten();
Console.WriteLine(flur.Raum + ": " + flur.IstAn);`;

const lampeKlasse = (fehler: boolean) => `public class Lampe
{
    // Attribute
    private string raum;
    private bool an;

    // Konstruktor
    public Lampe(string raum)
    {
        this.raum = raum${fehler ? "" : ";"}
    }

    // Eigenschaften
    public string Raum
    {
        get
        {
            return raum;
        }
    }

    public bool IstAn
    {
        get
        {
            return an;
        }
    }

    // Methoden
    ${fehler ? "private" : "public"} void Einschalten()
    {
        an = true;
    }

    public void Ausschalten()
    {
        an = false;
    }
}`;

const klasseIn = (cls: string) => new RegExp(`\\bclass\\s+${cls}\\b`);

export const dateien: CSharpLessonDefinition = {
  id: "dateien",
  order: 7,
  label: "Dateien",
  title: "Klassen in eigenen Dateien",
  subtitle: "Program.cs und eine Datei pro Klasse – wie in Visual Studio",
  tasks: defineCSharpTasks("dateien", [
    {
      order: 1,
      title: "Klasse auslagern",
      description:
        "In größeren Programmen steht jede Klasse in **einer eigenen Datei**, die genauso heißt wie die Klasse. `Program.cs` enthält nur noch das Hauptprogramm.\n\n" +
        "Der vorgegebene Code steht noch komplett in einer Datei. Teilen Sie ihn auf:\n\n" +
        "- Legen Sie über dem Editor mit **Neue Datei** die Datei `Temperatur.cs` an.\n" +
        "- Verschieben Sie die Klasse `Temperatur` dorthin.\n" +
        "- In `Program.cs` bleibt nur die Klasse `Program` mit `Main`.\n\n" +
        "Das Programm soll danach genau wie vorher laufen.",
      difficulty: "easy",
      topics: ["Dateien", "Program.cs", "Klasse auslagern"],
      givenCode: programFrame(temperaturMain, temperaturKlasse),
      solutionCode: files({ "Program.cs": programFrame(temperaturMain, ""), "Temperatur.cs": classFile(temperaturKlasse) }),
      requirements: [
        "Datei Temperatur.cs mit der Klasse Temperatur",
        "Program.cs enthält die Klasse Temperatur nicht mehr",
        "Das Hauptprogramm gibt die Temperatur in °C und °F aus",
      ],
      files: [
        { name: "Temperatur.cs", title: "Klasse Temperatur steht in Temperatur.cs", contains: klasseIn("Temperatur"), message: "In Temperatur.cs fehlt die Klasse Temperatur." },
        {
          name: "Program.cs",
          title: "Program.cs enthält nur noch das Hauptprogramm",
          notContains: klasseIn("Temperatur"),
          message: "Die Klasse Temperatur steht noch in Program.cs. Verschieben Sie sie (ausschneiden, nicht kopieren).",
        },
      ],
      harness: `
p.KlasseVorhanden("Temperatur");
p.Gleich("21,5 °C in Fahrenheit", 70.7, () => new Temperatur(21.5).InFahrenheit());
p.Gleich("Ausgabe des Hauptprogramms", "21,5 °C = 70,7 °F", () => __Pruefer.Zeilen(p.Hauptprogramm()).FirstOrDefault());
`,
      hints: [
        "Eine Klasse kann in einer anderen Datei stehen – alle Dateien gehören zum selben Programm. Program.cs findet Temperatur trotzdem.",
        "Neue Datei Temperatur.cs anlegen, dann in Program.cs die ganze Klasse Temperatur markieren, ausschneiden (Strg+X) und in Temperatur.cs einfügen (die leere Vorlage dort ersetzen).",
        "Program.cs: using System; public class Program { public static void Main() { … } } – Temperatur.cs: using System; public class Temperatur { … }",
      ],
    },
    {
      order: 2,
      title: "Bibliothek: Buch.cs",
      description:
        "Eine Schulbibliothek verwaltet Bücher. Legen Sie die Datei `Buch.cs` an und programmieren Sie darin die Klasse `Buch`:\n\n" +
        "- Attribute `titel`, `autor` (string) und `ausgeliehen` (bool), alle `private`\n" +
        "- Konstruktor `Buch(string titel, string autor)` – ein neues Buch ist nicht ausgeliehen\n" +
        "- Eigenschaften `Titel`, `Autor`, `Ausgeliehen` (nur `get`)\n" +
        "- `bool Ausleihen()` – ist das Buch schon weg, liefert sie `false` und ändert nichts; sonst wird es ausgeliehen und sie liefert `true`\n" +
        "- `void Zurueckgeben()`\n" +
        "- `string Info()` – z. B. `Momo von Michael Ende (ausgeliehen)` bzw. `… (verfügbar)`\n\n" +
        "In `Program.cs` erzeugen Sie „Momo“ von Michael Ende und „Krabat“ von Otfried Preußler, leihen „Momo“ **zweimal** aus und geben jeweils das Ergebnis aus, danach `Info()` beider Bücher:\n\n" +
        "```\nTrue\nFalse\nMomo von Michael Ende (ausgeliehen)\nKrabat von Otfried Preußler (verfügbar)\n```",
      difficulty: "medium",
      topics: ["Dateien", "Konstruktor", "bool-Methode"],
      solutionCode: files({ "Program.cs": programFrame(buchMain, ""), "Buch.cs": classFile(buchKlasse) }),
      requirements: [
        "Klasse Buch in der Datei Buch.cs",
        "Konstruktor Buch(string, string), Eigenschaften nur lesbar",
        "Ausleihen liefert true/false, Zurueckgeben, Info",
        "Hauptprogramm in Program.cs mit der Ausgabe aus der Aufgabe",
      ],
      files: [
        { name: "Buch.cs", title: "Klasse Buch steht in Buch.cs", contains: klasseIn("Buch"), message: "In Buch.cs fehlt die Klasse Buch." },
        { name: "Program.cs", title: "Program.cs enthält keine Klasse Buch", notContains: klasseIn("Buch"), message: "Die Klasse Buch gehört nach Buch.cs, nicht nach Program.cs." },
      ],
      harness: `
p.AttributePrivat("Buch");
p.Konstruktor("Buch", typeof(string), typeof(string));
p.Eigenschaft("Buch", "Titel", typeof(string), false);
p.Eigenschaft("Buch", "Autor", typeof(string), false);
p.Eigenschaft("Buch", "Ausgeliehen", typeof(bool), false);
p.Methode("Buch", "Ausleihen", typeof(bool));
p.Methode("Buch", "Zurueckgeben", typeof(void));
p.Methode("Buch", "Info", typeof(string));
p.Gleich("Neues Buch ist verfügbar", false, () => new Buch("Tschick", "Wolfgang Herrndorf").Ausgeliehen);
p.Gleich("Erstes Ausleihen klappt", true, () => new Buch("Tschick", "Wolfgang Herrndorf").Ausleihen());
p.Gleich("Zweites Ausleihen wird abgelehnt", "False|True", () => { var b = new Buch("Tschick", "W. H."); b.Ausleihen(); return b.Ausleihen() + "|" + b.Ausgeliehen; });
p.Gleich("Zurückgeben macht es wieder verfügbar", "False|True", () => { var b = new Buch("Tschick", "W. H."); b.Ausleihen(); b.Zurueckgeben(); return b.Ausgeliehen + "|" + b.Ausleihen(); });
p.Gleich("Info verfügbar", "Tschick von Wolfgang Herrndorf (verfügbar)", () => new Buch("Tschick", "Wolfgang Herrndorf").Info());
p.Gleich("Info ausgeliehen", "Tschick von Wolfgang Herrndorf (ausgeliehen)", () => { var b = new Buch("Tschick", "Wolfgang Herrndorf"); b.Ausleihen(); return b.Info(); });
p.Gleich("Ausgabe des Hauptprogramms", "True|False|Momo von Michael Ende (ausgeliehen)|Krabat von Otfried Preußler (verfügbar)", () => string.Join("|", __Pruefer.Zeilen(p.Hauptprogramm())));
`,
      hints: [
        "Erst Buch.cs anlegen – die Vorlage enthält schon public class Buch { }. Dann Attribute, Konstruktor, Eigenschaften und Methoden ergänzen wie in OOP 3 bis 5.",
        "Ausleihen: if (ausgeliehen) { return false; } – sonst ausgeliehen = true; return true; – Info setzt den Text mit + zusammen und unterscheidet mit if.",
        "Program.cs: Buch b1 = new Buch(\"Momo\", \"Michael Ende\"); … Console.WriteLine(b1.Ausleihen()); zweimal, dann Console.WriteLine(b1.Info()); und Console.WriteLine(b2.Info());",
      ],
    },
    {
      order: 3,
      title: "Warenkorb: drei Dateien",
      description:
        "Für einen Gaming-Shop brauchen Sie **zwei Klassen in zwei eigenen Dateien** – und eine Klasse benutzt die andere.\n\n" +
        "**Artikel.cs** – Klasse `Artikel`:\n\n" +
        "- Attribute `name` (string) und `preis` (double), private\n" +
        "- Konstruktor `Artikel(string name, double preis)` – ein negativer Preis wird zu 0\n" +
        "- Eigenschaften `Name` und `Preis` (nur `get`)\n\n" +
        "**Warenkorb.cs** – Klasse `Warenkorb`:\n\n" +
        "- Attribut `artikel` vom Typ `List<Artikel>`, im Konstruktor `Warenkorb()` als leere Liste anlegen\n" +
        "- Eigenschaft `Anzahl` (int, nur `get`) – wie viele Artikel im Korb liegen\n" +
        "- `void Hinzufuegen(Artikel a)`\n" +
        "- `double Gesamtpreis()` – Summe aller Preise\n" +
        "- `Artikel TeuersterArtikel()` – der Artikel mit dem höchsten Preis, bei leerem Korb `null`\n\n" +
        "**Program.cs**: Legen Sie eine Maus für 12,75 €, ein Mauspad für 2,50 € und ein Headset für 8,25 € in den Korb und geben Sie aus:\n\n" +
        "```\n3 Artikel, 23,5 €\nTeuerster: Maus\n```\n\n" +
        "Tipp: Für `List` braucht `Warenkorb.cs` oben `using System.Collections.Generic;`.",
      difficulty: "hard",
      topics: ["Dateien", "List<T>", "Klasse benutzt Klasse", "foreach"],
      solutionCode: files({
        "Program.cs": programFrame(warenkorbMain, ""),
        "Artikel.cs": classFile(artikelKlasse),
        "Warenkorb.cs": classFile(warenkorbKlasse),
      }),
      requirements: [
        "Klasse Artikel in Artikel.cs, Klasse Warenkorb in Warenkorb.cs",
        "Negativer Preis wird zu 0",
        "Anzahl, Hinzufuegen, Gesamtpreis und TeuersterArtikel (leerer Korb: null)",
        "Hauptprogramm mit der Ausgabe aus der Aufgabe",
      ],
      files: [
        { name: "Artikel.cs", title: "Klasse Artikel steht in Artikel.cs", contains: klasseIn("Artikel"), message: "In Artikel.cs fehlt die Klasse Artikel." },
        { name: "Warenkorb.cs", title: "Klasse Warenkorb steht in Warenkorb.cs", contains: klasseIn("Warenkorb"), message: "In Warenkorb.cs fehlt die Klasse Warenkorb." },
        {
          name: "Program.cs",
          title: "Program.cs enthält nur das Hauptprogramm",
          notContains: /\bclass\s+(?:Artikel|Warenkorb)\b/,
          message: "Artikel und Warenkorb gehören in ihre eigenen Dateien, nicht nach Program.cs.",
        },
      ],
      harness: `
p.AttributePrivat("Artikel");
p.AttributePrivat("Warenkorb");
p.Konstruktor("Artikel", typeof(string), typeof(double));
p.Eigenschaft("Artikel", "Name", typeof(string), false);
p.Eigenschaft("Artikel", "Preis", typeof(double), false);
p.Eigenschaft("Warenkorb", "Anzahl", typeof(int), false);
p.Methode("Warenkorb", "Hinzufuegen", typeof(void), typeof(Artikel));
p.Methode("Warenkorb", "Gesamtpreis", typeof(double));
p.Methode("Warenkorb", "TeuersterArtikel", typeof(Artikel));
p.Gleich("Artikel speichert Name und Preis", "Tastatur|49,9", () => { var a = new Artikel("Tastatur", 49.9); return a.Name + "|" + a.Preis.ToString(System.Globalization.CultureInfo.GetCultureInfo("de-DE")); });
p.Gleich("Negativer Preis wird zu 0", 0.0, () => new Artikel("Fehler", -5).Preis);
p.Gleich("Leerer Korb", "0|0", () => { var k = new Warenkorb(); return k.Anzahl + "|" + k.Gesamtpreis(); });
p.Gleich("Leerer Korb: kein teuerster Artikel", true, () => new Warenkorb().TeuersterArtikel() == null);
p.Gleich("Anzahl nach zwei Artikeln", 2, () => { var k = new Warenkorb(); k.Hinzufuegen(new Artikel("A", 1)); k.Hinzufuegen(new Artikel("B", 2)); return k.Anzahl; });
p.Gleich("Gesamtpreis", 31.0, () => { var k = new Warenkorb(); k.Hinzufuegen(new Artikel("A", 10.5)); k.Hinzufuegen(new Artikel("B", 20.5)); return k.Gesamtpreis(); });
p.Gleich("Teuerster Artikel steht nicht vorne", "Monitor", () => { var k = new Warenkorb(); k.Hinzufuegen(new Artikel("Kabel", 5)); k.Hinzufuegen(new Artikel("Monitor", 199)); k.Hinzufuegen(new Artikel("Maus", 20)); return k.TeuersterArtikel().Name; });
p.Gleich("Ausgabe des Hauptprogramms", "3 Artikel, 23,5 €|Teuerster: Maus", () => string.Join("|", __Pruefer.Zeilen(p.Hauptprogramm())));
`,
      hints: [
        "Legen Sie zwei neue Dateien an. Warenkorb kennt Artikel, obwohl Artikel in einer anderen Datei steht – alle Dateien sind ein Programm.",
        "Warenkorb: private List<Artikel> artikel; im Konstruktor artikel = new List<Artikel>(); – Anzahl liefert artikel.Count; Gesamtpreis und TeuersterArtikel laufen mit foreach über die Liste.",
        "TeuersterArtikel: Artikel teuerster = null; foreach (Artikel a in artikel) { if (teuerster == null || a.Preis > teuerster.Preis) { teuerster = a; } } return teuerster;",
      ],
    },
    {
      order: 4,
      title: "Fehler in zwei Dateien",
      description:
        "Der vorgegebene Code besteht aus `Program.cs` und `Lampe.cs` und lässt sich nicht übersetzen. Übernehmen Sie ihn in den Editor – die roten Zahlen an den Reitern zeigen, in welcher Datei wie viele Fehler stecken.\n\n" +
        "Beheben Sie alle Fehler, ohne die Idee des Programms zu ändern. Am Ende soll das Programm ausgeben:\n\n" +
        "```\nFlur: True\n```\n\n" +
        "Achtung: Ein Fehler wird in `Program.cs` gemeldet, muss aber in `Lampe.cs` behoben werden.",
      difficulty: "medium",
      topics: ["Dateien", "Fehlersuche", "public/private"],
      givenCode: files({ "Program.cs": programFrame(lampeMainFalsch, ""), "Lampe.cs": classFile(lampeKlasse(true)) }),
      solutionCode: files({ "Program.cs": programFrame(lampeMain, ""), "Lampe.cs": classFile(lampeKlasse(false)) }),
      requirements: ["Code lässt sich übersetzen", "Einschalten ist von außen aufrufbar", "Ausgabe: Flur: True"],
      files: [{ name: "Lampe.cs", title: "Klasse Lampe steht in Lampe.cs", contains: klasseIn("Lampe"), message: "In Lampe.cs fehlt die Klasse Lampe." }],
      harness: `
p.Konstruktor("Lampe", typeof(string));
p.Methode("Lampe", "Einschalten", typeof(void));
p.Gleich("Einschalten und Ausschalten", "True|False", () => { var l = new Lampe("Bad"); l.Einschalten(); var a = l.IstAn; l.Ausschalten(); return a + "|" + l.IstAn; });
p.Gleich("Raum", "Küche", () => new Lampe("Küche").Raum);
p.Gleich("Ausgabe des Hauptprogramms", "Flur: True", () => __Pruefer.Zeilen(p.Hauptprogramm()).FirstOrDefault());
`,
      hints: [
        "Es sind drei Fehler: zwei in Lampe.cs, einer in Program.cs. Klicken Sie im Bereich „Probleme“ auf eine Meldung – der Editor springt in die richtige Datei.",
        "Lampe.cs: Am Ende einer Anweisung fehlt ein Semikolon, und eine Methode ist private, obwohl Program sie aufruft. Program.cs: Der Konstruktor verlangt einen Raum.",
        "this.raum = raum; – public void Einschalten() – new Lampe(\"Flur\")",
      ],
    },
  ]),
};
