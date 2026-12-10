import { type CSharpLessonDefinition, defineCSharpTasks, programFrame } from "../types";

/**
 * OOP 6 – Übung Spielfigur
 * Laut Arbeitsblatt: Klasse aus UML-Diagramm (M1) nach fachlichen Regeln (M2) umsetzen –
 * Attribute, Eigenschaften (Name mit set-Prüfung, Rest nur get), zwei überladene Konstruktoren,
 * Methoden Schaden, Heilen, IstBesiegt, LevelAufstieg, Info.
 * Reihenfolge wie Aufgabe 2 a–d; der Code folgt der Checkliste (Klammern allein in einer Zeile,
 * eine Anweisung pro Zeile, Abschnitte mit Kommentaren).
 */

const attribute = `class Spielfigur
{
    // Attribute
    private string name;
    private int lebenspunkte;
    private int maxLebenspunkte;
    private int level;
`;

const konstruktoren = `
    // Konstruktoren
    public Spielfigur(string name)
    {
        Name = name;
        maxLebenspunkte = 100;
        lebenspunkte = maxLebenspunkte;
        level = 1;
    }

    public Spielfigur(string name, int maxLebenspunkte)
    {
        Name = name;
        if (maxLebenspunkte < 50)
        {
            maxLebenspunkte = 50;
        }
        this.maxLebenspunkte = maxLebenspunkte;
        lebenspunkte = this.maxLebenspunkte;
        level = 1;
    }
`;

const eigenschaften = `
    // Eigenschaften
    public string Name
    {
        get
        {
            return name;
        }
        set
        {
            if (value == "")
            {
                name = "Namenlos";
            }
            else
            {
                name = value;
            }
        }
    }

    public int Lebenspunkte
    {
        get
        {
            return lebenspunkte;
        }
    }

    public int MaxLebenspunkte
    {
        get
        {
            return maxLebenspunkte;
        }
    }

    public int Level
    {
        get
        {
            return level;
        }
    }
`;

const kampfMethoden = `
    // Methoden
    public void Schaden(int punkte)
    {
        if (punkte < 0)
        {
            return;
        }
        lebenspunkte = lebenspunkte - punkte;
        if (lebenspunkte < 0)
        {
            lebenspunkte = 0;
        }
    }

    public void Heilen(int punkte)
    {
        if (punkte < 0 || IstBesiegt())
        {
            return;
        }
        lebenspunkte = lebenspunkte + punkte;
        if (lebenspunkte > maxLebenspunkte)
        {
            lebenspunkte = maxLebenspunkte;
        }
    }

    public bool IstBesiegt()
    {
        return lebenspunkte == 0;
    }
`;

const levelMethoden = `
    public void LevelAufstieg()
    {
        level = level + 1;
        maxLebenspunkte = maxLebenspunkte + 10;
        lebenspunkte = maxLebenspunkte;
    }

    public string Info()
    {
        return name + " (Level " + level + "): " + lebenspunkte + "/" + maxLebenspunkte + " LP";
    }
`;

const ende = "}";

const ohneKonstruktor = 'Spielfigur figur = new Spielfigur();\nfigur.Name = "";\nConsole.WriteLine(figur.Name);';
const mitKonstruktor =
  'Spielfigur ork = new Spielfigur("Ork", 30);\nConsole.WriteLine(ork.Name + ": " + ork.Lebenspunkte + "/" + ork.MaxLebenspunkte + " LP, Level " + ork.Level);';
const mitKampf =
  'Spielfigur held = new Spielfigur("Mira");\nheld.Schaden(30);\nheld.Heilen(10);\nConsole.WriteLine(held.Lebenspunkte + " LP, besiegt: " + held.IstBesiegt());';
const mitInfo = 'Spielfigur held = new Spielfigur("Mira");\nheld.LevelAufstieg();\nheld.Schaden(20);\nConsole.WriteLine(held.Info());';

const rollenspiel = `Spielfigur held = new Spielfigur("Mira");
Spielfigur ork = new Spielfigur("Ork", 30);
Console.WriteLine(held.Info());
Console.WriteLine(ork.Info());

held.Schaden(30);
ork.Schaden(60);
Console.WriteLine(ork.IstBesiegt());

held.LevelAufstieg();
held.Schaden(20);
Console.WriteLine(held.Info());`;

/** Erzeugt eine Figur ohne Konstruktoraufruf – so lässt sich Teil b) unabhängig von den Konstruktoren prüfen. */
const leereFigur = "(Spielfigur)System.Runtime.CompilerServices.RuntimeHelpers.GetUninitializedObject(typeof(Spielfigur))";

const strukturPruefung = `
p.AttributePrivat("Spielfigur");
p.Attribut("Spielfigur", "name", typeof(string), false);
p.Attribut("Spielfigur", "lebenspunkte", typeof(int), false);
p.Attribut("Spielfigur", "maxLebenspunkte", typeof(int), false);
p.Attribut("Spielfigur", "level", typeof(int), false);
p.Eigenschaft("Spielfigur", "Name", typeof(string), true);
p.Eigenschaft("Spielfigur", "Lebenspunkte", typeof(int), false);
p.Eigenschaft("Spielfigur", "MaxLebenspunkte", typeof(int), false);
p.Eigenschaft("Spielfigur", "Level", typeof(int), false);
`;

const zustand = (v: string) => `${v}.Name + "|" + ${v}.Lebenspunkte + "|" + ${v}.MaxLebenspunkte + "|" + ${v}.Level`;

export const oop6: CSharpLessonDefinition = {
  id: "oop-6",
  order: 6,
  label: "OOP 6",
  title: "Übung Spielfigur",
  subtitle: "Klasse aus UML-Diagramm und Regeln umsetzen",
  tasks: defineCSharpTasks("oop-6", [
    {
      order: 1,
      title: "Attribute und Eigenschaften",
      description:
        "Ein Entwicklerteam programmiert ein Rollenspiel. Jede Figur hat einen Namen, Lebenspunkte (LP), einen Höchstwert an Lebenspunkten und ein Level. " +
        "Setzen Sie die Klasse `Spielfigur` aus dem UML-Diagramm schrittweise um – hier zuerst Teil a) und b).\n\n" +
        "**a) Attribute** (alle `private`, camelCase):\n\n" +
        "- `name` (string), `lebenspunkte` (int), `maxLebenspunkte` (int), `level` (int)\n\n" +
        "**b) Eigenschaften** (PascalCase):\n\n" +
        "- `Name { get; set; }` – wird ein leerer Text zugewiesen, heißt die Figur „Namenlos“.\n" +
        "- `Lebenspunkte`, `MaxLebenspunkte` und `Level` nur mit `get` (schreibgeschützt).\n\n" +
        "Tipp: Im set-Block steht der neue Wert in `value`. Prüfen Sie mit `if (value == \"\")`.\n\n" +
        "Konstruktoren folgen in der nächsten Aufgabe – bis dahin können Sie zum Testen `new Spielfigur()` verwenden.",
      difficulty: "easy",
      topics: ["UML", "Attribute", "Eigenschaften", "set mit Prüfung"],
      solutionCode: programFrame(ohneKonstruktor, attribute + eigenschaften + ende),
      requirements: [
        "Vier private Attribute name, lebenspunkte, maxLebenspunkte, level",
        "Eigenschaft Name mit get und set",
        "Leerer Name wird zu „Namenlos“",
        "Lebenspunkte, MaxLebenspunkte und Level nur lesbar",
      ],
      harness:
        strukturPruefung +
        `
p.Gleich("Name setzen und lesen", "Mira", () => { var f = ${leereFigur}; f.Name = "Mira"; return f.Name; });
p.Gleich("Leerer Name wird zu Namenlos", "Namenlos", () => { var f = ${leereFigur}; f.Name = ""; return f.Name; });
p.Gleich("Name lässt sich ändern", "Ork", () => { var f = ${leereFigur}; f.Name = "Mira"; f.Name = "Ork"; return f.Name; });
p.Gleich("Name steht im Attribut name", "Mira", () => { var f = ${leereFigur}; f.Name = "Mira"; return __Pruefer.Feld<string>(f, "name"); });
p.Gleich("Lebenspunkte liest das Attribut", 42, () => { var f = ${leereFigur}; typeof(Spielfigur).GetField("lebenspunkte", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic).SetValue(f, 42); return f.Lebenspunkte; });
p.Gleich("MaxLebenspunkte liest das Attribut", 120, () => { var f = ${leereFigur}; typeof(Spielfigur).GetField("maxLebenspunkte", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic).SetValue(f, 120); return f.MaxLebenspunkte; });
p.Gleich("Level liest das Attribut", 3, () => { var f = ${leereFigur}; typeof(Spielfigur).GetField("level", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic).SetValue(f, 3); return f.Level; });
`,
      hints: [
        "Attribute speichern die Daten und sind private. Eigenschaften sind der kontrollierte Zugang von außen: get liest, set schreibt (und kann prüfen).",
        "Attribut: private int level; – Eigenschaft nur lesen: public int Level { get { return level; } } – beim Namen zusätzlich ein set-Block mit if (value == \"\").",
        "Aufbau Name: public string Name { get { return name; } set { if (value == \"\") { name = \"Namenlos\"; } else { name = value; } } }",
      ],
    },
    {
      order: 2,
      title: "Zwei Konstruktoren (Überladung)",
      description:
        "Ergänzen Sie die Klasse (unten vorgegeben) um **beide Konstruktoren** aus dem UML-Diagramm:\n\n" +
        "- `Spielfigur(string name)` – die Figur startet mit 100 maximalen Lebenspunkten, voller Lebenspunktzahl und Level 1.\n" +
        "- `Spielfigur(string name, int maxLebenspunkte)` – wie oben, aber mit dem übergebenen Höchstwert. Ist er kleiner als 50, wird 50 verwendet.\n\n" +
        "Ein leerer Name wird auch im Konstruktor zu „Namenlos“.\n\n" +
        "Tipp: Heißen Parameter und Attribut gleich, unterscheiden Sie sie mit `this`: `this.maxLebenspunkte = maxLebenspunkte;` – " +
        "Setzen Sie den Namen über die Eigenschaft (`Name = name;`), dann greift die Prüfung aus b) automatisch.\n\n" +
        "Zwei Konstruktoren mit gleichem Namen, aber unterschiedlichen Parameterlisten nennt man **Überladung**. " +
        "Bei `new Spielfigur(\"Ork\", 30)` wählt der Compiler anhand der Anzahl und Datentypen der Argumente (string, int) den zweiten Konstruktor.",
      difficulty: "medium",
      topics: ["Konstruktor", "Überladung", "this", "Standardwerte"],
      givenCode: programFrame(mitKonstruktor, attribute + "\n    // Konstruktoren\n\n" + eigenschaften + ende),
      solutionCode: programFrame(mitKonstruktor, attribute + konstruktoren + eigenschaften + ende),
      requirements: [
        "Konstruktoren Spielfigur(string) und Spielfigur(string, int)",
        "Startwerte: 100 maximale LP, volle LP, Level 1",
        "Höchstwert unter 50 wird auf 50 gesetzt",
        "Leerer Name wird auch im Konstruktor zu „Namenlos“",
      ],
      harness:
        strukturPruefung +
        `
p.Konstruktor("Spielfigur", typeof(string));
p.Konstruktor("Spielfigur", typeof(string), typeof(int));
p.KeinStandardkonstruktor("Spielfigur");
p.Gleich("Konstruktor mit Name", "Mira|100|100|1", () => { var f = new Spielfigur("Mira"); return ${zustand("f")}; });
p.Gleich("Konstruktor mit Höchstwert 150", "Troll|150|150|1", () => { var f = new Spielfigur("Troll", 150); return ${zustand("f")}; });
p.Gleich("Höchstwert 30 wird zu 50", "Ork|50|50|1", () => { var f = new Spielfigur("Ork", 30); return ${zustand("f")}; });
p.Gleich("Höchstwert genau 50 bleibt", 50, () => new Spielfigur("Goblin", 50).MaxLebenspunkte);
p.Gleich("Leerer Name im Konstruktor", "Namenlos", () => new Spielfigur("").Name);
p.Gleich("Leerer Name im zweiten Konstruktor", "Namenlos", () => new Spielfigur("", 80).Name);
`,
      hints: [
        "Ein Konstruktor heißt wie die Klasse, hat keinen Rückgabetyp und gibt den Attributen ihre Startwerte.",
        "Zweiter Konstruktor: zuerst den Parameter prüfen (if (maxLebenspunkte < 50) …), dann mit this.maxLebenspunkte = maxLebenspunkte; zuweisen. Lebenspunkte = Höchstwert, level = 1.",
        "Aufbau: public Spielfigur(string name) { Name = name; maxLebenspunkte = 100; lebenspunkte = maxLebenspunkte; level = 1; }",
      ],
    },
    {
      order: 3,
      title: "Schaden, Heilen, IstBesiegt",
      description:
        "Ergänzen Sie die Klasse (unten vorgegeben) um drei Methoden:\n\n" +
        "- `void Schaden(int punkte)` – zieht die Punkte von den Lebenspunkten ab. Die Lebenspunkte werden nie kleiner als 0. Negative Punkte werden ignoriert.\n" +
        "- `void Heilen(int punkte)` – addiert die Punkte. Die Lebenspunkte werden nie größer als der Höchstwert. Eine besiegte Figur kann nicht geheilt werden. Negative Punkte werden ignoriert.\n" +
        "- `bool IstBesiegt()` – gibt `true` zurück, wenn die Lebenspunkte 0 sind, sonst `false`.\n\n" +
        "Tipp: Erst rechnen, dann begrenzen: `lebenspunkte = lebenspunkte - punkte;` danach prüfen, ob der Wert kleiner als 0 ist. In `Heilen` können Sie die Methode `IstBesiegt()` selbst aufrufen.",
      difficulty: "medium",
      topics: ["Methode", "void", "bool-Rückgabe", "Grenzen prüfen"],
      givenCode: programFrame(mitKampf, attribute + konstruktoren + eigenschaften + "\n    // Methoden\n\n" + ende),
      solutionCode: programFrame(mitKampf, attribute + konstruktoren + eigenschaften + kampfMethoden + ende),
      requirements: [
        "Methoden void Schaden(int), void Heilen(int), bool IstBesiegt()",
        "Lebenspunkte bleiben zwischen 0 und dem Höchstwert",
        "Negative Punkte werden ignoriert",
        "Besiegte Figur kann nicht geheilt werden",
      ],
      harness: `
p.AttributePrivat("Spielfigur");
p.Methode("Spielfigur", "Schaden", typeof(void), typeof(int));
p.Methode("Spielfigur", "Heilen", typeof(void), typeof(int));
p.Methode("Spielfigur", "IstBesiegt", typeof(bool));
p.Gleich("Schaden 30", 70, () => { var f = new Spielfigur("Mira"); f.Schaden(30); return f.Lebenspunkte; });
p.Gleich("Schaden zweimal", 45, () => { var f = new Spielfigur("Mira"); f.Schaden(30); f.Schaden(25); return f.Lebenspunkte; });
p.Gleich("Zu viel Schaden: nicht unter 0", 0, () => { var f = new Spielfigur("Mira"); f.Schaden(150); return f.Lebenspunkte; });
p.Gleich("Negativer Schaden wird ignoriert", 100, () => { var f = new Spielfigur("Mira"); f.Schaden(-20); return f.Lebenspunkte; });
p.Gleich("Neue Figur ist nicht besiegt", false, () => new Spielfigur("Mira").IstBesiegt());
p.Gleich("Bei 0 LP besiegt", true, () => { var f = new Spielfigur("Mira"); f.Schaden(100); return f.IstBesiegt(); });
p.Gleich("Bei 1 LP nicht besiegt", false, () => { var f = new Spielfigur("Mira"); f.Schaden(99); return f.IstBesiegt(); });
p.Gleich("Heilen 20 nach Schaden 50", 70, () => { var f = new Spielfigur("Mira"); f.Schaden(50); f.Heilen(20); return f.Lebenspunkte; });
p.Gleich("Heilen nicht über den Höchstwert", 100, () => { var f = new Spielfigur("Mira"); f.Schaden(10); f.Heilen(50); return f.Lebenspunkte; });
p.Gleich("Höchstwert aus dem zweiten Konstruktor", 150, () => { var f = new Spielfigur("Troll", 150); f.Schaden(40); f.Heilen(100); return f.Lebenspunkte; });
p.Gleich("Negatives Heilen wird ignoriert", 60, () => { var f = new Spielfigur("Mira"); f.Schaden(40); f.Heilen(-5); return f.Lebenspunkte; });
p.Gleich("Besiegte Figur kann nicht geheilt werden", 0, () => { var f = new Spielfigur("Ork", 30); f.Schaden(60); f.Heilen(30); return f.Lebenspunkte; });
`,
      hints: [
        "Jede Methode ändert die Lebenspunkte nur nach den Regeln: erst ungültige Eingaben abfangen, dann rechnen, dann auf die Grenzen begrenzen.",
        "Mit return; verlassen Sie eine void-Methode sofort. IstBesiegt() liefert einfach das Ergebnis des Vergleichs lebenspunkte == 0.",
        "Aufbau Schaden: if (punkte < 0) { return; } lebenspunkte = lebenspunkte - punkte; if (lebenspunkte < 0) { lebenspunkte = 0; } – Heilen entsprechend mit punkte < 0 || IstBesiegt() und maxLebenspunkte.",
      ],
    },
    {
      order: 4,
      title: "LevelAufstieg und Info",
      description:
        "Ergänzen Sie die letzten beiden Methoden (Klasse unten vorgegeben):\n\n" +
        "- `void LevelAufstieg()` – erhöht das Level um 1 und den Höchstwert um 10. Danach hat die Figur volle Lebenspunkte.\n" +
        "- `string Info()` – gibt einen Text zurück, z. B. `Mira (Level 2): 90/110 LP`.\n\n" +
        "Damit ist die Klasse aus dem UML-Diagramm vollständig.",
      difficulty: "medium",
      topics: ["Methode", "string-Rückgabe", "mehrere Attribute ändern"],
      givenCode: programFrame(mitInfo, attribute + konstruktoren + eigenschaften + kampfMethoden + "\n" + ende),
      solutionCode: programFrame(mitInfo, attribute + konstruktoren + eigenschaften + kampfMethoden + levelMethoden + ende),
      requirements: [
        "Methoden void LevelAufstieg() und string Info()",
        "Level + 1, Höchstwert + 10, danach volle Lebenspunkte",
        "Info im Format „Name (Level n): LP/Höchstwert LP“",
      ],
      harness: `
p.AttributePrivat("Spielfigur");
p.Methode("Spielfigur", "LevelAufstieg", typeof(void));
p.Methode("Spielfigur", "Info", typeof(string));
p.Gleich("Info einer neuen Figur", "Mira (Level 1): 100/100 LP", () => new Spielfigur("Mira").Info());
p.Gleich("Info nach Schaden", "Ork (Level 1): 35/50 LP", () => { var f = new Spielfigur("Ork", 30); f.Schaden(15); return f.Info(); });
p.Gleich("Level nach Aufstieg", 2, () => { var f = new Spielfigur("Mira"); f.LevelAufstieg(); return f.Level; });
p.Gleich("Höchstwert nach Aufstieg", 110, () => { var f = new Spielfigur("Mira"); f.LevelAufstieg(); return f.MaxLebenspunkte; });
p.Gleich("Volle Lebenspunkte nach Aufstieg", 110, () => { var f = new Spielfigur("Mira"); f.Schaden(70); f.LevelAufstieg(); return f.Lebenspunkte; });
p.Gleich("Beispiel aus M2", "Mira (Level 2): 90/110 LP", () => { var f = new Spielfigur("Mira"); f.LevelAufstieg(); f.Schaden(20); return f.Info(); });
p.Gleich("Zwei Aufstiege", "Namenlos (Level 3): 120/120 LP", () => { var f = new Spielfigur(""); f.LevelAufstieg(); f.LevelAufstieg(); return f.Info(); });
`,
      hints: [
        "LevelAufstieg ändert drei Attribute. Achten Sie auf die Reihenfolge: Die Lebenspunkte werden erst auf den neuen Höchstwert gesetzt.",
        "Info baut einen Text aus Attributen zusammen und gibt ihn mit return zurück – nicht mit Console.WriteLine ausgeben.",
        "Aufbau: return name + \" (Level \" + level + \"): \" + lebenspunkte + \"/\" + maxLebenspunkte + \" LP\";",
      ],
    },
    {
      order: 5,
      title: "Rollenspiel testen",
      description:
        "Testen Sie die fertige Klasse (unten vorgegeben) im Hauptprogramm. Gehen Sie so vor:\n\n" +
        "1. Erzeugen Sie die Heldin `Mira` mit dem ersten Konstruktor und einen `Ork` mit dem Höchstwert 30.\n" +
        "2. Geben Sie von beiden die `Info()` aus.\n" +
        "3. Mira erleidet 30 Schaden, der Ork 60. Geben Sie aus, ob der Ork besiegt ist.\n" +
        "4. Mira steigt ein Level auf und erleidet danach 20 Schaden. Geben Sie Miras `Info()` aus.\n\n" +
        "Erwartete Ausgabe:\n\n" +
        "```\nMira (Level 1): 100/100 LP\nOrk (Level 1): 50/50 LP\nTrue\nMira (Level 2): 90/110 LP\n```\n\n" +
        "Überlegen Sie vorher: Warum hat der Ork 50 statt 30 Lebenspunkte, und warum hat Mira am Ende 90 statt 50?",
      difficulty: "easy",
      topics: ["Objekte erzeugen", "Methoden aufrufen", "Überladung"],
      givenCode: programFrame(
        "// Figuren erzeugen, kämpfen lassen und ausgeben\n",
        attribute + konstruktoren + eigenschaften + kampfMethoden + levelMethoden + ende,
      ),
      solutionCode: programFrame(rollenspiel, attribute + konstruktoren + eigenschaften + kampfMethoden + levelMethoden + ende),
      requirements: [
        "Zwei Figuren mit beiden Konstruktoren erzeugt",
        "Ausgaben über Info() und IstBesiegt()",
        "Vier Ausgabezeilen wie vorgegeben",
      ],
      harness: `
string[] zeilen = __Pruefer.Zeilen(p.Hauptprogramm());
p.Gleich("Anzahl der Ausgabezeilen", 4, () => zeilen.Length);
p.Gleich("Zeile 1", "Mira (Level 1): 100/100 LP", () => zeilen.ElementAtOrDefault(0));
p.Gleich("Zeile 2", "Ork (Level 1): 50/50 LP", () => zeilen.ElementAtOrDefault(1));
p.Gleich("Zeile 3", "True", () => zeilen.ElementAtOrDefault(2));
p.Gleich("Zeile 4", "Mira (Level 2): 90/110 LP", () => zeilen.ElementAtOrDefault(3));
`,
      sourceChecks: [
        {
          title: "Figur mit dem ersten Konstruktor erzeugt",
          pattern: /new\s+Spielfigur\s*\(\s*[^,()]+\)/,
          message: "Erzeugen Sie Mira mit new Spielfigur(name) – nur mit dem Namen.",
        },
        {
          title: "Figur mit dem zweiten Konstruktor erzeugt",
          pattern: /new\s+Spielfigur\s*\(\s*[^,()]+,\s*30\s*\)/,
          message: "Erzeugen Sie den Ork mit new Spielfigur(name, 30).",
        },
        {
          title: "Ausgaben über Info() und IstBesiegt()",
          pattern: /\.\s*Info\s*\(\s*\)[\s\S]*\.\s*IstBesiegt\s*\(\s*\)/,
          message: "Geben Sie die Texte mit Info() und das Ergebnis von IstBesiegt() aus, statt sie fest einzutragen.",
        },
        {
          title: "Schaden und LevelAufstieg aufgerufen",
          pattern: /\.\s*Schaden\s*\([\s\S]*\.\s*LevelAufstieg\s*\(\s*\)/,
          message: "Rufen Sie Schaden(…) und LevelAufstieg() auf – die Werte sollen aus der Klasse kommen.",
        },
      ],
      hints: [
        "Erst alle Objekte erzeugen, dann die Methoden in der Reihenfolge der Aufgabe aufrufen und dazwischen ausgeben.",
        "new Spielfigur(\"Ork\", 30) ruft den zweiten Konstruktor auf (Überladung). Console.WriteLine(ork.IstBesiegt()); gibt True oder False aus.",
        "Aufbau: Spielfigur held = new Spielfigur(\"Mira\"); Spielfigur ork = new Spielfigur(\"Ork\", 30); Console.WriteLine(held.Info()); … held.LevelAufstieg(); held.Schaden(20); Console.WriteLine(held.Info());",
      ],
    },
  ]),
};

