import type { ExamPage } from "@/lib/csharp-types";

/**
 * Fragen der Probeklausur Fahrradverleih (Teil A). Die Klasse Fahrrad steht verteilt auf den Seiten 2–4,
 * jede Seite setzt den Code der vorherigen fort – wie in der echten Arbeit.
 */

const f = "```";

export const examPages: ExamPage[] = [
  {
    title: "Grundbegriffe",
    topic: "OOP 1",
    intro: "Ein Fahrradverleih will seine Räder mit einem C#-Programm verwalten. Beantworten Sie zuerst einige Grundfragen.",
    questions: [
      {
        kind: "mc",
        text: "Was ist ein **Objekt**?",
        options: ["Der Bauplan, der Attribute und Methoden festlegt", "Ein konkretes Exemplar einer Klasse mit eigenen Werten", "Eine Methode, die etwas berechnet", "Ein anderes Wort für Datentyp"],
        answer: 1,
        why: "Die Klasse ist der Bauplan, das Objekt das konkrete Ding, z. B. das City-Bike R-101.",
        points: 2,
      },
      { kind: "tf", text: "Mit dem Schlüsselwort `new` wird ein neues Objekt erzeugt.", answer: true, why: "`new Fahrrad(…)` legt ein neues Objekt an und ruft den Konstruktor auf.", points: 1 },
      {
        kind: "tf",
        text: "Attribute beschreiben, was ein Objekt **kann**.",
        answer: false,
        why: "Attribute speichern, was ein Objekt **hat** (Zustand). Was es kann, beschreiben die Methoden.",
        points: 1,
      },
      {
        kind: "explain",
        text: "Erklären Sie den Unterschied zwischen **Klasse** und **Objekt** am Beispiel des Fahrradverleihs.",
        model:
          "Die Klasse Fahrrad ist der Bauplan: Sie legt fest, welche Attribute (z. B. modell, tagespreis) und Methoden (z. B. Ausleihen) jedes Fahrrad hat. Ein Objekt ist ein konkretes Fahrrad, das mit new erzeugt wird und eigene Werte hat, z. B. R-101, City-Bike, 12 €. Aus einer Klasse kann man viele Objekte erzeugen.",
        points: 3,
      },
    ],
  },
  {
    title: "Klasse Fahrrad – Teil 1: Attribute und Konstruktoren",
    topic: "OOP 3 · 4",
    intro: `Gegeben ist der Anfang der Klasse \`Fahrrad\`. Die Fortsetzung folgt auf den nächsten Seiten.

${f}
public class Fahrrad
{
    private string rahmennummer;
    private string modell;
    private double tagespreis;
    private bool verliehen;

    public Fahrrad(string rahmennummer, string modell, double tagespreis)
    {
        this.rahmennummer = rahmennummer;
        this.modell = modell;
        this.tagespreis = tagespreis;
        verliehen = false;
    }

    public Fahrrad(string rahmennummer, string modell)
    {
        this.rahmennummer = rahmennummer;
        this.modell = modell;
        tagespreis = 15;
        verliehen = false;
    }
${f}`,
    questions: [
      {
        kind: "mc",
        text: "Was bedeutet `private` vor den Attributen?",
        options: ["Man kann die Werte nur lesen", "Nur Code innerhalb der Klasse Fahrrad kann darauf zugreifen", "Der Wert kann nach dem Konstruktor nicht mehr geändert werden", "Nur der Konstruktor darf das Attribut benutzen"],
        answer: 1,
        why: "`private` schützt das Attribut vor Zugriff von außen. Innerhalb der Klasse dürfen alle Methoden und Eigenschaften es lesen und ändern.",
        points: 2,
      },
      {
        kind: "mc",
        text: "Die Klasse hat zwei Konstruktoren mit gleichem Namen, aber verschiedenen Parametern. Wie nennt man das?",
        options: ["Vererbung", "Datenkapselung", "Überladung", "Instanziierung"],
        answer: 2,
        why: "Gleicher Name, andere Parameterliste = Überladung. C# wählt den passenden Konstruktor anhand der Argumente.",
        points: 2,
      },
      {
        kind: "explain",
        text: "Wozu dient `this` in der Zeile `this.modell = modell;`? Was würde ohne `this` passieren?",
        model:
          "this steht für das aktuelle Objekt. this.modell ist das Attribut, modell allein der Parameter. Ohne this würde modell = modell; den Parameter sich selbst zuweisen – das Attribut bliebe leer (null).",
        points: 2,
      },
      {
        kind: "mc",
        text: "Welche Anweisung erzeugt ein Fahrrad, das **15 € pro Tag** kostet, ohne den Preis anzugeben?",
        options: [
          '`Fahrrad f = new Fahrrad();`',
          '`Fahrrad f = new Fahrrad("R-1", "City-Bike");`',
          '`Fahrrad f = Fahrrad("R-1", "City-Bike");`',
          '`new Fahrrad f("R-1", "City-Bike");`',
        ],
        answer: 1,
        why: "Der zweite Konstruktor hat zwei Parameter und setzt tagespreis = 15. Zum Erzeugen braucht man immer `new`.",
        points: 2,
      },
      {
        kind: "tf",
        text: "Die Anweisung `Fahrrad f = new Fahrrad();` lässt sich mit dieser Klasse übersetzen.",
        answer: false,
        why: "Es gibt keinen Konstruktor ohne Parameter. Sobald man eigene Konstruktoren schreibt, fällt der Standardkonstruktor weg.",
        points: 2,
      },
      { kind: "tf", text: "Ein Konstruktor hat den Rückgabetyp `void`.", answer: false, why: "Ein Konstruktor hat **gar keinen** Rückgabetyp, auch nicht void.", points: 1 },
    ],
  },
  {
    title: "Klasse Fahrrad – Teil 2: Eigenschaften",
    topic: "OOP 3",
    intro: `Fortsetzung der Klasse \`Fahrrad\` von Seite 2:

${f}
    public string Rahmennummer
    {
        get { return rahmennummer; }
    }

    public double Tagespreis
    {
        get { return tagespreis; }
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
        get { return verliehen; }
    }
${f}`,
    questions: [
      {
        kind: "tf",
        text: 'Von außen kann man die Rahmennummer ändern: `rad.Rahmennummer = "X-99";`',
        answer: false,
        why: "Rahmennummer hat nur einen get-Block, ist also von außen nur lesbar. Der Compiler meldet einen Fehler.",
        points: 1,
      },
      {
        kind: "explain",
        text: "Was steht im set-Block in der Variablen `value`?",
        model: "value enthält den neuen Wert, der der Eigenschaft zugewiesen wird. Bei rad.Tagespreis = 14; ist value = 14.",
        points: 2,
      },
      {
        kind: "output",
        text: `Was gibt dieses Programm aus?

${f}
Fahrrad rad = new Fahrrad("R-7", "City-Bike", 12);
rad.Tagespreis = -4;
Console.WriteLine(rad.Tagespreis);
rad.Tagespreis = 14;
Console.WriteLine(rad.Tagespreis);
${f}`,
        answer: "12\n14",
        why: "-4 ist nicht größer als 0, der set-Block ignoriert den Wert – es bleibt 12. Danach wird 14 gespeichert.",
        points: 3,
      },
      {
        kind: "mc",
        text: "Warum sind die Attribute `private` und der Zugriff läuft über Eigenschaften?",
        options: [
          "Damit das Programm schneller läuft",
          "Damit ungültige Werte abgefangen werden können (Datenkapselung)",
          "Weil C# öffentliche Attribute verbietet",
          "Damit das Objekt weniger Speicher braucht",
        ],
        answer: 1,
        why: "Datenkapselung: Die Eigenschaft ist der Türsteher. Im set-Block wird geprüft, bevor ein Wert gespeichert wird.",
        points: 2,
      },
      {
        kind: "gap",
        text: `Ergänzen Sie die Lücken. Die Eigenschaft \`Modell\` soll ein leeres Modell als „Unbekannt“ speichern.

${f}
    public string Modell
    {
        get { return [1]; }
        [2]
        {
            if ([3] == "")
            {
                modell = "Unbekannt";
            }
            else
            {
                modell = value;
            }
        }
    }
${f}`,
        gaps: [["modell", "this.modell"], ["set"], ["value"]],
        why: "get gibt das Attribut modell zurück. Der Schreibzugriff heißt set, der neue Wert steht in value.",
        points: 3,
      },
    ],
  },
  {
    title: "Klasse Fahrrad – Teil 3: Methoden",
    topic: "OOP 5",
    intro: `Fortsetzung und Ende der Klasse \`Fahrrad\` von Seite 3:

${f}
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
        double preis = tage * tagespreis;
        if (tage >= 7)
        {
            preis = preis * 0.9;
        }
        return preis;
    }
}
${f}`,
    questions: [
      {
        kind: "mc",
        text: "Was bedeutet `void` bei `Zurueckgeben()`?",
        options: ["Die Methode ist leer", "Die Methode gibt keinen Wert zurück", "Die Methode ist privat", "Die Methode hat keine Parameter"],
        answer: 1,
        why: "void heißt: kein Rückgabewert. Die Methode ändert nur das Attribut verliehen.",
        points: 1,
      },
      {
        kind: "output",
        text: `Was gibt dieses Programm aus?

${f}
Fahrrad a = new Fahrrad("R-1", "City-Bike", 10);
Console.WriteLine(a.Ausleihen());
Console.WriteLine(a.Ausleihen());
a.Zurueckgeben();
Console.WriteLine(a.Verliehen);
${f}`,
        answer: "True\nFalse\nFalse",
        why: "Erstes Ausleihen klappt (True). Beim zweiten ist das Rad schon verliehen (False). Nach der Rückgabe ist Verliehen False.",
        points: 3,
      },
      {
        kind: "output",
        text: 'Was gibt `Console.WriteLine(new Fahrrad("R-2", "Trekkingrad").Mietpreis(7));` aus?',
        answer: "94,5",
        why: "Ohne Preisangabe 15 € pro Tag: 7 × 15 = 105 €. Ab 7 Tagen 10 % Rabatt: 105 × 0,9 = 94,5.",
        points: 2,
      },
      {
        kind: "mc",
        text: "Welcher Aufruf ist **falsch**?",
        options: ["`rad.Ausleihen();`", "`bool ok = rad.Ausleihen();`", "`Fahrrad.Ausleihen();`", "`double p = rad.Mietpreis(3);`"],
        answer: 2,
        why: "Methoden ruft man über ein **Objekt** auf (rad.), nicht über den Klassennamen.",
        points: 2,
      },
      {
        kind: "tf",
        text: "Eine Methode mit Rückgabetyp `bool` muss auf jedem Weg mit `return` einen Wert zurückgeben.",
        answer: true,
        why: "Sonst meldet der Compiler „Nicht alle Codepfade geben einen Wert zurück“.",
        points: 1,
      },
      {
        kind: "explain",
        text: "Erklären Sie am Beispiel `Mietpreis(int tage)` den Unterschied zwischen **Parameter** und **Rückgabewert**.",
        model: "Der Parameter tage ist der Wert, den man beim Aufruf hineingibt (z. B. 7). Der Rückgabewert ist das Ergebnis, das die Methode mit return zurückliefert – hier der Preis als double.",
        points: 2,
      },
    ],
  },
  {
    title: "UML-Klassendiagramm",
    topic: "OOP 6",
    intro: `Für die Kunden des Verleihs gibt es dieses UML-Klassendiagramm:

${f}
Kunde
-------------------------------------------
- name : string
- bonuspunkte : int
-------------------------------------------
+ Kunde(name : string)
+ Kunde(name : string, bonuspunkte : int)
+ Name : string          «get»
+ Bonuspunkte : int      «get»
+ PunkteSammeln(betrag : double) : void
+ PunkteEinloesen(punkte : int) : bool
${f}`,
    questions: [
      {
        kind: "mc",
        text: "Was bedeutet das `-` vor `name`?",
        options: ["private", "public", "optional", "Das Attribut ist leer"],
        answer: 0,
        why: "- heißt private, + heißt public.",
        points: 1,
      },
      {
        kind: "mc",
        text: "Welcher C#-Methodenkopf passt zu `+ PunkteEinloesen(punkte : int) : bool`?",
        options: [
          "`public bool PunkteEinloesen(int punkte)`",
          "`public PunkteEinloesen(int punkte) : bool`",
          "`private bool PunkteEinloesen(punkte int)`",
          "`public void PunkteEinloesen(int punkte)`",
        ],
        answer: 0,
        why: "In UML steht der Typ hinter dem Doppelpunkt, in C# vor dem Namen. + wird zu public.",
        points: 2,
      },
      { kind: "tf", text: 'Ein Objektdiagramm zeigt konkrete Werte, z. B. `name = "Lena"`.', answer: true, why: "Das Klassendiagramm zeigt den Bauplan, das Objektdiagramm ein konkretes Objekt mit Werten.", points: 1 },
      { kind: "tf", text: "Im Klassendiagramm steht der Datentyp vor dem Namen: `- int bonuspunkte`.", answer: false, why: "In UML: Name, Doppelpunkt, Typ – also `- bonuspunkte : int`.", points: 1 },
      {
        kind: "explain",
        text: "Skizzieren Sie das **Objektdiagramm** für die Kundin Lena mit 13 Bonuspunkten.",
        model: 'Kasten mit unterstrichenem Kopf "lena : Kunde", darunter die Werte: name = "Lena", bonuspunkte = 13. Methoden stehen im Objektdiagramm nicht.',
        points: 2,
      },
    ],
  },
  {
    title: "Aussagenpaare",
    topic: "NumProg",
    intro: "Kreuzen Sie an: **0** keine Aussage richtig · **1** nur A · **2** nur B · **3** beide richtig.",
    questions: [
      { kind: "pair", a: "Eine Klasse ist der Bauplan, ein Objekt ein konkretes Exemplar.", b: "Von einer Klasse kann man nur ein Objekt erzeugen.", answer: 1, why: "Aus einem Bauplan entstehen beliebig viele Objekte.", points: 2 },
      { kind: "pair", a: "Im get-Block steht der neue Wert in `value`.", b: "Eine Eigenschaft ohne set ist von außen nur lesbar.", answer: 2, why: "`value` gibt es nur im set-Block.", points: 2 },
      { kind: "pair", a: "Ein Konstruktor heißt wie die Klasse.", b: "Der Konstruktor wird automatisch bei `new` aufgerufen.", answer: 3, why: "Beides gehört zur Definition eines Konstruktors.", points: 2 },
      { kind: "pair", a: "`this` steht für die Klasse.", b: "Eine Klasse darf nur einen Konstruktor haben.", answer: 0, why: "`this` ist das aktuelle Objekt; mehrere Konstruktoren sind erlaubt (Überladung).", points: 2 },
      { kind: "pair", a: "Zwei Methoden dürfen gleich heißen, wenn sich die Parameter unterscheiden.", b: "Eine `void`-Methode gibt mit `return` einen Wert zurück.", answer: 1, why: "Überladung ist erlaubt; void heißt: kein Rückgabewert.", points: 2 },
      { kind: "pair", a: "Private Attribute kann man von außen direkt ändern.", b: "In UML steht + für public.", answer: 2, why: "private heißt: nur innerhalb der Klasse.", points: 2 },
    ],
  },
  {
    title: "Fehler finden",
    topic: "OOP 3 · 4 · 5",
    intro: `Diese Klasse soll ein Zahlenschloss für Fahrräder darstellen. Sie enthält **vier Fehler**.

${f}
public class Fahrradschloss
{
    public int code;
    private bool offen;

    public Fahrradschloss(int code)
    {
        code = code;
        offen = false;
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
}
${f}`,
    questions: [
      {
        kind: "explain",
        text: "Nennen Sie die vier Fehler und begründen Sie jeweils kurz.",
        model:
          "1. public int code; – Attribute sollen private sein (Datenkapselung).\n2. code = code; – weist den Parameter sich selbst zu, richtig: this.code = code;\n3. if (eingabe = code) – = ist eine Zuweisung, verglichen wird mit ==.\n4. Schliessen setzt offen = true, richtig ist offen = false.",
        points: 4,
      },
      {
        kind: "mc",
        text: "Welcher der Fehler verhindert schon das **Übersetzen** (Compilerfehler)?",
        options: ["`public int code;`", "`code = code;`", "`if (eingabe = code)`", "`offen = true;` in Schliessen"],
        answer: 2,
        why: "Eine Bedingung braucht einen bool. `eingabe = code` ist ein int – der Compiler meldet einen Fehler. Die anderen Fehler laufen, machen aber das Falsche.",
        points: 2,
      },
    ],
  },
];
