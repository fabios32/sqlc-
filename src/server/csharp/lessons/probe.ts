import type { SprintPair } from "@/lib/csharp-types";
import { type CSharpLessonDefinition, defineCSharpTasks, programFrame } from "../types";

/**
 * Probeklausur – 90 Minuten, Teil A (Aussagenpaare) und Teil B (Code), eigene Aufgaben rund um einen Fahrradverleih. Sie kombinieren alles aus
 * OOP 1–6: private Attribute, Eigenschaften mit Prüfung, überladene Konstruktoren mit this,
 * Methoden mit Rückgabewert, Listen von Objekten, Fehlersuche und ein Hauptprogramm mit fester Ausgabe.
 */

// ---------------------------------------------------------------- Teil A: Aussagenpaare (NumProg)

const teilA: SprintPair[] = [
  { a: "Eine Klasse ist der Bauplan, ein Objekt ein konkretes Exemplar dieser Klasse.", b: "Von einer Klasse kann man nur ein einziges Objekt erzeugen.", answer: 1, why: "Aus einem Bauplan kann man beliebig viele Objekte mit `new` erzeugen." },
  { a: "Objekte werden mit dem Schlüsselwort `new` erzeugt.", b: "Jedes Objekt hat seine eigenen Attributwerte.", answer: 3, why: "Zwei Fahrräder haben z. B. verschiedene Rahmennummern." },
  { a: "Private Attribute kann man von außerhalb der Klasse direkt ändern.", b: "Datenkapselung heißt: Attribute sind private, der Zugriff läuft über Eigenschaften oder Methoden.", answer: 2, why: "`private` heißt gerade: nur innerhalb der Klasse erreichbar." },
  { a: "Im get-Block steht der neue Wert in `value`.", b: "Eine Eigenschaft ohne set-Block ist von außen nur lesbar.", answer: 2, why: "`value` gibt es nur im set-Block. Der get-Block liefert den Wert mit `return`." },
  { a: "Eine Eigenschaft hat immer den Rückgabetyp `void`.", b: "Der set-Block gibt den neuen Wert mit `return` zurück.", answer: 0, why: "Eine Eigenschaft hat einen Datentyp (z. B. `int`). Der set-Block speichert nur, er gibt nichts zurück." },
  { a: "Ein Konstruktor heißt wie die Klasse und hat keinen Rückgabetyp.", b: "Der Konstruktor wird automatisch bei `new` aufgerufen.", answer: 3, why: "Darum steht bei `new Fahrrad(…)` der Klassenname mit Klammern." },
  { a: "Schreibt man einen eigenen Konstruktor mit Parametern, gibt es den Standardkonstruktor ohne Parameter nicht mehr automatisch.", b: "Eine Klasse darf nur einen einzigen Konstruktor haben.", answer: 1, why: "Mehrere Konstruktoren mit verschiedenen Parametern sind erlaubt (Überladung)." },
  { a: "`this.name = name;` speichert den Parameter `name` im Attribut `name`.", b: "`this` steht für die Klasse, nicht für das aktuelle Objekt.", answer: 1, why: "`this` ist immer das Objekt, mit dem gerade gearbeitet wird." },
  { a: "Eine Methode mit Rückgabetyp `void` gibt einen Wert mit `return` zurück.", b: "Eine Methode mit Rückgabetyp `bool` muss auf jedem Weg `true` oder `false` zurückgeben.", answer: 2, why: "`void` heißt: kein Rückgabewert." },
  { a: "Methoden ruft man über das Objekt auf, z. B. `rad.Ausleihen();`.", b: "Zwei Methoden dürfen gleich heißen, wenn sich ihre Parameterlisten unterscheiden.", answer: 3, why: "Gleicher Name mit anderen Parametern ist Überladung." },
  { a: "Im UML-Klassendiagramm steht – für private und + für public.", b: "Im Klassendiagramm stehen die konkreten Werte, z. B. `modell = \"City-Bike\"`.", answer: 1, why: "Konkrete Werte zeigt das Objektdiagramm, nicht das Klassendiagramm." },
  { a: "Ein Objektdiagramm zeigt ein konkretes Objekt mit seinen Attributwerten.", b: "In UML steht der Rückgabetyp vor dem Methodennamen, z. B. `+ bool Ausleihen()`.", answer: 1, why: "In UML steht der Typ hinten: `+ Ausleihen() : bool`." },
];

// ---------------------------------------------------------------- Klasse Fahrrad

const fahrradKopf = `public class Fahrrad
{
    // Attribute
    private string rahmennummer;
    private string modell;
    private double tagespreis;
    private bool verliehen;

    // Konstruktoren
    public Fahrrad(string rahmennummer, string modell, double tagespreis)
    {
        this.rahmennummer = rahmennummer;
        Modell = modell;
        this.tagespreis = 15;      // Standardpreis, falls der übergebene Preis ungültig ist
        Tagespreis = tagespreis;
        verliehen = false;
    }

    public Fahrrad(string rahmennummer, string modell)
    {
        this.rahmennummer = rahmennummer;
        Modell = modell;
        tagespreis = 15;
        verliehen = false;
    }

    // Eigenschaften
    public string Rahmennummer
    {
        get
        {
            return rahmennummer;
        }
    }

    public string Modell
    {
        get
        {
            return modell;
        }
        set
        {
            if (value == "")
            {
                modell = "Unbekannt";
            }
            else
            {
                modell = value;
            }
        }
    }

    public double Tagespreis
    {
        get
        {
            return tagespreis;
        }
        set
        {
            if (value > 0)
            {
                tagespreis = value;
            }
        }
    }

    public bool Verliehen
    {
        get
        {
            return verliehen;
        }
    }
`;

const fahrradMethoden = `
    // Methoden
    public bool Ausleihen()
    {
        if (verliehen)
        {
            return false;
        }
        verliehen = true;
        return true;
    }

    public void Zurueckgeben()
    {
        verliehen = false;
    }

    public double Mietpreis(int tage)
    {
        if (tage < 1)
        {
            return 0;
        }
        double preis = tage * tagespreis;
        if (tage >= 7)
        {
            preis = preis * 0.9;
        }
        return preis;
    }

    public string Info()
    {
        string status = "frei";
        if (verliehen)
        {
            status = "verliehen";
        }
        return modell + " (" + rahmennummer + "): " + tagespreis + " € pro Tag, " + status;
    }
`;

const ende = "}";
const fahrradOhneMethoden = fahrradKopf + ende;
const fahrradKomplett = fahrradKopf + fahrradMethoden + ende;

// ---------------------------------------------------------------- Klasse Kunde

const kundeKlasse = `public class Kunde
{
    // Attribute
    private string name;
    private int bonuspunkte;

    // Konstruktoren
    public Kunde(string name)
    {
        this.name = name;
        bonuspunkte = 0;
    }

    public Kunde(string name, int bonuspunkte)
    {
        this.name = name;
        if (bonuspunkte < 0)
        {
            bonuspunkte = 0;
        }
        this.bonuspunkte = bonuspunkte;
    }

    // Eigenschaften
    public string Name
    {
        get
        {
            return name;
        }
    }

    public int Bonuspunkte
    {
        get
        {
            return bonuspunkte;
        }
    }

    // Methoden
    public void PunkteSammeln(double betrag)
    {
        if (betrag <= 0)
        {
            return;
        }
        bonuspunkte = bonuspunkte + (int)(betrag / 10);
    }

    public bool PunkteEinloesen(int punkte)
    {
        if (punkte <= 0 || punkte > bonuspunkte)
        {
            return false;
        }
        bonuspunkte = bonuspunkte - punkte;
        return true;
    }
}`;

// ---------------------------------------------------------------- Klasse Verleih (Liste)

const verleihKlasse = `public class Verleih
{
    // Attribute
    private List<Fahrrad> fahrraeder = new List<Fahrrad>();

    // Eigenschaften
    public int Anzahl
    {
        get
        {
            return fahrraeder.Count;
        }
    }

    // Methoden
    public void Hinzufuegen(Fahrrad rad)
    {
        fahrraeder.Add(rad);
    }

    public int AnzahlFrei()
    {
        int anzahl = 0;
        foreach (Fahrrad rad in fahrraeder)
        {
            if (!rad.Verliehen)
            {
                anzahl = anzahl + 1;
            }
        }
        return anzahl;
    }

    public Fahrrad Guenstigstes()
    {
        if (fahrraeder.Count == 0)
        {
            return null;
        }
        Fahrrad guenstigstes = fahrraeder[0];
        foreach (Fahrrad rad in fahrraeder)
        {
            if (rad.Tagespreis < guenstigstes.Tagespreis)
            {
                guenstigstes = rad;
            }
        }
        return guenstigstes;
    }
}`;

/** Wie programFrame, aber mit using System.Collections.Generic für List<T>. */
const mitListe = (main: string, classes: string) => programFrame(main, classes).replace("using System;\n", "using System;\nusing System.Collections.Generic;\n");

// ---------------------------------------------------------------- Fehlersuche: Fahrradschloss

const schlossFehlerhaft = `class Fahrradschloss
{
    public int code;
    private bool offen;

    public Fahrradschloss(int code)
    {
        code = code;
        offen = false;
    }

    public bool Offen
    {
        get
        {
            return offen;
        }
    }

    public bool Oeffnen(int eingabe)
    {
        if (eingabe = code)
        {
            offen = true;
        }
        return offen;
    }

    public void Schliessen()
    {
        offen = true;
    }
}`;

const schlossRichtig = `class Fahrradschloss
{
    private int code;
    private bool offen;

    public Fahrradschloss(int code)
    {
        this.code = code;
        offen = false;
    }

    public bool Offen
    {
        get
        {
            return offen;
        }
    }

    public bool Oeffnen(int eingabe)
    {
        if (eingabe == code)
        {
            offen = true;
        }
        return offen;
    }

    public void Schliessen()
    {
        offen = false;
    }
}`;

const schlossMain = `Fahrradschloss schloss = new Fahrradschloss(4711);
Console.WriteLine(schloss.Oeffnen(1234));
Console.WriteLine(schloss.Oeffnen(4711));
schloss.Schliessen();
Console.WriteLine(schloss.Offen);`;

// ---------------------------------------------------------------- Hauptprogramm

const hauptprogramm = `Fahrrad city = new Fahrrad("R-101", "City-Bike", 12);
Fahrrad trekking = new Fahrrad("R-102", "Trekkingrad");
Kunde lena = new Kunde("Lena");

Console.WriteLine(city.Ausleihen());
Console.WriteLine(city.Ausleihen());
Console.WriteLine(city.Info());

double preis = trekking.Mietpreis(10);
Console.WriteLine("Miete für 10 Tage: " + preis + " €");

lena.PunkteSammeln(preis);
Console.WriteLine(lena.Name + " hat " + lena.Bonuspunkte + " Bonuspunkte");

city.Tagespreis = -3;
Console.WriteLine("Ungültiger Preis – bleibt bei " + city.Tagespreis + " €");`;

const fahrradStruktur = `
p.AttributePrivat("Fahrrad");
p.Attribut("Fahrrad", "rahmennummer", typeof(string), false);
p.Attribut("Fahrrad", "modell", typeof(string), false);
p.Attribut("Fahrrad", "tagespreis", typeof(double), false);
p.Attribut("Fahrrad", "verliehen", typeof(bool), false);
p.Eigenschaft("Fahrrad", "Rahmennummer", typeof(string), false);
p.Eigenschaft("Fahrrad", "Modell", typeof(string), true);
p.Eigenschaft("Fahrrad", "Tagespreis", typeof(double), true);
p.Eigenschaft("Fahrrad", "Verliehen", typeof(bool), false);
`;

export const probe: CSharpLessonDefinition = {
  id: "probe",
  order: 7,
  label: "Probe",
  title: "Probeklausur Fahrradverleih",
  subtitle: "90 Minuten · 100 Punkte · jedes Thema aus OOP 1–6 und NumProg",
  mode: "exam",
  exam: { minutes: 90, pairPoints: 2, pairs: teilA },
  tasks: defineCSharpTasks("probe", [
    {
      order: 1,
      title: "Klasse Fahrrad nach Vorgabe",
      points: 20,
      examTopic: "OOP 1 · 3 · 6",
      description:
        "Ein Fahrradverleih möchte seine Räder verwalten. Setzen Sie die Klasse `Fahrrad` nach dieser Vorgabe um:\n\n" +
        "```\n" +
        "Fahrrad\n" +
        "-------------------------------------------\n" +
        "- rahmennummer : string\n" +
        "- modell : string\n" +
        "- tagespreis : double\n" +
        "- verliehen : bool\n" +
        "-------------------------------------------\n" +
        "+ Fahrrad(rahmennummer : string, modell : string, tagespreis : double)\n" +
        "+ Fahrrad(rahmennummer : string, modell : string)\n" +
        "+ Rahmennummer : string   «get»\n" +
        "+ Modell : string         «get, set»\n" +
        "+ Tagespreis : double     «get, set»\n" +
        "+ Verliehen : bool        «get»\n" +
        "```\n\n" +
        "Regeln:\n\n" +
        "- Ein neues Fahrrad ist nie verliehen.\n" +
        "- Ohne Preisangabe kostet ein Fahrrad 15 € pro Tag.\n" +
        "- Ein leeres Modell wird zu „Unbekannt“ – auch im Konstruktor.\n" +
        "- Ein Tagespreis von 0 oder weniger wird ignoriert, der alte Preis bleibt erhalten. Ist der Preis schon im Konstruktor ungültig, gilt der Standardpreis von 15 €.\n\n" +
        "Tipp: Setzen Sie Modell und Preis im Konstruktor über die Eigenschaften (`Modell = modell;`), dann greifen die Prüfungen automatisch.",
      difficulty: "medium",
      topics: ["UML", "private Attribute", "Eigenschaften", "Überladung", "Prüfung im set"],
      solutionCode: programFrame('Fahrrad rad = new Fahrrad("R-101", "City-Bike", 12);\nConsole.WriteLine(rad.Modell + ": " + rad.Tagespreis + " €");', fahrradOhneMethoden),
      requirements: [
        "Vier private Attribute wie in der Vorgabe",
        "Rahmennummer und Verliehen nur lesbar, Modell und Tagespreis lesen und schreiben",
        "Zwei Konstruktoren, ohne Preisangabe 15 € pro Tag",
        "Leeres Modell wird zu „Unbekannt“",
        "Tagespreis ≤ 0 wird ignoriert (im Konstruktor: 15 €)",
      ],
      harness:
        fahrradStruktur +
        `
p.Konstruktor("Fahrrad", typeof(string), typeof(string), typeof(double));
p.Konstruktor("Fahrrad", typeof(string), typeof(string));
p.KeinStandardkonstruktor("Fahrrad");
p.Gleich("Konstruktor mit Preis", "R-101|City-Bike|12|False", () => { var f = new Fahrrad("R-101", "City-Bike", 12); return f.Rahmennummer + "|" + f.Modell + "|" + f.Tagespreis + "|" + f.Verliehen; });
p.Gleich("Konstruktor ohne Preis: 15 €", 15.0, () => new Fahrrad("R-102", "Trekkingrad").Tagespreis);
p.Gleich("Ohne Preis: nicht verliehen", false, () => new Fahrrad("R-102", "Trekkingrad").Verliehen);
p.Gleich("Leeres Modell im Konstruktor", "Unbekannt", () => new Fahrrad("R-103", "", 10).Modell);
p.Gleich("Leeres Modell im zweiten Konstruktor", "Unbekannt", () => new Fahrrad("R-103", "").Modell);
p.Gleich("Modell ändern", "E-Bike", () => { var f = new Fahrrad("R-104", "Stadtrad", 10); f.Modell = "E-Bike"; return f.Modell; });
p.Gleich("Leeres Modell über die Eigenschaft", "Unbekannt", () => { var f = new Fahrrad("R-104", "Stadtrad", 10); f.Modell = ""; return f.Modell; });
p.Gleich("Tagespreis ändern", 18.5, () => { var f = new Fahrrad("R-105", "Rennrad", 20); f.Tagespreis = 18.5; return f.Tagespreis; });
p.Gleich("Tagespreis 0 wird ignoriert", 20.0, () => { var f = new Fahrrad("R-106", "Rennrad", 20); f.Tagespreis = 0; return f.Tagespreis; });
p.Gleich("Tagespreis -5 wird ignoriert", 20.0, () => { var f = new Fahrrad("R-106", "Rennrad", 20); f.Tagespreis = -5; return f.Tagespreis; });
p.Gleich("Negativer Preis im Konstruktor: 15 €", 15.0, () => new Fahrrad("R-107", "Rennrad", -1).Tagespreis);
`,
      hints: [
        "Arbeiten Sie die Vorgabe von oben nach unten ab: erst die Attribute (–, also private), dann die Konstruktoren, dann die Eigenschaften (+, also public).",
        "Rahmennummer und Verliehen haben nur einen get-Block. Im set-Block von Tagespreis wird value nur gespeichert, wenn er größer als 0 ist. Der zweite Konstruktor setzt tagespreis = 15.",
        "Aufbau: public Fahrrad(string rahmennummer, string modell, double tagespreis) { this.rahmennummer = rahmennummer; Modell = modell; this.tagespreis = 15; Tagespreis = tagespreis; verliehen = false; } – set von Tagespreis: if (value > 0) { tagespreis = value; }",
      ],
    },
    {
      order: 2,
      title: "Ausleihen, Zurückgeben, Mietpreis",
      points: 16,
      examTopic: "OOP 5",
      description:
        "Ergänzen Sie die Klasse `Fahrrad` (unten vorgegeben) um vier Methoden:\n\n" +
        "- `bool Ausleihen()` – ist das Rad schon verliehen, passiert nichts und die Methode gibt `false` zurück. Sonst wird es verliehen und die Methode gibt `true` zurück.\n" +
        "- `void Zurueckgeben()` – das Rad ist wieder frei.\n" +
        "- `double Mietpreis(int tage)` – Tage × Tagespreis. **Ab 7 Tagen gibt es 10 % Rabatt.** Bei weniger als einem Tag ist der Preis 0.\n" +
        "- `string Info()` – z. B. `City-Bike (R-101): 12 € pro Tag, frei` bzw. `… verliehen`.",
      difficulty: "medium",
      topics: ["Methoden", "Rückgabewert", "bool", "Rabatt berechnen"],
      givenCode: programFrame('Fahrrad rad = new Fahrrad("R-101", "City-Bike", 12);\n// Methoden hier ausprobieren', fahrradKopf + "\n    // Methoden\n\n" + ende),
      solutionCode: programFrame(
        'Fahrrad rad = new Fahrrad("R-101", "City-Bike", 12);\nConsole.WriteLine(rad.Ausleihen());\nConsole.WriteLine(rad.Info());\nConsole.WriteLine(rad.Mietpreis(7));',
        fahrradKomplett,
      ),
      requirements: [
        "Methoden bool Ausleihen(), void Zurueckgeben(), double Mietpreis(int), string Info()",
        "Ein verliehenes Rad kann nicht noch einmal ausgeliehen werden",
        "Ab 7 Tagen 10 % Rabatt",
        "Weniger als 1 Tag kostet 0",
        "Info im Format „Modell (Rahmennummer): Preis € pro Tag, frei/verliehen“",
      ],
      harness: `
p.AttributePrivat("Fahrrad");
p.Methode("Fahrrad", "Ausleihen", typeof(bool));
p.Methode("Fahrrad", "Zurueckgeben", typeof(void));
p.Methode("Fahrrad", "Mietpreis", typeof(double), typeof(int));
p.Methode("Fahrrad", "Info", typeof(string));
p.Gleich("Erstes Ausleihen klappt", true, () => new Fahrrad("R-1", "City-Bike", 12).Ausleihen());
p.Gleich("Danach verliehen", true, () => { var f = new Fahrrad("R-1", "City-Bike", 12); f.Ausleihen(); return f.Verliehen; });
p.Gleich("Zweites Ausleihen klappt nicht", false, () => { var f = new Fahrrad("R-1", "City-Bike", 12); f.Ausleihen(); return f.Ausleihen(); });
p.Gleich("Zweites Ausleihen: bleibt verliehen", true, () => { var f = new Fahrrad("R-1", "City-Bike", 12); f.Ausleihen(); f.Ausleihen(); return f.Verliehen; });
p.Gleich("Zurückgeben macht das Rad frei", false, () => { var f = new Fahrrad("R-1", "City-Bike", 12); f.Ausleihen(); f.Zurueckgeben(); return f.Verliehen; });
p.Gleich("Nach Rückgabe wieder ausleihbar", true, () => { var f = new Fahrrad("R-1", "City-Bike", 12); f.Ausleihen(); f.Zurueckgeben(); return f.Ausleihen(); });
p.Gleich("Mietpreis 1 Tag", 12.0, () => new Fahrrad("R-1", "City-Bike", 12).Mietpreis(1));
p.Gleich("Mietpreis 6 Tage (ohne Rabatt)", 72.0, () => new Fahrrad("R-1", "City-Bike", 12).Mietpreis(6));
p.Gleich("Mietpreis 7 Tage (10 % Rabatt)", 75.6, () => new Fahrrad("R-1", "City-Bike", 12).Mietpreis(7));
p.Gleich("Mietpreis 10 Tage mit 15 €", 135.0, () => new Fahrrad("R-2", "Trekkingrad").Mietpreis(10));
p.Gleich("0 Tage kosten 0", 0.0, () => new Fahrrad("R-1", "City-Bike", 12).Mietpreis(0));
p.Gleich("-3 Tage kosten 0", 0.0, () => new Fahrrad("R-1", "City-Bike", 12).Mietpreis(-3));
p.Gleich("Info, frei", "City-Bike (R-101): 12 € pro Tag, frei", () => new Fahrrad("R-101", "City-Bike", 12).Info());
p.Gleich("Info, verliehen", "Trekkingrad (R-102): 15 € pro Tag, verliehen", () => { var f = new Fahrrad("R-102", "Trekkingrad"); f.Ausleihen(); return f.Info(); });
`,
      hints: [
        "Jede Methode liest oder ändert die Attribute des Objekts. Methoden mit Rückgabetyp (bool, double, string) müssen auf jedem Weg ein return haben.",
        "Ausleihen: zuerst prüfen, ob verliehen schon true ist – dann sofort return false;. Mietpreis: erst den Normalpreis ausrechnen, dann bei tage >= 7 mit 0.9 multiplizieren.",
        "Aufbau Mietpreis: if (tage < 1) { return 0; } double preis = tage * tagespreis; if (tage >= 7) { preis = preis * 0.9; } return preis;",
      ],
    },
    {
      order: 3,
      title: "Klasse Kunde mit Bonuspunkten",
      points: 14,
      examTopic: "OOP 4",
      description:
        "Schreiben Sie die Klasse `Kunde` selbst:\n\n" +
        "- private Attribute `name` (string) und `bonuspunkte` (int)\n" +
        "- Eigenschaften `Name` und `Bonuspunkte` – beide nur lesbar\n" +
        "- Konstruktor `Kunde(string name)` – startet mit 0 Bonuspunkten\n" +
        "- Konstruktor `Kunde(string name, int bonuspunkte)` – negative Startpunkte werden zu 0\n" +
        "- `void PunkteSammeln(double betrag)` – für **je volle 10 €** gibt es einen Punkt (bei 135 € also 13 Punkte). Beträge von 0 oder weniger werden ignoriert.\n" +
        "- `bool PunkteEinloesen(int punkte)` – zieht die Punkte ab und gibt `true` zurück. Reichen die Punkte nicht oder ist die Zahl nicht positiv, ändert sich nichts und es kommt `false` zurück.\n\n" +
        "Tipp: `(int)(betrag / 10)` schneidet die Nachkommastellen ab.",
      difficulty: "medium",
      topics: ["Klasse schreiben", "Konstruktoren", "this", "Typumwandlung", "bool-Rückgabe"],
      solutionCode: programFrame(
        'Kunde lena = new Kunde("Lena");\nlena.PunkteSammeln(135);\nConsole.WriteLine(lena.Name + ": " + lena.Bonuspunkte + " Punkte");',
        kundeKlasse,
      ),
      requirements: [
        "Private Attribute name und bonuspunkte",
        "Eigenschaften Name und Bonuspunkte, nur lesbar",
        "Zwei Konstruktoren, negative Startpunkte werden zu 0",
        "Je volle 10 € ein Punkt",
        "Einlösen nur bei genug Punkten",
      ],
      harness: `
p.AttributePrivat("Kunde");
p.Attribut("Kunde", "name", typeof(string), false);
p.Attribut("Kunde", "bonuspunkte", typeof(int), false);
p.Eigenschaft("Kunde", "Name", typeof(string), false);
p.Eigenschaft("Kunde", "Bonuspunkte", typeof(int), false);
p.Konstruktor("Kunde", typeof(string));
p.Konstruktor("Kunde", typeof(string), typeof(int));
p.Methode("Kunde", "PunkteSammeln", typeof(void), typeof(double));
p.Methode("Kunde", "PunkteEinloesen", typeof(bool), typeof(int));
p.Gleich("Neuer Kunde", "Lena|0", () => { var k = new Kunde("Lena"); return k.Name + "|" + k.Bonuspunkte; });
p.Gleich("Kunde mit Startpunkten", "Ben|25", () => { var k = new Kunde("Ben", 25); return k.Name + "|" + k.Bonuspunkte; });
p.Gleich("Negative Startpunkte werden 0", 0, () => new Kunde("Ben", -10).Bonuspunkte);
p.Gleich("135 € ergeben 13 Punkte", 13, () => { var k = new Kunde("Lena"); k.PunkteSammeln(135); return k.Bonuspunkte; });
p.Gleich("9,99 € ergeben 0 Punkte", 0, () => { var k = new Kunde("Lena"); k.PunkteSammeln(9.99); return k.Bonuspunkte; });
p.Gleich("Genau 10 € ergeben 1 Punkt", 1, () => { var k = new Kunde("Lena"); k.PunkteSammeln(10); return k.Bonuspunkte; });
p.Gleich("Punkte addieren sich", 8, () => { var k = new Kunde("Lena", 2); k.PunkteSammeln(45); k.PunkteSammeln(25.5); return k.Bonuspunkte; });
p.Gleich("Negativer Betrag wird ignoriert", 5, () => { var k = new Kunde("Lena", 5); k.PunkteSammeln(-50); return k.Bonuspunkte; });
p.Gleich("Einlösen klappt", true, () => new Kunde("Ben", 25).PunkteEinloesen(20));
p.Gleich("Nach Einlösen abgezogen", 5, () => { var k = new Kunde("Ben", 25); k.PunkteEinloesen(20); return k.Bonuspunkte; });
p.Gleich("Alle Punkte einlösen", 0, () => { var k = new Kunde("Ben", 25); k.PunkteEinloesen(25); return k.Bonuspunkte; });
p.Gleich("Zu viele Punkte: false", false, () => new Kunde("Ben", 25).PunkteEinloesen(30));
p.Gleich("Zu viele Punkte: nichts abgezogen", 25, () => { var k = new Kunde("Ben", 25); k.PunkteEinloesen(30); return k.Bonuspunkte; });
p.Gleich("0 Punkte einlösen: false", false, () => new Kunde("Ben", 25).PunkteEinloesen(0));
p.Gleich("Negative Punkte einlösen: nichts ändert sich", 25, () => { var k = new Kunde("Ben", 25); k.PunkteEinloesen(-5); return k.Bonuspunkte; });
`,
      hints: [
        "Gleiche Struktur wie bei Fahrrad: Attribute, Konstruktoren, Eigenschaften (nur get), Methoden. Die Bonuspunkte ändern sich nur über die Methoden.",
        "Im zweiten Konstruktor heißen Parameter und Attribut gleich – mit this.bonuspunkte = bonuspunkte; unterscheiden. Für die Punkte: bonuspunkte = bonuspunkte + (int)(betrag / 10);",
        "Aufbau PunkteEinloesen: if (punkte <= 0 || punkte > bonuspunkte) { return false; } bonuspunkte = bonuspunkte - punkte; return true;",
      ],
    },
    {
      order: 4,
      title: "Der Fuhrpark als Liste",
      points: 10,
      examTopic: "OOP 1",
      description:
        "Der Verleih soll alle Fahrräder gemeinsam verwalten. Die Klasse `Fahrrad` ist unten vorgegeben. Schreiben Sie die Klasse `Verleih`:\n\n" +
        "- privates Attribut `fahrraeder` vom Typ `List<Fahrrad>` (gleich mit einer leeren Liste anlegen)\n" +
        "- Eigenschaft `Anzahl` (int, nur lesbar) – wie viele Räder der Verleih hat\n" +
        "- `void Hinzufuegen(Fahrrad rad)` – nimmt ein Rad in die Liste auf\n" +
        "- `int AnzahlFrei()` – wie viele Räder gerade nicht verliehen sind\n" +
        "- `Fahrrad Guenstigstes()` – das Rad mit dem niedrigsten Tagespreis (bei Gleichstand das zuerst hinzugefügte). Ist die Liste leer, gibt die Methode `null` zurück.\n\n" +
        "Für `List<…>` braucht die Datei oben `using System.Collections.Generic;`.",
      difficulty: "hard",
      topics: ["List<T>", "foreach", "Zählen", "Minimum suchen", "null"],
      givenCode: mitListe("Verleih verleih = new Verleih();\n// Räder hinzufügen und ausprobieren", fahrradKomplett),
      solutionCode: mitListe(
        'Verleih verleih = new Verleih();\nverleih.Hinzufuegen(new Fahrrad("R-101", "City-Bike", 12));\nverleih.Hinzufuegen(new Fahrrad("R-102", "Trekkingrad"));\nConsole.WriteLine(verleih.AnzahlFrei() + " von " + verleih.Anzahl + " frei");\nConsole.WriteLine(verleih.Guenstigstes().Info());',
        fahrradKomplett + "\n\n" + verleihKlasse,
      ),
      requirements: [
        "Privates Attribut fahrraeder vom Typ List<Fahrrad>",
        "Eigenschaft Anzahl, nur lesbar",
        "Methoden Hinzufuegen, AnzahlFrei und Guenstigstes",
        "Leere Liste: Guenstigstes() liefert null",
      ],
      harness: `
p.AttributePrivat("Verleih");
p.Attribut("Verleih", "fahrraeder", typeof(System.Collections.Generic.List<Fahrrad>), false);
p.Eigenschaft("Verleih", "Anzahl", typeof(int), false);
p.Methode("Verleih", "Hinzufuegen", typeof(void), typeof(Fahrrad));
p.Methode("Verleih", "AnzahlFrei", typeof(int));
p.Methode("Verleih", "Guenstigstes", typeof(Fahrrad));
p.Gleich("Neuer Verleih ist leer", 0, () => new Verleih().Anzahl);
p.Gleich("Leer: Guenstigstes ist null", true, () => new Verleih().Guenstigstes() == null);
p.Gleich("Leer: 0 frei", 0, () => new Verleih().AnzahlFrei());
p.Gleich("Drei Räder hinzugefügt", 3, () => { var v = new Verleih(); v.Hinzufuegen(new Fahrrad("A", "City", 12)); v.Hinzufuegen(new Fahrrad("B", "Trekking")); v.Hinzufuegen(new Fahrrad("C", "Rennrad", 20)); return v.Anzahl; });
p.Gleich("Frei ohne Ausleihe", 3, () => { var v = new Verleih(); v.Hinzufuegen(new Fahrrad("A", "City", 12)); v.Hinzufuegen(new Fahrrad("B", "Trekking")); v.Hinzufuegen(new Fahrrad("C", "Rennrad", 20)); return v.AnzahlFrei(); });
p.Gleich("Frei nach zwei Ausleihen", 1, () => { var a = new Fahrrad("A", "City", 12); var b = new Fahrrad("B", "Trekking"); var v = new Verleih(); v.Hinzufuegen(a); v.Hinzufuegen(b); v.Hinzufuegen(new Fahrrad("C", "Rennrad", 20)); a.Ausleihen(); b.Ausleihen(); return v.AnzahlFrei(); });
p.Gleich("Günstigstes Rad", "A", () => { var v = new Verleih(); v.Hinzufuegen(new Fahrrad("C", "Rennrad", 20)); v.Hinzufuegen(new Fahrrad("A", "City", 12)); v.Hinzufuegen(new Fahrrad("B", "Trekking")); return v.Guenstigstes().Rahmennummer; });
p.Gleich("Günstigstes steht am Ende", "D", () => { var v = new Verleih(); v.Hinzufuegen(new Fahrrad("C", "Rennrad", 20)); v.Hinzufuegen(new Fahrrad("B", "Trekking")); v.Hinzufuegen(new Fahrrad("D", "Kinderrad", 8)); return v.Guenstigstes().Rahmennummer; });
p.Gleich("Gleichstand: das erste", "E", () => { var v = new Verleih(); v.Hinzufuegen(new Fahrrad("E", "Stadtrad", 9)); v.Hinzufuegen(new Fahrrad("F", "Stadtrad", 9)); return v.Guenstigstes().Rahmennummer; });
p.Gleich("Ein einziges Rad", "G", () => { var v = new Verleih(); v.Hinzufuegen(new Fahrrad("G", "Lastenrad", 30)); return v.Guenstigstes().Rahmennummer; });
`,
      hints: [
        "Die Liste ist ein Attribut wie jedes andere – nur dass sie viele Fahrrad-Objekte aufnimmt. Zum Zählen und Suchen gehen Sie mit foreach durch alle Räder.",
        "Anzahl liefert fahrraeder.Count. AnzahlFrei zählt in einer Schleife mit if (!rad.Verliehen). Für das Minimum merken Sie sich das bisher günstigste Rad und vergleichen jedes weitere mit < (nicht <=, sonst gewinnt bei Gleichstand das letzte).",
        "Aufbau Guenstigstes: if (fahrraeder.Count == 0) { return null; } Fahrrad guenstigstes = fahrraeder[0]; foreach (Fahrrad rad in fahrraeder) { if (rad.Tagespreis < guenstigstes.Tagespreis) { guenstigstes = rad; } } return guenstigstes;",
      ],
    },
    {
      order: 5,
      title: "Fehler finden: Fahrradschloss",
      points: 8,
      examTopic: "OOP 3 · 4",
      description:
        "Die Klasse `Fahrradschloss` (unten vorgegeben) enthält **vier Fehler** – einen verhindert schon das Übersetzen. Übernehmen Sie den Code in den Editor und korrigieren Sie ihn so, dass\n\n" +
        "- alle Attribute privat sind,\n" +
        "- der Konstruktor den übergebenen Code wirklich speichert,\n" +
        "- `Oeffnen(eingabe)` das Schloss nur mit dem richtigen Code öffnet und zurückgibt, ob es offen ist,\n" +
        "- `Schliessen()` das Schloss schließt.\n\n" +
        "Notieren Sie sich zu jedem Fehler, **warum** er einer ist – so wird es auch in der Arbeit gefragt.",
      difficulty: "medium",
      topics: ["Fehlersuche", "this", "== und =", "private"],
      givenCode: programFrame(schlossMain, schlossFehlerhaft),
      solutionCode: programFrame(schlossMain, schlossRichtig),
      requirements: [
        "Alle Attribute sind private",
        "Konstruktor Fahrradschloss(int) speichert den Code",
        "Oeffnen öffnet nur mit dem richtigen Code",
        "Schliessen schließt das Schloss",
      ],
      harness: `
p.AttributePrivat("Fahrradschloss");
p.Konstruktor("Fahrradschloss", typeof(int));
p.Eigenschaft("Fahrradschloss", "Offen", typeof(bool), false);
p.Methode("Fahrradschloss", "Oeffnen", typeof(bool), typeof(int));
p.Methode("Fahrradschloss", "Schliessen", typeof(void));
p.Gleich("Neues Schloss ist zu", false, () => new Fahrradschloss(4711).Offen);
p.Gleich("Falscher Code öffnet nicht", false, () => new Fahrradschloss(4711).Oeffnen(1234));
p.Gleich("Richtiger Code öffnet", true, () => new Fahrradschloss(4711).Oeffnen(4711));
p.Gleich("Code wird im Konstruktor gespeichert", true, () => new Fahrradschloss(2580).Oeffnen(2580));
p.Gleich("Code 0 öffnet nicht", false, () => new Fahrradschloss(2580).Oeffnen(0));
p.Gleich("Schliessen schließt", false, () => { var s = new Fahrradschloss(4711); s.Oeffnen(4711); s.Schliessen(); return s.Offen; });
p.Gleich("Nach Schliessen: falscher Code bleibt zu", false, () => { var s = new Fahrradschloss(4711); s.Oeffnen(4711); s.Schliessen(); return s.Oeffnen(1111); });
`,
      hints: [
        "Suchen Sie nach: einem falschen Zugriffsmodifizierer, einer Zuweisung, die nichts bewirkt, einem Vergleich, der keiner ist, und einem falschen Wert.",
        "code = code; weist den Parameter sich selbst zu – das Attribut erreichen Sie mit this.code. In einer if-Bedingung vergleicht man mit ==, ein einfaches = ist eine Zuweisung. Schließen heißt offen = false.",
        "Korrigiert: private int code; – this.code = code; – if (eingabe == code) – offen = false;",
      ],
    },
    {
      order: 6,
      title: "Hauptprogramm: der Verleihtag",
      points: 8,
      examTopic: "OOP 1 · 5",
      description:
        "Die Klassen `Fahrrad` und `Kunde` sind fertig (unten vorgegeben). Schreiben Sie das Hauptprogramm:\n\n" +
        "1. Erzeugen Sie das Rad `R-101` (City-Bike, 12 €) mit dem ersten Konstruktor, das Rad `R-102` (Trekkingrad) **ohne** Preisangabe und die Kundin `Lena`.\n" +
        "2. Leihen Sie das City-Bike zweimal hintereinander aus und geben Sie jeweils das Ergebnis von `Ausleihen()` aus. Danach die `Info()` des City-Bikes.\n" +
        "3. Berechnen Sie den Mietpreis des Trekkingrads für 10 Tage und geben Sie ihn aus.\n" +
        "4. Lena sammelt für diesen Betrag Bonuspunkte. Geben Sie ihren Punktestand aus.\n" +
        "5. Versuchen Sie, den Tagespreis des City-Bikes auf -3 zu setzen, und geben Sie danach den (unveränderten) Preis aus.\n\n" +
        "Erwartete Ausgabe:\n\n" +
        "```\nTrue\nFalse\nCity-Bike (R-101): 12 € pro Tag, verliehen\nMiete für 10 Tage: 135 €\nLena hat 13 Bonuspunkte\nUngültiger Preis – bleibt bei 12 €\n```\n\n" +
        "Überlegen Sie vorher: Warum kostet das Trekkingrad 135 € und nicht 150 €?",
      difficulty: "medium",
      topics: ["Objekte erzeugen", "Methoden aufrufen", "Eigenschaften", "Überladung"],
      givenCode: programFrame("// Hier den Verleihtag programmieren\n", fahrradKomplett + "\n\n" + kundeKlasse),
      solutionCode: programFrame(hauptprogramm, fahrradKomplett + "\n\n" + kundeKlasse),
      requirements: [
        "Zwei Fahrräder mit beiden Konstruktoren und eine Kundin erzeugt",
        "Werte über die Methoden berechnet, nicht fest eingetragen",
        "Ungültiger Preis über die Eigenschaft versucht",
        "Sechs Ausgabezeilen wie vorgegeben",
      ],
      harness: `
string[] zeilen = __Pruefer.Zeilen(p.Hauptprogramm());
p.Gleich("Anzahl der Ausgabezeilen", 6, () => zeilen.Length);
p.Gleich("Zeile 1", "True", () => zeilen.ElementAtOrDefault(0));
p.Gleich("Zeile 2", "False", () => zeilen.ElementAtOrDefault(1));
p.Gleich("Zeile 3", "City-Bike (R-101): 12 € pro Tag, verliehen", () => zeilen.ElementAtOrDefault(2));
p.Gleich("Zeile 4", "Miete für 10 Tage: 135 €", () => zeilen.ElementAtOrDefault(3));
p.Gleich("Zeile 5", "Lena hat 13 Bonuspunkte", () => zeilen.ElementAtOrDefault(4));
p.Gleich("Zeile 6", "Ungültiger Preis – bleibt bei 12 €", () => zeilen.ElementAtOrDefault(5));
`,
      sourceChecks: [
        {
          title: "Rad mit dem ersten Konstruktor erzeugt",
          pattern: /new\s+Fahrrad\s*\([^,()]+,[^,()]+,[^,()]+\)/,
          message: "Erzeugen Sie das City-Bike mit new Fahrrad(rahmennummer, modell, preis).",
        },
        {
          title: "Rad ohne Preisangabe erzeugt",
          pattern: /new\s+Fahrrad\s*\(\s*[^,()]+,\s*[^,()]+\)/,
          message: "Erzeugen Sie das Trekkingrad mit new Fahrrad(rahmennummer, modell) – ohne Preis.",
        },
        {
          title: "Mietpreis und Bonuspunkte über die Methoden",
          pattern: /\.\s*Mietpreis\s*\([\s\S]*\.\s*PunkteSammeln\s*\(/,
          message: "Berechnen Sie den Preis mit Mietpreis(10) und geben Sie ihn an PunkteSammeln weiter – nicht fest eintragen.",
        },
        {
          title: "Ungültiger Preis über die Eigenschaft versucht",
          pattern: /\.\s*Tagespreis\s*=\s*-\s*3\s*;/,
          message: "Setzen Sie city.Tagespreis = -3; und geben Sie danach city.Tagespreis aus – die Eigenschaft ignoriert den ungültigen Wert.",
        },
      ],
      hints: [
        "Erst alle Objekte erzeugen, dann Schritt für Schritt die Methoden aufrufen und zwischendurch ausgeben. Rückgabewerte wie den Mietpreis speichern Sie in einer Variablen.",
        "Console.WriteLine(city.Ausleihen()); gibt True bzw. False aus. Bei Tagespreis = -3 ignoriert der set-Block den Wert – geben Sie danach city.Tagespreis aus.",
        "Aufbau: Fahrrad city = new Fahrrad(\"R-101\", \"City-Bike\", 12); Fahrrad trekking = new Fahrrad(\"R-102\", \"Trekkingrad\"); Kunde lena = new Kunde(\"Lena\"); … double preis = trekking.Mietpreis(10); lena.PunkteSammeln(preis); … city.Tagespreis = -3; Console.WriteLine(\"Ungültiger Preis – bleibt bei \" + city.Tagespreis + \" €\");",
      ],
    },
  ]),
};
