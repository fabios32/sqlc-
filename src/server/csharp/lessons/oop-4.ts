import { type CSharpLessonDefinition, defineCSharpTasks, programFrame } from "../types";

/**
 * OOP 4 – Konstruktoren
 * Inhalte laut Unterricht: Konstruktor beim Erzeugen mit new, Parameter, Überladung,
 * versteckter Standardkonstruktor, schreibgeschützte Eigenschaften nur über den Konstruktor setzen,
 * Mehrdeutigkeiten mit this auflösen, ungültige Werte im Konstruktor korrigieren.
 */
export const oop4: CSharpLessonDefinition = {
  id: "oop-4",
  order: 4,
  label: "OOP 4",
  title: "Konstruktoren",
  subtitle: "Konstruktor, Überladung, this, Standardkonstruktor",
  tasks: defineCSharpTasks("oop-4", [
    {
      order: 1,
      title: "Raum mit Konstruktor",
      description:
        "Ein Schulraum hat eine Bezeichnung und eine Anzahl an Sitzplätzen. Schreiben Sie eine Klasse `Raum` mit\n\n" +
        "- den privaten Attributen `bezeichnung` (string) und `plaetze` (int),\n" +
        "- einem Konstruktor `Raum(string bezeichnung, int plaetze)`, der beide Attribute setzt (verwenden Sie `this`),\n" +
        "- den schreibgeschützten Eigenschaften `Bezeichnung` und `Plaetze` (nur get).\n\n" +
        "Ein Raum ohne Angaben (`new Raum()`) soll nicht möglich sein. Ist `plaetze` kleiner als 1, setzt der Konstruktor `plaetze` auf 1.",
      difficulty: "easy",
      topics: ["Konstruktor", "this", "schreibgeschützt"],
      solutionCode: programFrame(
        'Raum r = new Raum("A 1.12", 28);\nConsole.WriteLine(r.Bezeichnung + ": " + r.Plaetze + " Plätze");',
        "class Raum\n{\n    private string bezeichnung;\n    private int plaetze;\n\n" +
          '    public Raum(string bezeichnung, int plaetze)\n    {\n        this.bezeichnung = bezeichnung;\n        if (plaetze < 1)\n        {\n            this.plaetze = 1;\n        }\n        else\n        {\n            this.plaetze = plaetze;\n        }\n    }\n\n' +
          "    public string Bezeichnung\n    {\n        get { return bezeichnung; }\n    }\n\n    public int Plaetze\n    {\n        get { return plaetze; }\n    }\n}",
      ),
      requirements: [
        "Alle Attribute sind private",
        "Konstruktor Raum(string, int)",
        "Kein Konstruktor ohne Parameter",
        "Schreibgeschützte Eigenschaften Bezeichnung (string) und Plaetze (int)",
        "Weniger als 1 Platz wird auf 1 gesetzt",
      ],
      harness: `
p.AttributePrivat("Raum");
p.Konstruktor("Raum", typeof(string), typeof(int));
p.KeinStandardkonstruktor("Raum");
p.Eigenschaft("Raum", "Bezeichnung", typeof(string), false);
p.Eigenschaft("Raum", "Plaetze", typeof(int), false);
p.Gleich("Bezeichnung wird gesetzt", "B 0.04", () => new Raum("B 0.04", 32).Bezeichnung);
p.Gleich("Plätze werden gesetzt", 32, () => new Raum("B 0.04", 32).Plaetze);
p.Gleich("Ein Platz ist erlaubt", 1, () => new Raum("Büro", 1).Plaetze);
p.Gleich("0 Plätze werden zu 1", 1, () => new Raum("Abstellraum", 0).Plaetze);
p.Gleich("Negative Plätze werden zu 1", 1, () => new Raum("X", -10).Plaetze);
`,
      hints: [
        "Ein Konstruktor heißt wie die Klasse und hat keinen Rückgabetyp. Sobald es einen Konstruktor mit Parametern gibt, ist new Raum() nicht mehr möglich.",
        "Heißen Parameter und Attribut gleich, unterscheidet this.bezeichnung das Attribut vom Parameter bezeichnung. Die Prüfung entscheidet, welcher Wert in this.plaetze landet.",
        "Aufbau: public Raum(string bezeichnung, int plaetze) { this.bezeichnung = bezeichnung; if (plaetze < 1) { this.plaetze = 1; } else { this.plaetze = plaetze; } } und Eigenschaften nur mit get.",
      ],
    },
    {
      order: 2,
      title: "Quader und Würfel",
      description:
        "Schreiben Sie eine Klasse `Quader` mit den privaten Attributen `laenge`, `breite` und `hoehe` (double) und zwei Konstruktoren:\n\n" +
        "- `Quader(double laenge, double breite, double hoehe)`\n" +
        "- `Quader(double kante)` – erzeugt einen Würfel, alle drei Maße sind gleich.\n\n" +
        "Alle Maße müssen größer als 0 sein. Ein Maß von 0 oder weniger setzt der Konstruktor auf 1.\n\n" +
        "Ergänzen Sie die schreibgeschützten Eigenschaften `Laenge`, `Breite`, `Hoehe` sowie die berechneten Eigenschaften `Volumen` (l · b · h) und `Oberflaeche` (2 · (l·b + l·h + b·h)), alle vom Typ double.",
      difficulty: "medium",
      topics: ["Konstruktor-Überladung", "berechnete Eigenschaft", "Werte prüfen"],
      solutionCode: programFrame(
        'Quader q = new Quader(2, 3, 4);\nQuader w = new Quader(3);\nConsole.WriteLine("Quader: " + q.Volumen);\nConsole.WriteLine("Würfel: " + w.Volumen);',
        "class Quader\n{\n    private double laenge;\n    private double breite;\n    private double hoehe;\n\n" +
          '    public Quader(double laenge, double breite, double hoehe)\n    {\n        if (laenge <= 0) { laenge = 1; }\n        if (breite <= 0) { breite = 1; }\n        if (hoehe <= 0) { hoehe = 1; }\n        this.laenge = laenge;\n        this.breite = breite;\n        this.hoehe = hoehe;\n    }\n\n' +
          "    public Quader(double kante) : this(kante, kante, kante)\n    {\n    }\n\n" +
          "    public double Laenge { get { return laenge; } }\n    public double Breite { get { return breite; } }\n    public double Hoehe { get { return hoehe; } }\n\n" +
          "    public double Volumen\n    {\n        get { return laenge * breite * hoehe; }\n    }\n\n" +
          "    public double Oberflaeche\n    {\n        get { return 2 * (laenge * breite + laenge * hoehe + breite * hoehe); }\n    }\n}",
      ),
      requirements: [
        "Alle Attribute sind private",
        "Konstruktoren Quader(double, double, double) und Quader(double)",
        "Kein Konstruktor ohne Parameter",
        "Schreibgeschützte Eigenschaften Laenge, Breite, Hoehe, Volumen, Oberflaeche (double)",
        "Maße ≤ 0 werden auf 1 gesetzt (bei beiden Konstruktoren)",
      ],
      harness: `
p.AttributePrivat("Quader");
p.Konstruktor("Quader", typeof(double), typeof(double), typeof(double));
p.Konstruktor("Quader", typeof(double));
p.KeinStandardkonstruktor("Quader");
foreach (var name in new[] { "Laenge", "Breite", "Hoehe", "Volumen", "Oberflaeche" })
    p.Eigenschaft("Quader", name, typeof(double), false);
p.Gleich("Maße werden gesetzt", "2|3|4", () => { var q = new Quader(2, 3, 4); return q.Laenge + "|" + q.Breite + "|" + q.Hoehe; });
p.Gleich("Volumen 2 · 3 · 4", 24.0, () => new Quader(2, 3, 4).Volumen);
p.Gleich("Oberfläche 2 · 3 · 4", 52.0, () => new Quader(2, 3, 4).Oberflaeche);
p.Gleich("Würfel: alle Kanten gleich", "1,5|1,5|1,5", () => { var w = new Quader(1.5); return w.Laenge + "|" + w.Breite + "|" + w.Hoehe; });
p.Gleich("Würfel: Volumen", 27.0, () => new Quader(3).Volumen);
p.Gleich("Würfel: Oberfläche", 54.0, () => new Quader(3).Oberflaeche);
p.Gleich("Länge 0 wird zu 1", 1.0, () => new Quader(0, 2, 3).Laenge);
p.Gleich("Negative Breite wird zu 1", 1.0, () => new Quader(1, -2, 3).Breite);
p.Gleich("Höhe 0 wird zu 1", 1.0, () => new Quader(1, 2, 0).Hoehe);
p.Gleich("Würfel mit Kante 0 wird 1 · 1 · 1", 1.0, () => new Quader(0).Volumen);
p.KeinAttribut("Quader", "volumen", "Das Volumen wird aus den Maßen berechnet.");
`,
      hints: [
        "Zwei Konstruktoren mit unterschiedlichen Parametern heißen Überladung. Der Würfel ist ein Quader mit drei gleichen Maßen.",
        "Der Würfel-Konstruktor kann den anderen Konstruktor mit : this(kante, kante, kante) aufrufen – dann steht die Prüfung nur an einer Stelle.",
        "Aufbau: public Quader(double laenge, double breite, double hoehe) { if (laenge <= 0) { laenge = 1; } … this.laenge = laenge; … } public Quader(double kante) : this(kante, kante, kante) { }",
      ],
    },
    {
      order: 3,
      title: "Mehrdeutigkeit mit this auflösen",
      description:
        "Im Konstruktor der Klasse `Haustier` werden die Attribute nicht gesetzt – `new Haustier(\"Bello\", \"Hund\").Name` liefert leer. Übernehmen Sie den vorgegebenen Code in den Editor – die verdächtigen Zeilen werden dort gelb markiert.\n\n" +
        "Korrigieren Sie den Konstruktor so, dass die Parameternamen `name` und `art` erhalten bleiben und die Attribute richtig gesetzt werden. " +
        "Ergänzen Sie außerdem einen zweiten Konstruktor `Haustier(string name)`, der als Art `\"unbekannt\"` einträgt.",
      difficulty: "easy",
      topics: ["this", "Konstruktor-Überladung"],
      givenCode: programFrame(
        'Haustier h = new Haustier("Bello", "Hund");\nConsole.WriteLine(h.Name + " ist ein " + h.Art);',
        "class Haustier\n{\n    private string name;\n    private string art;\n\n    public Haustier(string name, string art)\n    {\n        name = name;\n        art = art;\n    }\n\n    public string Name\n    {\n        get { return name; }\n    }\n\n    public string Art\n    {\n        get { return art; }\n    }\n}",
      ),
      solutionCode: programFrame(
        'Haustier h = new Haustier("Bello", "Hund");\nConsole.WriteLine(h.Name + " ist ein " + h.Art);',
        'class Haustier\n{\n    private string name;\n    private string art;\n\n    public Haustier(string name, string art)\n    {\n        this.name = name;\n        this.art = art;\n    }\n\n    public Haustier(string name) : this(name, "unbekannt")\n    {\n    }\n\n    public string Name\n    {\n        get { return name; }\n    }\n\n    public string Art\n    {\n        get { return art; }\n    }\n}',
      ),
      requirements: [
        "Konstruktor Haustier(string name, string art) setzt beide Attribute",
        "Konstruktor Haustier(string name) setzt Art \"unbekannt\"",
        "Eigenschaften Name und Art (string, nur lesen)",
      ],
      harness: `
p.AttributePrivat("Haustier");
p.Konstruktor("Haustier", typeof(string), typeof(string));
p.Konstruktor("Haustier", typeof(string));
p.Eigenschaft("Haustier", "Name", typeof(string), false);
p.Eigenschaft("Haustier", "Art", typeof(string), false);
p.Gleich("Name wird gesetzt", "Minka", () => new Haustier("Minka", "Katze").Name);
p.Gleich("Art wird gesetzt", "Katze", () => new Haustier("Minka", "Katze").Art);
p.Gleich("Ein Parameter: Name", "Hoppel", () => new Haustier("Hoppel").Name);
p.Gleich("Ein Parameter: Art unbekannt", "unbekannt", () => new Haustier("Hoppel").Art);
`,
      hints: [
        "In name = name; meint name auf beiden Seiten den Parameter – der Parameter verdeckt das gleichnamige Attribut.",
        "this.name bezeichnet das Attribut des Objekts. Der zweite Konstruktor kann mit : this(name, \"unbekannt\") den ersten aufrufen.",
        "Aufbau: this.name = name; this.art = art; und public Haustier(string name) : this(name, \"unbekannt\") { }",
      ],
    },
    {
      order: 4,
      title: "Eintrittskarten",
      description:
        "Ein Kino verkauft Eintrittskarten. Schreiben Sie eine Klasse `Ticket` mit den privaten Attributen `kategorie` (string) und `preis` (double) und den schreibgeschützten Eigenschaften `Kategorie` und `Preis`.\n\n" +
        "Es gibt zwei Konstruktoren:\n\n" +
        "- `Ticket(string kategorie)` mit festen Preisen: `\"Kind\"` → 5.50, `\"Erwachsener\"` → 9.00, `\"Senior\"` → 7.00. Jede andere Kategorie wird als `\"Erwachsener\"` (9.00) gespeichert.\n" +
        "- `Ticket(double preis)` für Sonderpreise: Die Kategorie ist dann `\"Sonderpreis\"`. Ein negativer Preis wird auf 0 gesetzt (Freikarte).",
      difficulty: "hard",
      topics: ["Konstruktor-Überladung", "if / else if", "Werte prüfen"],
      solutionCode: programFrame(
        'Ticket t1 = new Ticket("Kind");\nTicket t2 = new Ticket(4.0);\nConsole.WriteLine(t1.Kategorie + ": " + t1.Preis);\nConsole.WriteLine(t2.Kategorie + ": " + t2.Preis);',
        "class Ticket\n{\n    private string kategorie;\n    private double preis;\n\n" +
          '    public Ticket(string kategorie)\n    {\n        if (kategorie == "Kind")\n        {\n            preis = 5.50;\n        }\n        else if (kategorie == "Erwachsener")\n        {\n            preis = 9.00;\n        }\n        else if (kategorie == "Senior")\n        {\n            preis = 7.00;\n        }\n        else\n        {\n            preis = 9.00;\n            kategorie = "Erwachsener";\n        }\n        this.kategorie = kategorie;\n    }\n\n' +
          '    public Ticket(double preis)\n    {\n        if (preis < 0)\n        {\n            this.preis = 0;\n        }\n        else\n        {\n            this.preis = preis;\n        }\n        kategorie = "Sonderpreis";\n    }\n\n' +
          "    public string Kategorie\n    {\n        get { return kategorie; }\n    }\n\n    public double Preis\n    {\n        get { return preis; }\n    }\n}",
      ),
      requirements: [
        "Alle Attribute sind private",
        "Konstruktoren Ticket(string) und Ticket(double), kein Konstruktor ohne Parameter",
        "Schreibgeschützte Eigenschaften Kategorie (string) und Preis (double)",
        "Feste Preise für Kind, Erwachsener, Senior",
        "Unbekannte Kategorie → Erwachsener (9.00), negativer Preis → 0",
      ],
      harness: `
p.AttributePrivat("Ticket");
p.Konstruktor("Ticket", typeof(string));
p.Konstruktor("Ticket", typeof(double));
p.KeinStandardkonstruktor("Ticket");
p.Eigenschaft("Ticket", "Kategorie", typeof(string), false);
p.Eigenschaft("Ticket", "Preis", typeof(double), false);
p.Gleich("Kind kostet 5,50", 5.50, () => new Ticket("Kind").Preis);
p.Gleich("Erwachsener kostet 9,00", 9.00, () => new Ticket("Erwachsener").Preis);
p.Gleich("Senior kostet 7,00", 7.00, () => new Ticket("Senior").Preis);
p.Gleich("Kategorie wird gespeichert", "Senior", () => new Ticket("Senior").Kategorie);
p.Gleich("Unbekannte Kategorie wird Erwachsener", "Erwachsener", () => new Ticket("Student").Kategorie);
p.Gleich("Unbekannte Kategorie kostet 9,00", 9.00, () => new Ticket("Student").Preis);
p.Gleich("Kleinschreibung zählt als unbekannt", 9.00, () => new Ticket("kind").Preis);
p.Gleich("Sonderpreis: Preis", 3.75, () => new Ticket(3.75).Preis);
p.Gleich("Sonderpreis: Kategorie", "Sonderpreis", () => new Ticket(3.75).Kategorie);
p.Gleich("Freikarte (0) ist erlaubt", 0.0, () => new Ticket(0.0).Preis);
p.Gleich("Negativer Preis wird zu 0", 0.0, () => new Ticket(-1.0).Preis);
`,
      hints: [
        "Welcher Konstruktor aufgerufen wird, entscheidet der Datentyp des Arguments: new Ticket(\"Kind\") oder new Ticket(4.0).",
        "Im string-Konstruktor hilft eine if-else-Kette (oder switch). Im else-Zweig landen alle unbekannten Kategorien: Dort Preis 9.00 und Kategorie \"Erwachsener\" setzen.",
        "Aufbau: public Ticket(string kategorie) { if (kategorie == \"Kind\") { preis = 5.50; } else if … else { preis = 9.00; kategorie = \"Erwachsener\"; } this.kategorie = kategorie; } und public Ticket(double preis) { if (preis < 0) { this.preis = 0; } else { this.preis = preis; } kategorie = \"Sonderpreis\"; }",
      ],
    },
  ]),
};
