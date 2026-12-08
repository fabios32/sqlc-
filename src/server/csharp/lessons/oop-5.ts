import { type CSharpLessonDefinition, defineCSharpTasks, programFrame } from "../types";

/**
 * OOP 5 – Methoden
 * Inhalte laut Unterricht: Methoden als Vorgänge (Name aus Substantiv + Verb), Parameter,
 * Rückgabewerte (z. B. bool als Erfolgsmeldung, tatsächlich verarbeitete Menge),
 * mehrere Attribute gemeinsam und kontrolliert verändern.
 */

const scooterBasis = `class EScooter
{
    // Attribute
    private double akkustand;       // in Prozent (0 bis 100)
    private double verbrauch;       // in Prozent pro km
    private double kilometerstand;  // in km

    // Konstruktor
    public EScooter(double verbrauch)
    {
        this.verbrauch = verbrauch;
        akkustand = 100;            // Scooter wird voll geladen übergeben
        kilometerstand = 0;
    }

    // Eigenschaften
    public double Akkustand
    {
        get { return akkustand; }
    }

    public double Kilometerstand
    {
        get { return kilometerstand; }
    }
`;

const fahrenLoesung = `
    public bool StreckeFahren(double strecke)
    {
        double benoetigt = strecke * verbrauch;

        if (strecke <= 0 || benoetigt > akkustand)
        {
            return false;
        }

        akkustand = akkustand - benoetigt;
        kilometerstand = kilometerstand + strecke;
        return true;
    }
`;

export const oop5: CSharpLessonDefinition = {
  id: "oop-5",
  order: 5,
  label: "OOP 5",
  title: "Methoden",
  subtitle: "Methoden, Parameter, Rückgabewerte",
  tasks: defineCSharpTasks("oop-5", [
    {
      order: 1,
      title: "Bankkonto: Einzahlen und Abheben",
      description:
        "Schreiben Sie eine Klasse `Bankkonto` mit dem privaten Attribut `kontostand` (double, Startwert 0) und der schreibgeschützten Eigenschaft `Kontostand`.\n\n" +
        "Der Kontostand ändert sich nur über zwei Methoden, die mit `true`/`false` melden, ob der Vorgang geklappt hat:\n\n" +
        "- `bool Einzahlen(double betrag)` – nur Beträge größer als 0 werden gutgeschrieben.\n" +
        "- `bool Abheben(double betrag)` – nur Beträge größer als 0 und höchstens so viel, wie auf dem Konto ist.\n\n" +
        "Schlägt ein Vorgang fehl, bleibt der Kontostand unverändert.",
      difficulty: "easy",
      topics: ["Methode", "Parameter", "bool-Rückgabe"],
      solutionCode: programFrame(
        'Bankkonto konto = new Bankkonto();\nbool ok = konto.Einzahlen(100);\nConsole.WriteLine(ok + " – Kontostand: " + konto.Kontostand);',
        "class Bankkonto\n{\n    private double kontostand;\n\n    public double Kontostand\n    {\n        get { return kontostand; }\n    }\n\n" +
          "    public bool Einzahlen(double betrag)\n    {\n        if (betrag <= 0)\n        {\n            return false;\n        }\n        kontostand = kontostand + betrag;\n        return true;\n    }\n\n" +
          "    public bool Abheben(double betrag)\n    {\n        if (betrag <= 0 || betrag > kontostand)\n        {\n            return false;\n        }\n        kontostand = kontostand - betrag;\n        return true;\n    }\n}",
      ),
      requirements: [
        "Alle Attribute sind private",
        "Schreibgeschützte Eigenschaft Kontostand (double), Startwert 0",
        "Methoden bool Einzahlen(double) und bool Abheben(double)",
        "Ungültige Beträge und zu hohe Abhebungen liefern false und ändern nichts",
      ],
      harness: `
p.AttributePrivat("Bankkonto");
p.Eigenschaft("Bankkonto", "Kontostand", typeof(double), false);
p.Methode("Bankkonto", "Einzahlen", typeof(bool), typeof(double));
p.Methode("Bankkonto", "Abheben", typeof(bool), typeof(double));
p.Gleich("Startwert", 0.0, () => new Bankkonto().Kontostand);
p.Gleich("Einzahlen 100 liefert true", true, () => new Bankkonto().Einzahlen(100));
p.Gleich("Einzahlen erhöht den Kontostand", 150.5, () => { var k = new Bankkonto(); k.Einzahlen(100); k.Einzahlen(50.5); return k.Kontostand; });
p.Gleich("Einzahlen 0 liefert false", false, () => new Bankkonto().Einzahlen(0));
p.Gleich("Negativer Betrag ändert nichts", 100.0, () => { var k = new Bankkonto(); k.Einzahlen(100); k.Einzahlen(-30); return k.Kontostand; });
p.Gleich("Abheben 40 liefert true", true, () => { var k = new Bankkonto(); k.Einzahlen(100); return k.Abheben(40); });
p.Gleich("Abheben verringert den Kontostand", 60.0, () => { var k = new Bankkonto(); k.Einzahlen(100); k.Abheben(40); return k.Kontostand; });
p.Gleich("Gesamten Betrag abheben ist erlaubt", 0.0, () => { var k = new Bankkonto(); k.Einzahlen(80); k.Abheben(80); return k.Kontostand; });
p.Gleich("Zu viel abheben liefert false", false, () => { var k = new Bankkonto(); k.Einzahlen(50); return k.Abheben(50.01); });
p.Gleich("Zu viel abheben ändert nichts", 50.0, () => { var k = new Bankkonto(); k.Einzahlen(50); k.Abheben(70); return k.Kontostand; });
p.Gleich("Negativ abheben liefert false", false, () => { var k = new Bankkonto(); k.Einzahlen(50); return k.Abheben(-10); });
p.Gleich("Negativ abheben ändert nichts", 50.0, () => { var k = new Bankkonto(); k.Einzahlen(50); k.Abheben(-10); return k.Kontostand; });
`,
      hints: [
        "Eine Methode beschreibt einen Vorgang. Sie prüft zuerst, ob der Vorgang erlaubt ist, und meldet mit return true oder return false, ob er geklappt hat.",
        "Methodenkopf: public bool Einzahlen(double betrag). Mit return false; verlassen Sie die Methode sofort – die Änderung danach wird dann nicht ausgeführt.",
        "Aufbau: public bool Abheben(double betrag) { if (betrag <= 0 || betrag > kontostand) { return false; } kontostand = kontostand - betrag; return true; }",
      ],
    },
    {
      order: 2,
      title: "E-Scooter: Strecke fahren",
      description:
        "Die Klasse `EScooter` ist unten vorgegeben (übernehmen Sie sie in den Editor): Akkustand in Prozent, Verbrauch in Prozent pro km und Kilometerstand. Ergänzen Sie die Methode\n\n" +
        "`public bool StreckeFahren(double strecke)`\n\n" +
        "- Benötigt werden `strecke · verbrauch` Prozent Akku.\n" +
        "- Ist die Strecke nicht positiv oder reicht der Akku nicht, wird nicht gefahren und `false` zurückgegeben.\n" +
        "- Sonst sinkt der Akkustand um den Verbrauch, der Kilometerstand steigt um die Strecke, und die Methode liefert `true`.",
      difficulty: "medium",
      topics: ["Methode", "mehrere Attribute ändern", "bool-Rückgabe"],
      givenCode: programFrame(
        'EScooter scooter = new EScooter(2.5);\nbool gefahren = scooter.StreckeFahren(12);\nConsole.WriteLine(gefahren + " – Akku: " + scooter.Akkustand + " %, km: " + scooter.Kilometerstand);',
        scooterBasis + "\n    // Methode StreckeFahren\n\n}",
      ),
      solutionCode: programFrame(
        'EScooter scooter = new EScooter(2.5);\nbool gefahren = scooter.StreckeFahren(12);\nConsole.WriteLine(gefahren + " – Akku: " + scooter.Akkustand + " %, km: " + scooter.Kilometerstand);',
        scooterBasis + fahrenLoesung + "}",
      ),
      requirements: [
        "Methode bool StreckeFahren(double)",
        "Fahrt verringert den Akkustand um Strecke · Verbrauch und erhöht den Kilometerstand",
        "Nicht positive Strecke oder zu wenig Akku: false, keine Änderung",
        "Genau ausreichender Akku reicht für die Fahrt",
      ],
      harness: `
p.AttributePrivat("EScooter");
p.Methode("EScooter", "StreckeFahren", typeof(bool), typeof(double));
p.Gleich("Fahrt über 12 km liefert true", true, () => new EScooter(2.5).StreckeFahren(12));
p.Gleich("Akkustand nach 12 km (2,5 %/km)", 70.0, () => { var s = new EScooter(2.5); s.StreckeFahren(12); return s.Akkustand; });
p.Gleich("Kilometerstand nach 12 km", 12.0, () => { var s = new EScooter(2.5); s.StreckeFahren(12); return s.Kilometerstand; });
p.Gleich("Mehrere Fahrten addieren sich", "50|25", () => { var s = new EScooter(2); s.StreckeFahren(15); s.StreckeFahren(10); return s.Akkustand + "|" + s.Kilometerstand; });
p.Gleich("Zu lange Strecke liefert false", false, () => new EScooter(4).StreckeFahren(26));
p.Gleich("Zu lange Strecke ändert nichts", "100|0", () => { var s = new EScooter(4); s.StreckeFahren(26); return s.Akkustand + "|" + s.Kilometerstand; });
p.Gleich("Genau ausreichender Akku", true, () => new EScooter(4).StreckeFahren(25));
p.Gleich("Strecke 0 liefert false", false, () => new EScooter(2).StreckeFahren(0));
p.Gleich("Negative Strecke ändert nichts", "100|0", () => { var s = new EScooter(2); s.StreckeFahren(-5); return s.Akkustand + "|" + s.Kilometerstand; });
`,
      hints: [
        "Berechnen Sie zuerst den benötigten Akku. Erst wenn feststeht, dass die Fahrt möglich ist, ändern Sie die Attribute.",
        "Sie brauchen eine lokale Variable benoetigt = strecke * verbrauch, eine if-Abfrage mit || und zwei Zuweisungen an akkustand und kilometerstand.",
        "Aufbau: double benoetigt = …; if (strecke <= 0 || benoetigt > akkustand) { return false; } akkustand = …; kilometerstand = …; return true;",
      ],
    },
    {
      order: 3,
      title: "E-Scooter: Akku laden",
      description:
        "Ergänzen Sie die Klasse `EScooter` (unten vorgegeben, mit `StreckeFahren` aus der vorigen Aufgabe) um die Methode\n\n" +
        "`public double AkkuLaden(double prozent)`\n\n" +
        "Es wird höchstens so viel geladen, wie in den Akku passt (maximal 100 %). Die Methode gibt zurück, wie viel Prozent **tatsächlich** geladen wurden. " +
        "Ist `prozent` nicht positiv, wird nichts geladen und 0 zurückgegeben.\n\n" +
        "Tipp: Berechnen Sie zuerst den freien Platz: `100 - akkustand`.",
      difficulty: "medium",
      topics: ["Methode", "Rückgabewert", "Math.Min"],
      givenCode: programFrame(
        'EScooter scooter = new EScooter(2.5);\nscooter.StreckeFahren(20);\ndouble geladen = scooter.AkkuLaden(80);\nConsole.WriteLine("Geladen: " + geladen + " %, Akku: " + scooter.Akkustand + " %");',
        scooterBasis + fahrenLoesung + "\n    // Methode AkkuLaden\n\n}",
      ),
      solutionCode: programFrame(
        'EScooter scooter = new EScooter(2.5);\nscooter.StreckeFahren(20);\ndouble geladen = scooter.AkkuLaden(80);\nConsole.WriteLine("Geladen: " + geladen + " %, Akku: " + scooter.Akkustand + " %");',
        scooterBasis +
          fahrenLoesung +
          "\n    public double AkkuLaden(double prozent)\n    {\n        if (prozent <= 0)\n        {\n            return 0;\n        }\n\n        double frei = 100 - akkustand;\n        double geladen = Math.Min(prozent, frei);\n        akkustand = akkustand + geladen;\n        return geladen;\n    }\n}",
      ),
      requirements: [
        "Methode double AkkuLaden(double)",
        "Akkustand steigt höchstens auf 100 %",
        "Rückgabe: tatsächlich geladene Prozent",
        "Nicht positive Werte: 0, keine Änderung",
      ],
      harness: `
p.AttributePrivat("EScooter");
p.Methode("EScooter", "AkkuLaden", typeof(double), typeof(double));
p.Gleich("Laden passt vollständig: Rückgabe", 30.0, () => { var s = new EScooter(2.5); s.StreckeFahren(20); return s.AkkuLaden(30); });
p.Gleich("Laden passt vollständig: Akkustand", 80.0, () => { var s = new EScooter(2.5); s.StreckeFahren(20); s.AkkuLaden(30); return s.Akkustand; });
p.Gleich("Zu viel laden: nur bis 100 %", 100.0, () => { var s = new EScooter(2.5); s.StreckeFahren(20); s.AkkuLaden(80); return s.Akkustand; });
p.Gleich("Zu viel laden: Rückgabe = freier Platz", 50.0, () => { var s = new EScooter(2.5); s.StreckeFahren(20); return s.AkkuLaden(80); });
p.Gleich("Voller Akku: 0 geladen", 0.0, () => new EScooter(2).AkkuLaden(10));
p.Gleich("0 Prozent: Rückgabe 0", 0.0, () => { var s = new EScooter(2); s.StreckeFahren(10); return s.AkkuLaden(0); });
p.Gleich("Negativer Wert ändert nichts", 80.0, () => { var s = new EScooter(2); s.StreckeFahren(10); s.AkkuLaden(-20); return s.Akkustand; });
p.Gleich("Negativer Wert: Rückgabe 0", 0.0, () => { var s = new EScooter(2); s.StreckeFahren(10); return s.AkkuLaden(-20); });
p.Gleich("Kilometerstand bleibt beim Laden gleich", 10.0, () => { var s = new EScooter(2); s.StreckeFahren(10); s.AkkuLaden(15); return s.Kilometerstand; });
`,
      hints: [
        "Geladen wird der kleinere der beiden Werte: gewünschte Menge oder freier Platz im Akku.",
        "Freier Platz: 100 - akkustand. Math.Min(a, b) liefert den kleineren Wert. Rückgabetyp der Methode ist double.",
        "Aufbau: if (prozent <= 0) { return 0; } double frei = 100 - akkustand; double geladen = Math.Min(prozent, frei); akkustand = akkustand + geladen; return geladen;",
      ],
    },
    {
      order: 4,
      title: "Parkhaus",
      description:
        "Schreiben Sie eine Klasse `Parkhaus` mit den privaten Attributen `kapazitaet` und `belegt` (int).\n\n" +
        "- Konstruktor `Parkhaus(int kapazitaet)`: Die Kapazität muss mindestens 1 sein, sonst `ArgumentOutOfRangeException`. Zu Beginn ist kein Platz belegt.\n" +
        "- Schreibgeschützte Eigenschaften `Kapazitaet` und `Belegt` sowie die berechnete Eigenschaft `FreiePlaetze` (alle int).\n" +
        "- Methode `bool Einfahren()`: belegt einen Platz, wenn einer frei ist, sonst `false`.\n" +
        "- Methode `bool Ausfahren()`: gibt einen Platz frei, wenn mindestens einer belegt ist, sonst `false`.",
      difficulty: "medium",
      topics: ["Methoden ohne Parameter", "Konstruktor", "berechnete Eigenschaft"],
      solutionCode: programFrame(
        'Parkhaus ph = new Parkhaus(2);\nConsole.WriteLine(ph.Einfahren());\nConsole.WriteLine(ph.Einfahren());\nConsole.WriteLine(ph.Einfahren());\nConsole.WriteLine("Frei: " + ph.FreiePlaetze);',
        "class Parkhaus\n{\n    private int kapazitaet;\n    private int belegt;\n\n" +
          '    public Parkhaus(int kapazitaet)\n    {\n        if (kapazitaet < 1)\n        {\n            throw new ArgumentOutOfRangeException(nameof(kapazitaet), "Ein Parkhaus braucht mindestens einen Platz.");\n        }\n        this.kapazitaet = kapazitaet;\n        belegt = 0;\n    }\n\n' +
          "    public int Kapazitaet { get { return kapazitaet; } }\n    public int Belegt { get { return belegt; } }\n    public int FreiePlaetze { get { return kapazitaet - belegt; } }\n\n" +
          "    public bool Einfahren()\n    {\n        if (belegt >= kapazitaet)\n        {\n            return false;\n        }\n        belegt++;\n        return true;\n    }\n\n" +
          "    public bool Ausfahren()\n    {\n        if (belegt <= 0)\n        {\n            return false;\n        }\n        belegt--;\n        return true;\n    }\n}",
      ),
      requirements: [
        "Alle Attribute sind private",
        "Konstruktor Parkhaus(int) mit Prüfung (ArgumentOutOfRangeException)",
        "Schreibgeschützte Eigenschaften Kapazitaet, Belegt, FreiePlaetze (int)",
        "Methoden bool Einfahren() und bool Ausfahren()",
        "Volles bzw. leeres Parkhaus: false, keine Änderung",
      ],
      harness: `
p.AttributePrivat("Parkhaus");
p.Konstruktor("Parkhaus", typeof(int));
p.KeinStandardkonstruktor("Parkhaus");
p.Eigenschaft("Parkhaus", "Kapazitaet", typeof(int), false);
p.Eigenschaft("Parkhaus", "Belegt", typeof(int), false);
p.Eigenschaft("Parkhaus", "FreiePlaetze", typeof(int), false);
p.Methode("Parkhaus", "Einfahren", typeof(bool));
p.Methode("Parkhaus", "Ausfahren", typeof(bool));
p.Gleich("Startzustand", "3|0|3", () => { var h = new Parkhaus(3); return h.Kapazitaet + "|" + h.Belegt + "|" + h.FreiePlaetze; });
p.Gleich("Einfahren liefert true", true, () => new Parkhaus(3).Einfahren());
p.Gleich("Nach zwei Einfahrten", "2|1", () => { var h = new Parkhaus(3); h.Einfahren(); h.Einfahren(); return h.Belegt + "|" + h.FreiePlaetze; });
p.Gleich("Volles Parkhaus: Einfahren liefert false", false, () => { var h = new Parkhaus(2); h.Einfahren(); h.Einfahren(); return h.Einfahren(); });
p.Gleich("Volles Parkhaus bleibt bei Kapazität", 2, () => { var h = new Parkhaus(2); h.Einfahren(); h.Einfahren(); h.Einfahren(); return h.Belegt; });
p.Gleich("Ausfahren liefert true", true, () => { var h = new Parkhaus(2); h.Einfahren(); return h.Ausfahren(); });
p.Gleich("Ausfahren gibt Platz frei", 2, () => { var h = new Parkhaus(2); h.Einfahren(); h.Ausfahren(); return h.FreiePlaetze; });
p.Gleich("Leeres Parkhaus: Ausfahren liefert false", false, () => new Parkhaus(2).Ausfahren());
p.Gleich("Leeres Parkhaus bleibt bei 0", 0, () => { var h = new Parkhaus(2); h.Ausfahren(); return h.Belegt; });
p.Wirft<ArgumentOutOfRangeException>("Kapazität 0 löst eine Ausnahme aus", () => new Parkhaus(0));
p.KeinAttribut("Parkhaus", "freiePlaetze", "Die freien Plätze werden aus Kapazität und Belegung berechnet.");
`,
      hints: [
        "Methoden ohne Parameter haben leere Klammern: public bool Einfahren(). Die Information steckt in den Attributen des Objekts.",
        "Ein freier Platz existiert, wenn belegt < kapazitaet. belegt++ und belegt-- ändern den Wert um eins. FreiePlaetze ist eine berechnete Eigenschaft.",
        "Aufbau: public bool Einfahren() { if (belegt >= kapazitaet) { return false; } belegt++; return true; } – Ausfahren entsprechend mit belegt <= 0.",
      ],
    },
    {
      order: 5,
      title: "Spielfigur bewegen",
      description:
        "Eine Spielfigur steht auf einem Spielfeld mit 10 × 10 Feldern (Koordinaten jeweils 0 bis 9). Schreiben Sie eine Klasse `Spielfigur` mit\n\n" +
        "- den privaten Attributen `x` und `y` (int),\n" +
        "- dem Konstruktor `Spielfigur(int x, int y)` – liegt die Position außerhalb des Felds, `ArgumentOutOfRangeException`,\n" +
        "- den schreibgeschützten Eigenschaften `X` und `Y`,\n" +
        "- der Methode `bool Bewegen(int dx, int dy)`, die die Figur um dx Felder nach rechts und dy Felder nach unten bewegt – aber nur, wenn das Ziel noch auf dem Spielfeld liegt. Sonst bleibt die Figur stehen und die Methode liefert `false`,\n" +
        "- der Methode `string Beschreibung()`, die z. B. `Figur auf Feld (3|4)` zurückgibt.",
      difficulty: "hard",
      topics: ["Methoden mit mehreren Parametern", "string-Rückgabe", "Konstruktor"],
      solutionCode: programFrame(
        "Spielfigur figur = new Spielfigur(3, 4);\nfigur.Bewegen(2, -1);\nConsole.WriteLine(figur.Beschreibung());",
        "class Spielfigur\n{\n    private int x;\n    private int y;\n\n" +
          '    public Spielfigur(int x, int y)\n    {\n        if (!AufDemFeld(x, y))\n        {\n            throw new ArgumentOutOfRangeException("Die Startposition liegt außerhalb des Spielfelds.");\n        }\n        this.x = x;\n        this.y = y;\n    }\n\n' +
          "    public int X { get { return x; } }\n    public int Y { get { return y; } }\n\n" +
          "    public bool Bewegen(int dx, int dy)\n    {\n        int neuX = x + dx;\n        int neuY = y + dy;\n        if (!AufDemFeld(neuX, neuY))\n        {\n            return false;\n        }\n        x = neuX;\n        y = neuY;\n        return true;\n    }\n\n" +
          '    public string Beschreibung()\n    {\n        return "Figur auf Feld (" + x + "|" + y + ")";\n    }\n\n' +
          "    private bool AufDemFeld(int px, int py)\n    {\n        return px >= 0 && px <= 9 && py >= 0 && py <= 9;\n    }\n}",
      ),
      requirements: [
        "Alle Attribute sind private",
        "Konstruktor Spielfigur(int, int) mit Prüfung",
        "Schreibgeschützte Eigenschaften X und Y (int)",
        "Methode bool Bewegen(int, int) – nur innerhalb des Spielfelds",
        "Methode string Beschreibung() im Format „Figur auf Feld (x|y)“",
      ],
      harness: `
p.AttributePrivat("Spielfigur");
p.Konstruktor("Spielfigur", typeof(int), typeof(int));
p.KeinStandardkonstruktor("Spielfigur");
p.Eigenschaft("Spielfigur", "X", typeof(int), false);
p.Eigenschaft("Spielfigur", "Y", typeof(int), false);
p.Methode("Spielfigur", "Bewegen", typeof(bool), typeof(int), typeof(int));
p.Methode("Spielfigur", "Beschreibung", typeof(string));
p.Gleich("Startposition", "3|4", () => { var f = new Spielfigur(3, 4); return f.X + "|" + f.Y; });
p.Gleich("Beschreibung", "Figur auf Feld (3|4)", () => new Spielfigur(3, 4).Beschreibung());
p.Gleich("Bewegen innerhalb liefert true", true, () => new Spielfigur(3, 4).Bewegen(2, -1));
p.Gleich("Bewegen ändert die Position", "Figur auf Feld (5|3)", () => { var f = new Spielfigur(3, 4); f.Bewegen(2, -1); return f.Beschreibung(); });
p.Gleich("Bis an den Rand ist erlaubt", "Figur auf Feld (9|0)", () => { var f = new Spielfigur(3, 4); f.Bewegen(6, -4); return f.Beschreibung(); });
p.Gleich("Über den rechten Rand liefert false", false, () => new Spielfigur(8, 8).Bewegen(2, 0));
p.Gleich("Über den oberen Rand ändert nichts", "Figur auf Feld (2|1)", () => { var f = new Spielfigur(2, 1); f.Bewegen(0, -2); return f.Beschreibung(); });
p.Gleich("Nur eine Koordinate außerhalb: keine Teilbewegung", "Figur auf Feld (5|9)", () => { var f = new Spielfigur(5, 9); f.Bewegen(1, 1); return f.Beschreibung(); });
p.Wirft<ArgumentOutOfRangeException>("Start x = 10 löst eine Ausnahme aus", () => new Spielfigur(10, 0));
p.Wirft<ArgumentOutOfRangeException>("Start y = -1 löst eine Ausnahme aus", () => new Spielfigur(0, -1));
`,
      hints: [
        "Berechnen Sie die Zielposition zuerst in lokalen Variablen. Erst wenn sie auf dem Feld liegt, übernehmen Sie sie in die Attribute.",
        "Die Prüfung „liegt auf dem Feld“ brauchen Sie im Konstruktor und in Bewegen – eine private Hilfsmethode vermeidet doppelten Code. Texte verbinden Sie mit +.",
        "Aufbau: int neuX = x + dx; int neuY = y + dy; if (neuX < 0 || neuX > 9 || neuY < 0 || neuY > 9) { return false; } x = neuX; y = neuY; return true;",
      ],
    },
  ]),
};
