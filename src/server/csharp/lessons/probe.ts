import { type CSharpLessonDefinition, defineCSharpTasks, programFrame } from "../types";
import { examPages } from "./probe-exam";

/**
 * Probeklausur – 90 Minuten, Teil A (Aussagenpaare) und Teil B (Code), eigene Aufgaben rund um einen Fahrradverleih. Sie kombinieren alles aus
 * OOP 1–6: private Attribute, Eigenschaften mit Prüfung, überladene Konstruktoren mit this,
 * Methoden mit Rückgabewert, Listen von Objekten, Fehlersuche und ein Hauptprogramm mit fester Ausgabe.
 */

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

export const probe: CSharpLessonDefinition = {
  id: "probe",
  order: 7,
  label: "Probe",
  title: "Probeklausur Fahrradverleih",
  subtitle: "90 Minuten · 100 Punkte · jedes Thema aus OOP 1–6 und NumProg",
  mode: "exam",
  exam: { minutes: 90, pages: examPages },
  tasks: defineCSharpTasks("probe", [
    {
      order: 1,
      title: "Klasse Kunde mit Bonuspunkten",
      points: 20,
      examTopic: "OOP 4 · 6",
      description:
        "Setzen Sie das UML-Klassendiagramm `Kunde` von Seite 5 in C# um. Im Einzelnen:\n\n" +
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
      order: 2,
      title: "Hauptprogramm: der Verleihtag",
      points: 15,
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
