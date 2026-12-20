import { type CSharpLessonDefinition, defineCSharpTasks, programFrame } from "../types";

/**
 * Prüfungs-Sprint: acht kurze Levels rund um die Spielfigur aus OOP 6. Jedes Level besteht aus
 * Lesekarten, einem Mini-Boss mit NumProg-Aussagenpaaren und einer Code-Aufgabe. Ab Level 2 arbeitet
 * man im eigenen Code des vorherigen Levels weiter (Level 7 ist eine eigenständige Fehlersuche,
 * Level 8 setzt auf Level 6 auf).
 */

// ---------------------------------------------------------------- Stände der Klasse Spielfigur

const attribute1 = `    // Attribute
    private string name;
    private int lebenspunkte;
    private int level;`;

const nameEigenschaft = `    public string Name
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
    }`;

const nurLesen = (typ: string, name: string, feld: string) => `    public ${typ} ${name}
    {
        get
        {
            return ${feld};
        }
    }`;

const eigenschaften2 = [nameEigenschaft, nurLesen("int", "Lebenspunkte", "lebenspunkte"), nurLesen("int", "Level", "level")].join("\n\n");

const klasse1 = `class Spielfigur
{
${attribute1}
}`;

const klasse2 = `class Spielfigur
{
${attribute1}

    // Eigenschaften
${eigenschaften2}
}`;

const klasse3 = `class Spielfigur
{
    // Attribute
    private string name;
    private int lebenspunkte;
    private int maxLebenspunkte;
    private int level;

    // Eigenschaften
${eigenschaften2}

    public int MaxLebenspunkte
    {
        get
        {
            return maxLebenspunkte;
        }
        set
        {
            if (value < 1)
            {
                throw new ArgumentOutOfRangeException("MaxLebenspunkte", "Mindestens 1 Lebenspunkt.");
            }
            maxLebenspunkte = value;
        }
    }
}`;

const kopf4 = `class Spielfigur
{
    // Attribute
    private string name;
    private int lebenspunkte;
    private int maxLebenspunkte;
    private int level;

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
        if (maxLebenspunkte >= 50)
        {
            this.maxLebenspunkte = maxLebenspunkte;
        }
        else
        {
            this.maxLebenspunkte = 50;
        }
        lebenspunkte = this.maxLebenspunkte;
        level = 1;
    }

    // Eigenschaften
${eigenschaften2}

${nurLesen("int", "MaxLebenspunkte", "maxLebenspunkte")}`;

const klasse4 = `${kopf4}
}`;

const methoden5 = `
    // Methoden
    public void Schaden(int punkte)
    {
        if (punkte > 0)
        {
            lebenspunkte = lebenspunkte - punkte;
            if (lebenspunkte < 0)
            {
                lebenspunkte = 0;
            }
        }
    }

    public void Heilen(int punkte)
    {
        if (punkte > 0 && !IstBesiegt())
        {
            lebenspunkte = lebenspunkte + punkte;
            if (lebenspunkte > maxLebenspunkte)
            {
                lebenspunkte = maxLebenspunkte;
            }
        }
    }

    public bool IstBesiegt()
    {
        return lebenspunkte == 0;
    }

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
}`;

const klasse5 = kopf4 + "\n" + methoden5;

const heiltrank = `class Heiltrank
{
    // Attribute
    private string name;
    private int heilpunkte;

    // Konstruktor
    public Heiltrank(string name, int heilpunkte)
    {
        this.name = name;
        if (heilpunkte < 0)
        {
            heilpunkte = 0;
        }
        this.heilpunkte = heilpunkte;
    }

    // Eigenschaften
    public string Name
    {
        get
        {
            return name;
        }
    }

    public int Heilpunkte
    {
        get
        {
            return heilpunkte;
        }
    }

    // Methoden
    public bool IstLeer()
    {
        return heilpunkte == 0;
    }

    public void Benutzen(Spielfigur figur)
    {
        if (!IstLeer())
        {
            figur.Heilen(heilpunkte);
            heilpunkte = 0;
        }
    }
}`;

// ---------------------------------------------------------------- Level 7: Fehlersuche Schatztruhe

const truheFehlerhaft = `class Schatztruhe
{
    // Attribute
    public int gold;
    private bool offen;

    // Konstruktor
    public void Schatztruhe(int gold)
    {
        gold = gold;
        offen = false;
    }

    // Eigenschaften
    public int Gold
    {
        get
        {
            return Gold;
        }
    }

    public bool Offen
    {
        get
        {
            return offen;
        }
    }

    // Methoden
    public void Oeffnen()
    {
        offen = true;
    }

    public void GoldNehmen(int menge)
    {
        if (offen == false || menge <= 0)
        {
            return 0;
        }
        if (menge > gold)
        {
            menge = gold;
        }
        gold = gold - menge;
        return menge;
    }
}`;

const truheRichtig = truheFehlerhaft
  .replace("public int gold;", "private int gold;")
  .replace("public void Schatztruhe(int gold)", "public Schatztruhe(int gold)")
  .replace("gold = gold;", "this.gold = gold;")
  .replace("return Gold;", "return gold;")
  .replace("public void GoldNehmen", "public int GoldNehmen");

const truheMain = `Schatztruhe truhe = new Schatztruhe(100);
Console.WriteLine(truhe.GoldNehmen(30));
truhe.Oeffnen();
Console.WriteLine(truhe.GoldNehmen(30));
Console.WriteLine(truhe.GoldNehmen(500));
Console.WriteLine(truhe.Gold);`;

// ---------------------------------------------------------------- Hauptprogramme

const main1 = `Spielfigur held = new Spielfigur();
Spielfigur gegner = new Spielfigur();
Console.WriteLine("2 Spielfiguren erstellt");`;

const main2 = `Spielfigur held = new Spielfigur();
Spielfigur gegner = new Spielfigur();
held.Name = "Mira";
gegner.Name = "";
Console.WriteLine(held.Name);
Console.WriteLine(gegner.Name);`;

const main3 = `${main2}
try
{
    held.MaxLebenspunkte = 0;
}
catch (ArgumentOutOfRangeException)
{
    Console.WriteLine("Ungültig!");
}`;

const main4 = `Spielfigur held = new Spielfigur("Mira");
Spielfigur gegner = new Spielfigur("Ork", 30);
Console.WriteLine(held.Name + ": " + held.Lebenspunkte + "/" + held.MaxLebenspunkte);
Console.WriteLine(gegner.Name + ": " + gegner.Lebenspunkte + "/" + gegner.MaxLebenspunkte);`;

const main5 = `Spielfigur held = new Spielfigur("Mira");
held.Schaden(30);
Console.WriteLine(held.Info());
held.Heilen(100);
held.LevelAufstieg();
Console.WriteLine(held.Info());`;

const main6 = `Spielfigur held = new Spielfigur("Mira");
held.Schaden(50);
Heiltrank trank = new Heiltrank("Großer Trank", 30);
trank.Benutzen(held);
Console.WriteLine(held.Info());
Console.WriteLine(trank.IstLeer());`;

const main8 = `List<Spielfigur> team = new List<Spielfigur>();
Spielfigur mira = new Spielfigur("Mira");
Spielfigur ork = new Spielfigur("Ork", 30);
Spielfigur kai = new Spielfigur("Kai");
team.Add(mira);
team.Add(ork);
team.Add(kai);

mira.LevelAufstieg();
ork.Schaden(70);
kai.Schaden(60);
Heiltrank trank = new Heiltrank("Kleiner Trank", 20);
trank.Benutzen(kai);

int besiegt = 0;
foreach (Spielfigur figur in team)
{
    Console.WriteLine(figur.Info());
    if (figur.IstBesiegt())
    {
        besiegt = besiegt + 1;
    }
}
Console.WriteLine("Besiegt: " + besiegt);`;

const mitListe = (main: string, classes: string) =>
  programFrame(main, classes).replace("using System;\n", "using System;\nusing System.Collections.Generic;\n");

// ---------------------------------------------------------------- Prüfbausteine

const setzeFeld = (obj: string, feld: string, wert: string) =>
  `typeof(Spielfigur).GetField("${feld}", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic).SetValue(${obj}, ${wert});`;

const zeilen = `string[] zeilen = __Pruefer.Zeilen(p.Hauptprogramm());`;

const hatZeile = (text: string, titel: string, meldung: string) =>
  `p.Pruefe("${titel}", () => Array.IndexOf(__Pruefer.Zeilen(p.Hauptprogramm()), "${text}") >= 0, "${meldung}");`;

const neu = `new Spielfigur("Mira")`;

export const sprint: CSharpLessonDefinition = {
  id: "sprint",
  order: 8,
  label: "Sprint",
  title: "Prüfungs-Sprint: 8 Level",
  subtitle: "Lesen, Mini-Boss, coden – in kleinen Schritten zur fertigen Spielfigur",
  mode: "sprint",
  tasks: defineCSharpTasks("sprint", [
    // ============================================================ Level 1
    {
      order: 1,
      title: "Klasse und Objekt",
      description:
        "Lege die Klasse `Spielfigur` an – **unter** der Klasse `Program`.\n\n" +
        "- Drei Attribute, alle `private`: `name` (string), `lebenspunkte` (int), `level` (int)\n" +
        "- Erzeuge im Hauptprogramm zwei Objekte: `held` und `gegner`\n" +
        "- Gib danach `2 Spielfiguren erstellt` aus\n\n" +
        "Dann **Ausführen** drücken und schauen, ob die Ausgabe kommt. Zum Schluss **Lösung prüfen**.",
      difficulty: "easy",
      topics: ["Klasse", "Objekt", "new", "private"],
      solutionCode: programFrame(main1, klasse1),
      requirements: [
        "Klasse Spielfigur mit den Attributen name, lebenspunkte, level",
        "Alle Attribute sind private",
        "Zwei Objekte mit new erzeugt",
        "Ausgabe: 2 Spielfiguren erstellt",
      ],
      harness: `
p.KlasseVorhanden("Spielfigur");
p.AttributePrivat("Spielfigur");
p.Attribut("Spielfigur", "name", typeof(string), false);
p.Attribut("Spielfigur", "lebenspunkte", typeof(int), false);
p.Attribut("Spielfigur", "level", typeof(int), false);
${zeilen}
p.Gleich("Ausgabe des Hauptprogramms", "2 Spielfiguren erstellt", () => string.Join(" | ", zeilen));
`,
      sourceChecks: [
        {
          title: "Zwei Objekte mit new erzeugt",
          pattern: /new\s+Spielfigur\s*\(/,
          min: 2,
          message: "Erzeuge zwei Objekte: Spielfigur held = new Spielfigur(); und genauso gegner.",
        },
      ],
      hints: [
        "Die Klasse steht außerhalb von Program, also nach der letzten schließenden Klammer von Program.",
        "Ein Attribut ist Zugriff + Datentyp + Name, z. B. private int level; – Objekte baust du mit Spielfigur held = new Spielfigur();",
        "Aufbau: class Spielfigur { private string name; private int lebenspunkte; private int level; } – in Main zwei Zeilen mit new und ein Console.WriteLine.",
      ],
      sprint: {
        minutes: 25,
        cards: [
          {
            kind: "read",
            title: "Bauplan und Ding",
            md: "Eine **Klasse** ist ein **Bauplan**. Ein **Objekt** ist ein echtes Ding, das nach diesem Plan gebaut wird – mit `new`.\n\nVon einer Klasse kannst du **beliebig viele** Objekte bauen. Alle haben **dieselben Attribute**, aber **eigene Werte**.",
          },
          {
            kind: "read",
            title: "So sieht das aus",
            md: "```\nclass Hund\n{\n    // Attribute\n    private string name;\n    private int alter;\n}\n\n// im Hauptprogramm\nHund bello = new Hund();   // Hund = Datentyp, bello = Objekt\n```",
          },
          {
            kind: "tip",
            title: "Namensregeln",
            md: "- Klasse: **Singular**, groß: `Hund`, nicht `Hunde`\n- private Attribute: **klein** (camelCase): `maxLebenspunkte`\n- Klasse, Eigenschaft, Methode: **groß** (PascalCase)",
          },
          {
            kind: "trap",
            title: "Falle",
            md: "Attribute **immer** `private`. `public string name;` gibt in der Arbeit Punktabzug.",
          },
        ],
        quiz: [
          {
            a: "Eine Klasse ist ein Bauplan, nach dem Objekte erzeugt werden.",
            b: "Von einer Klasse kann man nur ein einziges Objekt erzeugen.",
            answer: 1,
            why: "A stimmt. B ist falsch: beliebig viele Objekte.",
          },
          {
            a: "In `Hund bello = new Hund();` ist `bello` der Name des Objekts.",
            b: "In `Hund bello = new Hund();` ist `Hund` der Datentyp.",
            answer: 3,
            why: "Beides stimmt: Die Klasse ist ein selbst gebauter Datentyp.",
          },
        ],
      },
    },

    // ============================================================ Level 2
    {
      order: 2,
      title: "Eigenschaften",
      description:
        "Dein Code aus Level 1 ist schon im Editor. **Erweitere** die Klasse um drei Eigenschaften:\n\n" +
        "- `Name` – lesen **und** schreiben. Ein leerer Name wird zu `Namenlos`\n" +
        "- `Lebenspunkte` – **nur lesen**\n" +
        "- `Level` – **nur lesen**\n\n" +
        "Probier es im Hauptprogramm aus:\n\n" +
        '```\nheld.Name = "Mira";\ngegner.Name = "";\nConsole.WriteLine(held.Name);     // Mira\nConsole.WriteLine(gegner.Name);   // Namenlos\n```',
      difficulty: "easy",
      topics: ["Eigenschaft", "get", "set", "value"],
      solutionCode: programFrame(main2, klasse2),
      requirements: [
        "Name: lesen und schreiben, leerer Name wird zu Namenlos",
        "Lebenspunkte und Level: nur lesen",
        "Attribute bleiben private",
      ],
      harness: `
p.AttributePrivat("Spielfigur");
p.Eigenschaft("Spielfigur", "Name", typeof(string), true);
p.Eigenschaft("Spielfigur", "Lebenspunkte", typeof(int), false);
p.Eigenschaft("Spielfigur", "Level", typeof(int), false);
p.Gleich("Name setzen und lesen", "Mira", () => { var s = new Spielfigur(); s.Name = "Mira"; return s.Name; });
p.Gleich("Leerer Name wird zu Namenlos", "Namenlos", () => { var s = new Spielfigur(); s.Name = ""; return s.Name; });
p.Gleich("Danach wieder ein normaler Name", "Kai", () => { var s = new Spielfigur(); s.Name = ""; s.Name = "Kai"; return s.Name; });
p.Gleich("Level liefert das Attribut level", 7, () => { var s = new Spielfigur(); ${setzeFeld("s", "level", "7")} return s.Level; });
p.Gleich("Lebenspunkte liefert das Attribut lebenspunkte", 42, () => { var s = new Spielfigur(); ${setzeFeld("s", "lebenspunkte", "42")} return s.Lebenspunkte; });
`,
      hints: [
        "Eine Eigenschaft heißt wie das Attribut, nur groß, und hat denselben Datentyp.",
        "get { return name; } liefert den Wert. Im set steht der neue Wert in value. Nur lesen = kein set-Block.",
        "Im set: if (value == \"\") { name = \"Namenlos\"; } else { name = value; }",
      ],
      sprint: {
        minutes: 35,
        continues: true,
        cards: [
          {
            kind: "read",
            title: "Tresor und Türsteher",
            md: "Das Attribut ist ein **Tresor** (`private`). Von außen kommt man nur über die **Eigenschaft** dran – den **Türsteher**.\n\n- `get` gibt den Wert heraus\n- `set` prüft den neuen Wert und legt ihn in den Tresor",
          },
          {
            kind: "read",
            title: "Eine Eigenschaft",
            md: "```\nprivate int alter;            // Tresor\n\npublic int Alter              // Türsteher: groß, gleicher Typ\n{\n    get\n    {\n        return alter;         // klein!\n    }\n    set\n    {\n        if (value >= 0)       // value = der neue Wert\n        {\n            alter = value;\n        }\n    }\n}\n```",
          },
          {
            kind: "tip",
            title: "Wann läuft was?",
            md: "- `int a = bello.Alter;` → **get** läuft\n- `bello.Alter = 3;` → **set** läuft, `value` ist 3\n- **Ohne set** ist die Eigenschaft von außen nur lesbar",
          },
          {
            kind: "trap",
            title: "Zwei Fallen",
            md: "- `return Alter;` (groß) ruft sich selbst auf → **Endlosschleife**\n- Ohne `else` wird der Ersatzwert gleich wieder mit dem leeren Text überschrieben",
          },
        ],
        quiz: [
          {
            a: "Bei `int b = r.Breite;` wird der set-Block ausgeführt.",
            b: "Bei `r.Breite = 5;` wird der set-Block ausgeführt.",
            answer: 2,
            why: "Lesen ruft get auf, Zuweisen ruft set auf.",
          },
          {
            a: "Eine Eigenschaft ohne set-Block ist von außen schreibgeschützt.",
            b: "Eine Eigenschaft muss immer get und set haben.",
            answer: 1,
            why: "Der set-Block darf fehlen – dann ist sie nur lesbar.",
          },
        ],
      },
    },

    // ============================================================ Level 3
    {
      order: 3,
      title: "Fehler melden mit throw",
      description:
        "Neue Regel: Eine Spielfigur hat **mindestens 1** maximalen Lebenspunkt.\n\n" +
        "- Neues Attribut `maxLebenspunkte` (int, private)\n" +
        "- Eigenschaft `MaxLebenspunkte` zum Lesen und Schreiben\n" +
        "- Ist der neue Wert **kleiner als 1**, löst der set-Block eine `ArgumentOutOfRangeException` aus. Der alte Wert bleibt.\n" +
        "- Im Hauptprogramm: Versuche `held.MaxLebenspunkte = 0;` und fange den Fehler mit `try`/`catch` ab. Gib dann `Ungültig!` aus.",
      difficulty: "medium",
      topics: ["throw", "try", "catch", "Exception"],
      solutionCode: programFrame(main3, klasse3),
      requirements: [
        "Attribut maxLebenspunkte und Eigenschaft MaxLebenspunkte (lesen und schreiben)",
        "Werte unter 1 lösen ArgumentOutOfRangeException aus",
        "Der alte Wert bleibt nach dem Fehler erhalten",
        "Hauptprogramm fängt den Fehler ab und gibt Ungültig! aus",
      ],
      harness: `
p.AttributePrivat("Spielfigur");
p.Attribut("Spielfigur", "maxLebenspunkte", typeof(int), false);
p.Eigenschaft("Spielfigur", "MaxLebenspunkte", typeof(int), true);
p.Gleich("Gültiger Wert wird gespeichert", 80, () => { var s = new Spielfigur(); s.MaxLebenspunkte = 80; return s.MaxLebenspunkte; });
p.Gleich("1 ist erlaubt", 1, () => { var s = new Spielfigur(); s.MaxLebenspunkte = 1; return s.MaxLebenspunkte; });
p.Wirft<ArgumentOutOfRangeException>("0 löst ArgumentOutOfRangeException aus", () => { var s = new Spielfigur(); s.MaxLebenspunkte = 0; });
p.Wirft<ArgumentOutOfRangeException>("-5 löst ArgumentOutOfRangeException aus", () => { var s = new Spielfigur(); s.MaxLebenspunkte = -5; });
p.Gleich("Nach dem Fehler bleibt der alte Wert", 80, () => { var s = new Spielfigur(); s.MaxLebenspunkte = 80; try { s.MaxLebenspunkte = -1; } catch (ArgumentOutOfRangeException) { } return s.MaxLebenspunkte; });
${hatZeile("Ungültig!", "Hauptprogramm gibt Ungültig! aus", "Fange den Fehler in Main mit try/catch ab und gib im catch-Block Ungültig! aus.")}
`,
      sourceChecks: [
        { title: "try/catch im Hauptprogramm", pattern: /\btry\b[\s\S]*\bcatch\b/, message: "Fange den Fehler mit try { … } catch (ArgumentOutOfRangeException) { … } ab." },
      ],
      hints: [
        "Erst prüfen, dann speichern: Wenn der Wert zu klein ist, mit throw abbrechen – die Zuweisung darunter läuft dann nicht mehr.",
        "throw new ArgumentOutOfRangeException(\"MaxLebenspunkte\", \"Mindestens 1\"); und im Hauptprogramm try { … } catch (ArgumentOutOfRangeException) { … }",
        "set { if (value < 1) { throw new …; } maxLebenspunkte = value; } – Main: try { held.MaxLebenspunkte = 0; } catch (ArgumentOutOfRangeException) { Console.WriteLine(\"Ungültig!\"); }",
      ],
      sprint: {
        minutes: 20,
        continues: true,
        cards: [
          {
            kind: "read",
            title: "Alarm schlagen",
            md: "Manchmal soll ein ungültiger Wert nicht still ignoriert werden. Dann schlägt der set-Block **Alarm**: `throw`.\n\nDas Hauptprogramm **fängt** den Alarm mit `try`/`catch`. Ohne das stürzt das Programm ab.",
          },
          {
            kind: "read",
            title: "So geht's",
            md: "```\n// in der Klasse\nset\n{\n    if (value < 0)\n    {\n        throw new ArgumentOutOfRangeException(\"Preis\", \"Nicht negativ!\");\n    }\n    preis = value;            // läuft nach throw NICHT mehr\n}\n\n// im Hauptprogramm\ntry\n{\n    artikel.Preis = -5;\n}\ncatch (ArgumentOutOfRangeException)\n{\n    Console.WriteLine(\"Fehler!\");\n}\n```",
          },
          {
            kind: "trap",
            title: "Merke",
            md: "Eine Exception ist ein **Laufzeitfehler**. Der Compiler meldet sie **nicht** – sie passiert erst, wenn das Programm läuft.",
          },
        ],
        quiz: [
          {
            a: "Mit `throw new ArgumentOutOfRangeException(…)` kann ein set-Block eine ungültige Zuweisung melden.",
            b: "Eine Exception wird schon vom Compiler gemeldet, bevor das Programm startet.",
            answer: 1,
            why: "Exceptions passieren erst zur Laufzeit.",
          },
          {
            a: "Nach `throw` läuft der Rest des Blocks weiter.",
            b: "Mit try/catch kann man eine Exception abfangen.",
            answer: 2,
            why: "throw bricht sofort ab – deshalb bleibt der alte Wert erhalten.",
          },
        ],
      },
    },

    // ============================================================ Level 4
    {
      order: 4,
      title: "Konstruktoren",
      description:
        "Jetzt bekommt die Spielfigur ihre **Geburt**: zwei Konstruktoren.\n\n" +
        "- `Spielfigur(string name)`: 100 maximale Lebenspunkte, startet mit vollen Lebenspunkten, Level 1\n" +
        "- `Spielfigur(string name, int maxLebenspunkte)`: wie oben, aber mit eigenem Maximum – **mindestens 50**. Kleinere Werte werden zu 50.\n" +
        "- Den Namen über die Eigenschaft setzen (`Name = name;`), damit `Namenlos` auch hier greift\n\n" +
        "**Umbauen:** Wie im Arbeitsblatt ist `MaxLebenspunkte` ab jetzt **nur lesbar** – lösche den set-Block (und den try/catch in Main).\n\n" +
        "Du wirst sehen: `new Spielfigur()` in Main wird jetzt **rot**. Warum, steht links. Ändere es zu `new Spielfigur(\"Mira\")` und `new Spielfigur(\"Ork\", 30)`.",
      difficulty: "medium",
      topics: ["Konstruktor", "Überladung", "this", "Standardkonstruktor"],
      solutionCode: programFrame(main4, klasse4),
      requirements: [
        "Konstruktor Spielfigur(string)",
        "Konstruktor Spielfigur(string, int) mit mindestens 50 LP",
        "Kein Konstruktor ohne Parameter mehr",
        "MaxLebenspunkte ist nur lesbar",
        "Leerer Name im Konstruktor wird zu Namenlos",
      ],
      harness: `
p.Konstruktor("Spielfigur", typeof(string));
p.Konstruktor("Spielfigur", typeof(string), typeof(int));
p.KeinStandardkonstruktor("Spielfigur");
p.Eigenschaft("Spielfigur", "MaxLebenspunkte", typeof(int), false);
p.Gleich("Spielfigur(\\"Mira\\"): Name|LP|Max|Level", "Mira|100|100|1", () => { var s = ${neu}; return s.Name + "|" + s.Lebenspunkte + "|" + s.MaxLebenspunkte + "|" + s.Level; });
p.Gleich("Spielfigur(\\"Troll\\", 80)", "Troll|80|80|1", () => { var s = new Spielfigur("Troll", 80); return s.Name + "|" + s.Lebenspunkte + "|" + s.MaxLebenspunkte + "|" + s.Level; });
p.Gleich("Zu wenig LP werden zu 50", "50|50", () => { var s = new Spielfigur("Ork", 30); return s.Lebenspunkte + "|" + s.MaxLebenspunkte; });
p.Gleich("Genau 50 ist erlaubt", 50, () => new Spielfigur("Ork", 50).MaxLebenspunkte);
p.Gleich("Leerer Name im Konstruktor", "Namenlos", () => new Spielfigur("").Name);
p.Gleich("Leerer Name im zweiten Konstruktor", "Namenlos", () => new Spielfigur("", 70).Name);
`,
      hints: [
        "Ein Konstruktor heißt wie die Klasse und hat keinen Rückgabetyp – auch kein void.",
        "Im zweiten Konstruktor heißen Parameter und Attribut gleich: this.maxLebenspunkte ist das Attribut, maxLebenspunkte (ohne this) der Parameter.",
        "public Spielfigur(string name) { Name = name; maxLebenspunkte = 100; lebenspunkte = maxLebenspunkte; level = 1; } – der zweite genauso, mit if (maxLebenspunkte >= 50) … else … 50.",
      ],
      sprint: {
        minutes: 35,
        continues: true,
        cards: [
          {
            kind: "read",
            title: "Die Geburt eines Objekts",
            md: "Der **Konstruktor** läuft **genau einmal**, wenn du `new` schreibst. Er setzt die Startwerte.\n\n- heißt **wie die Klasse**\n- hat **keinen Rückgabetyp**, auch nicht `void`\n- ist `public`",
          },
          {
            kind: "read",
            title: "Zwei Konstruktoren = Überladung",
            md: "```\npublic Hund(string name)\n{\n    Name = name;          // über die Eigenschaft -> Prüfung läuft mit\n    alter = 0;\n}\n\npublic Hund(string name, int alter)\n{\n    Name = name;\n    this.alter = alter;   // this.alter = Attribut, alter = Parameter\n}\n```\nErlaubt, weil die **Parameterlisten** verschieden sind (Anzahl, Typ, Reihenfolge).",
          },
          {
            kind: "trap",
            title: "Der Standardkonstruktor verschwindet",
            md: "Ohne eigenen Konstruktor gibt es automatisch `new Hund()`. **Sobald du einen eigenen schreibst, ist der weg.** Genau deshalb wird `new Spielfigur()` gleich rot.",
          },
          {
            kind: "trap",
            title: "name = name;",
            md: "macht **nichts** – der Parameter wird sich selbst zugewiesen. Richtig: `this.name = name;` oder `Name = name;`",
          },
        ],
        quiz: [
          {
            a: "Ein Konstruktor hat den Rückgabetyp void.",
            b: "Ein Konstruktor heißt genauso wie die Klasse.",
            answer: 2,
            why: "Konstruktoren haben gar keinen Rückgabetyp.",
          },
          {
            a: "Haben Parameter und Attribut denselben Namen, ist ohne this der Parameter gemeint.",
            b: "Auch mit eigenem Konstruktor mit Parametern geht weiterhin `new Person()`.",
            answer: 1,
            why: "Der Standardkonstruktor verschwindet, sobald es einen eigenen gibt.",
          },
          {
            a: "Überladene Konstruktoren müssen sich in den Parameternamen unterscheiden.",
            b: "Der Konstruktor läuft bei jedem new einmal.",
            answer: 2,
            why: "Entscheidend sind Anzahl, Typen und Reihenfolge – nicht die Namen.",
          },
        ],
      },
    },

    // ============================================================ Level 5
    {
      order: 5,
      title: "Methoden",
      description:
        "Jetzt kann die Spielfigur etwas **tun**. Schreibe fünf Methoden:\n\n" +
        "- `Schaden(int punkte)` – zieht Punkte ab, nie unter 0. Punkte ≤ 0 werden ignoriert.\n" +
        "- `Heilen(int punkte)` – addiert Punkte, nie über das Maximum. Punkte ≤ 0 ignorieren. **Besiegte Figuren** kann man nicht heilen.\n" +
        "- `IstBesiegt()` – `true`, wenn die Lebenspunkte 0 sind\n" +
        "- `LevelAufstieg()` – Level +1, Maximum +10, danach voll geheilt\n" +
        "- `Info()` – liefert z. B. `Mira (Level 1): 70/100 LP`\n\n" +
        "Teste in Main:\n\n" +
        '```\nSpielfigur held = new Spielfigur("Mira");\nheld.Schaden(30);\nConsole.WriteLine(held.Info());   // Mira (Level 1): 70/100 LP\n```',
      difficulty: "medium",
      topics: ["Methode", "void", "bool", "return"],
      solutionCode: programFrame(main5, klasse5),
      requirements: [
        "Schaden: nie unter 0, ungültige Punkte ignorieren",
        "Heilen: nie über das Maximum, Besiegte nicht heilen",
        "IstBesiegt liefert bool",
        "LevelAufstieg: Level +1, Maximum +10, voll geheilt",
        "Info liefert den Text im vorgegebenen Format",
      ],
      harness: `
p.Methode("Spielfigur", "Schaden", typeof(void), typeof(int));
p.Methode("Spielfigur", "Heilen", typeof(void), typeof(int));
p.Methode("Spielfigur", "IstBesiegt", typeof(bool));
p.Methode("Spielfigur", "LevelAufstieg", typeof(void));
p.Methode("Spielfigur", "Info", typeof(string));
p.Gleich("Schaden 30", 70, () => { var s = ${neu}; s.Schaden(30); return s.Lebenspunkte; });
p.Gleich("Schaden über 0 hinaus wird 0", 0, () => { var s = ${neu}; s.Schaden(150); return s.Lebenspunkte; });
p.Gleich("Negativer Schaden wird ignoriert", 100, () => { var s = ${neu}; s.Schaden(-20); return s.Lebenspunkte; });
p.Gleich("Heilen bis höchstens zum Maximum", 100, () => { var s = ${neu}; s.Schaden(30); s.Heilen(50); return s.Lebenspunkte; });
p.Gleich("Heilen um 10", 80, () => { var s = ${neu}; s.Schaden(30); s.Heilen(10); return s.Lebenspunkte; });
p.Gleich("Negatives Heilen wird ignoriert", 70, () => { var s = ${neu}; s.Schaden(30); s.Heilen(-10); return s.Lebenspunkte; });
p.Gleich("Besiegte Figur wird nicht geheilt", 0, () => { var s = ${neu}; s.Schaden(100); s.Heilen(20); return s.Lebenspunkte; });
p.Gleich("IstBesiegt am Anfang", false, () => ${neu}.IstBesiegt());
p.Gleich("IstBesiegt bei 0 LP", true, () => { var s = ${neu}; s.Schaden(100); return s.IstBesiegt(); });
p.Gleich("LevelAufstieg", "2|110|110", () => { var s = ${neu}; s.Schaden(40); s.LevelAufstieg(); return s.Level + "|" + s.MaxLebenspunkte + "|" + s.Lebenspunkte; });
p.Gleich("Info", "Mira (Level 1): 70/100 LP", () => { var s = ${neu}; s.Schaden(30); return s.Info(); });
p.Gleich("Info nach Aufstieg", "Ork (Level 2): 60/60 LP", () => { var s = new Spielfigur("Ork", 30); s.LevelAufstieg(); return s.Info(); });
`,
      hints: [
        "Muster: erst ungültige Eingaben abfangen, dann rechnen, dann auf die Grenze begrenzen.",
        "IstBesiegt: return lebenspunkte == 0; – in Heilen kannst du sie aufrufen: if (punkte > 0 && !IstBesiegt())",
        "Info: return name + \" (Level \" + level + \"): \" + lebenspunkte + \"/\" + maxLebenspunkte + \" LP\";",
      ],
      sprint: {
        minutes: 40,
        continues: true,
        cards: [
          {
            kind: "read",
            title: "Was ein Objekt tut",
            md: "Methoden sind **Vorgänge**: `Schaden()`, `Heilen()`, `Tanken()`. Davor steht, was zurückkommt:\n\n- `void` → **nichts**\n- `bool` → `true` / `false`\n- `string`, `int` … → ein Wert mit `return`",
          },
          {
            kind: "read",
            title: "Das Muster, das fast immer kommt",
            md: "```\npublic void Tanken(int liter)\n{\n    if (liter > 0)                      // 1. Quatsch ignorieren\n    {\n        tank = tank + liter;            // 2. rechnen\n        if (tank > maxTank)             // 3. begrenzen\n        {\n            tank = maxTank;\n        }\n    }\n}\n\npublic bool IstLeer()\n{\n    return tank == 0;                   // Vergleich ist schon true/false\n}\n```",
          },
          {
            kind: "tip",
            title: "Aufruf",
            md: "Über das **Objekt**: `held.Schaden(30);` – nicht über die Klasse (`Spielfigur.Schaden(30)` geht nicht).",
          },
        ],
        quiz: [
          {
            a: "Eine Methode mit Rückgabetyp void liefert einen Wert zurück.",
            b: "Eine Methode mit Rückgabetyp bool kann melden, ob etwas geklappt hat.",
            answer: 2,
            why: "void heißt: kein Rückgabewert.",
          },
          {
            a: "Eine Methode darf mehrere Attribute gemeinsam ändern.",
            b: "Methoden ruft man über den Klassennamen auf, z. B. `Auto.Fahren(10);`",
            answer: 1,
            why: "Methoden ruft man über das Objekt auf: auto.Fahren(10);",
          },
        ],
      },
    },

    // ============================================================ Level 6
    {
      order: 6,
      title: "UML in Code übersetzen",
      description:
        "Die Spielfigur bekommt einen **Heiltrank**. Baue die Klasse genau nach diesem UML-Diagramm – **unter** der Spielfigur:\n\n" +
        "```\n" +
        "Heiltrank\n" +
        "--------------------------------------\n" +
        "- name: string\n" +
        "- heilpunkte: int\n" +
        "--------------------------------------\n" +
        "+ Heiltrank(name: string, heilpunkte: int)\n" +
        "+ Name {get;}: string\n" +
        "+ Heilpunkte {get;}: int\n" +
        "+ IstLeer(): bool\n" +
        "+ Benutzen(figur: Spielfigur): void\n" +
        "```\n\n" +
        "Regeln:\n\n" +
        "- Negative Heilpunkte im Konstruktor werden zu 0\n" +
        "- `IstLeer()` ist `true`, wenn keine Heilpunkte mehr da sind\n" +
        "- `Benutzen(figur)`: Ist der Trank nicht leer, heilt er die Figur (`figur.Heilen(…)`) und ist danach leer",
      difficulty: "medium",
      topics: ["UML", "Klasse", "Objekt als Parameter"],
      solutionCode: programFrame(main6, klasse5 + "\n\n" + heiltrank),
      requirements: [
        "Klasse Heiltrank mit privaten Attributen name und heilpunkte",
        "Konstruktor Heiltrank(string, int), negative Heilpunkte werden 0",
        "Name und Heilpunkte nur lesbar",
        "IstLeer() und Benutzen(Spielfigur) wie beschrieben",
      ],
      harness: `
p.KlasseVorhanden("Heiltrank");
p.AttributePrivat("Heiltrank");
p.Attribut("Heiltrank", "name", typeof(string), false);
p.Attribut("Heiltrank", "heilpunkte", typeof(int), false);
p.Konstruktor("Heiltrank", typeof(string), typeof(int));
p.Eigenschaft("Heiltrank", "Name", typeof(string), false);
p.Eigenschaft("Heiltrank", "Heilpunkte", typeof(int), false);
p.Methode("Heiltrank", "IstLeer", typeof(bool));
p.Methode("Heiltrank", "Benutzen", typeof(void), typeof(Spielfigur));
p.Gleich("Neuer Trank", "Großer Trank|30|False", () => { var t = new Heiltrank("Großer Trank", 30); return t.Name + "|" + t.Heilpunkte + "|" + t.IstLeer(); });
p.Gleich("Negative Heilpunkte werden 0", "0|True", () => { var t = new Heiltrank("Kaputt", -5); return t.Heilpunkte + "|" + t.IstLeer(); });
p.Gleich("Benutzen heilt die Figur", 80, () => { var s = ${neu}; s.Schaden(50); new Heiltrank("T", 30).Benutzen(s); return s.Lebenspunkte; });
p.Gleich("Nach Benutzen ist der Trank leer", "0|True", () => { var s = ${neu}; s.Schaden(50); var t = new Heiltrank("T", 30); t.Benutzen(s); return t.Heilpunkte + "|" + t.IstLeer(); });
p.Gleich("Leerer Trank heilt nicht mehr", 80, () => { var s = ${neu}; s.Schaden(50); var t = new Heiltrank("T", 30); t.Benutzen(s); t.Benutzen(s); return s.Lebenspunkte; });
p.Gleich("Heilen bleibt beim Maximum", 100, () => { var s = ${neu}; s.Schaden(10); new Heiltrank("T", 50).Benutzen(s); return s.Lebenspunkte; });
`,
      hints: [
        "UML: - heißt private, + heißt public. Der Datentyp steht hinter dem Doppelpunkt – in C# kommt er nach vorne.",
        "{get;} heißt: Eigenschaft nur mit get. Benutzen bekommt ein Spielfigur-Objekt als Parameter und ruft dessen Methode Heilen auf.",
        "public void Benutzen(Spielfigur figur) { if (!IstLeer()) { figur.Heilen(heilpunkte); heilpunkte = 0; } }",
      ],
      sprint: {
        minutes: 30,
        continues: true,
        cards: [
          {
            kind: "read",
            title: "Drei Felder",
            md: "```\nSpielfigur                       <- 1. Klassenname\n---------------------------------\n- name: string                   <- 2. Attribute\n- level: int\n---------------------------------\n+ Spielfigur(name: string)       <- 3. Konstruktoren,\n+ Level {get;}: int                 Eigenschaften,\n+ Schaden(punkte: int): void        Methoden\n```",
          },
          {
            kind: "tip",
            title: "Übersetzen",
            md: "- `-` → `private`, `+` → `public`, `#` → `protected`\n- `level: int` → `int level` (Typ nach vorne!)\n- `{get;}` → nur get, `{get; set;}` → beides\n- `Schaden(punkte: int): void` → `public void Schaden(int punkte)`\n- Konstruktor: **ohne** Rückgabetyp",
          },
          {
            kind: "read",
            title: "Objektdiagramm",
            md: "Zeigt **ein** echtes Objekt mit seinen Werten. Die Kopfzeile ist **unterstrichen**: `held : Spielfigur`, darunter z. B. `level = 3`.",
          },
        ],
        quiz: [
          {
            a: "Im UML-Klassendiagramm bedeutet `-` private und `+` public.",
            b: "`+ Name {get;}: string` kann von außen geändert werden.",
            answer: 1,
            why: "{get;} heißt nur lesbar.",
          },
          {
            a: "Ein Konstruktor steht im Diagramm mit dem Rückgabetyp void.",
            b: "Ein Klassendiagramm zeigt die Attributwerte aller Objekte.",
            answer: 0,
            why: "Kein Rückgabetyp beim Konstruktor; Werte zeigt nur das Objektdiagramm.",
          },
        ],
      },
    },

    // ============================================================ Level 7
    {
      order: 7,
      title: "Fehler-Jagd",
      description:
        "Im Editor steht eine **Schatztruhe** mit **5 Fehlern**. Finde und behebe sie. Die roten Unterstreichungen helfen dir bei manchen – aber nicht bei allen!\n\n" +
        "So soll die Truhe funktionieren:\n\n" +
        "- Attribute privat, `Gold` und `Offen` nur lesbar\n" +
        "- Der Konstruktor bekommt die Goldmenge, die Truhe ist zu\n" +
        "- `GoldNehmen(menge)` gibt zurück, wie viel Gold man bekommt: 0, wenn die Truhe zu ist oder die Menge ≤ 0. Nie mehr, als drin ist.\n\n" +
        "Richtige Ausgabe des Hauptprogramms: `0`, `30`, `70`, `0` (je eine Zeile).",
      difficulty: "medium",
      topics: ["Fehler finden", "this", "Endlosschleife", "Rückgabetyp"],
      givenCode: programFrame(truheMain, truheFehlerhaft),
      solutionCode: programFrame(truheMain, truheRichtig),
      requirements: [
        "Alle Attribute private",
        "Echter Konstruktor Schatztruhe(int)",
        "Gold liefert die Goldmenge (ohne Endlosschleife)",
        "GoldNehmen liefert die genommene Menge (int)",
        "Ausgabe: 0, 30, 70, 0",
      ],
      harness: `
p.AttributePrivat("Schatztruhe");
p.Konstruktor("Schatztruhe", typeof(int));
p.KeinStandardkonstruktor("Schatztruhe");
p.Eigenschaft("Schatztruhe", "Gold", typeof(int), false);
p.Methode("Schatztruhe", "GoldNehmen", typeof(int), typeof(int));
p.Gleich("Konstruktor speichert das Gold", 250, () => new Schatztruhe(250).Gold);
p.Gleich("Neue Truhe ist zu", false, () => new Schatztruhe(10).Offen);
p.Gleich("Geschlossene Truhe gibt nichts", "0|50", () => { var t = new Schatztruhe(50); return t.GoldNehmen(20) + "|" + t.Gold; });
p.Gleich("Offene Truhe gibt Gold", "20|30", () => { var t = new Schatztruhe(50); t.Oeffnen(); return t.GoldNehmen(20) + "|" + t.Gold; });
p.Gleich("Nie mehr als drin ist", "50|0", () => { var t = new Schatztruhe(50); t.Oeffnen(); return t.GoldNehmen(80) + "|" + t.Gold; });
${zeilen}
p.Gleich("Ausgabe des Hauptprogramms", "0 | 30 | 70 | 0", () => string.Join(" | ", zeilen));
`,
      hints: [
        "Geh die Checkliste durch: Sind alle Attribute private? Hat der Konstruktor einen Rückgabetyp (darf er nicht)? Wird this gebraucht? Gibt get das Attribut oder sich selbst zurück? Passt der Rückgabetyp zu return?",
        "Zwei Fehler meldet der Compiler sofort (void beim Konstruktor, return mit Wert in void-Methode). Die anderen drei findest du nur durch Nachdenken.",
        "Die fünf Fehler: public int gold → private; public void Schatztruhe → public Schatztruhe; gold = gold → this.gold = gold; return Gold → return gold; void GoldNehmen → int GoldNehmen.",
      ],
      sprint: {
        minutes: 30,
        startWithGiven: true,
        cards: [
          {
            kind: "read",
            title: "Fehler-Checkliste",
            md: "Geh jede Klasse in dieser Reihenfolge durch:\n\n- Attribute `private`?\n- Konstruktor ohne Rückgabetyp?\n- `this.` bei gleichen Namen?\n- `get` gibt das **kleine** Attribut zurück?\n- `set` benutzt `value`?\n- Rückgabetyp passt zum `return`?\n- `==` statt `=` im `if`?",
          },
          {
            kind: "trap",
            title: "Nicht alles wird rot",
            md: "Manche Fehler meldet der Compiler sofort. Andere laufen ohne Fehlermeldung – und liefern nur falsche Ergebnisse (z. B. `gold = gold;`). Die findest du durch **Ausführen** und Nachdenken.",
          },
        ],
        quiz: [
          {
            a: "Im Konstruktor `public Person(string name) { name = name; }` bekommt das Attribut den Wert.",
            b: "`get { return Name; }` in der Eigenschaft Name führt zu einer Endlosschleife.",
            answer: 2,
            why: "name = name weist den Parameter sich selbst zu.",
          },
          {
            a: "Wird kein Zugriffsmodifizierer angegeben, ist ein Attribut automatisch public.",
            b: "Eine Methode mit Rückgabetyp double kann mit `return \"Fehler\";` einen Text zurückgeben.",
            answer: 0,
            why: "Standard ist private; return muss zum Rückgabetyp passen.",
          },
        ],
      },
    },

    // ============================================================ Level 8
    {
      order: 8,
      title: "Endboss: das Team",
      description:
        "Dein Code aus **Level 6** (Spielfigur + Heiltrank) ist wieder im Editor. Schreibe nur das **Hauptprogramm** neu – es soll **genau** das ausgeben:\n\n" +
        "```\nMira (Level 2): 110/110 LP\nOrk (Level 1): 0/50 LP\nKai (Level 1): 60/100 LP\nBesiegt: 1\n```\n\n" +
        "So soll es passieren:\n\n" +
        "- Lege eine `List<Spielfigur>` an und füge **Mira**, **Ork** (mit 30 LP gewünscht) und **Kai** hinzu\n" +
        "- Mira steigt ein Level auf, Ork bekommt 70 Schaden, Kai bekommt 60 Schaden und trinkt einen Heiltrank mit 20 Punkten\n" +
        "- Gib mit `foreach` jede Figur mit `Info()` aus und **zähle** dabei, wie viele besiegt sind\n\n" +
        "Ganz oben brauchst du dafür: `using System.Collections.Generic;`",
      difficulty: "hard",
      topics: ["List", "foreach", "Objekte", "Hauptprogramm"],
      solutionCode: mitListe(main8, klasse5 + "\n\n" + heiltrank),
      requirements: [
        "Figuren in einer List<Spielfigur>",
        "Ausgabe mit foreach und Info()",
        "Besiegte werden mit IstBesiegt() gezählt",
        "Kai wird mit einem Heiltrank geheilt",
        "Genau die vorgegebene Ausgabe",
      ],
      harness: `
${zeilen}
p.Gleich("Ausgabe des Hauptprogramms", "Mira (Level 2): 110/110 LP | Ork (Level 1): 0/50 LP | Kai (Level 1): 60/100 LP | Besiegt: 1", () => string.Join(" | ", zeilen));
`,
      sourceChecks: [
        { title: "Liste von Spielfiguren", pattern: /List\s*<\s*Spielfigur\s*>/, message: "Lege die Figuren in einer List<Spielfigur> ab." },
        { title: "foreach über die Liste", pattern: /foreach\s*\(\s*Spielfigur\s+\w+\s+in\s+\w+\s*\)/, message: "Gib die Figuren mit foreach (Spielfigur figur in team) aus." },
        { title: "Info() wird benutzt", pattern: /\.Info\s*\(\s*\)/, message: "Die Zeilen sollen mit figur.Info() entstehen, nicht von Hand geschrieben." },
        { title: "IstBesiegt() wird benutzt", pattern: /\.IstBesiegt\s*\(\s*\)/, message: "Zähle die Besiegten mit if (figur.IstBesiegt())." },
        { title: "Heiltrank wird benutzt", pattern: /\.Benutzen\s*\(/, message: "Kai soll mit trank.Benutzen(kai) geheilt werden." },
      ],
      hints: [
        "Erst alle Objekte bauen und in die Liste packen, dann die Aktionen, ganz am Ende die Schleife.",
        "List<Spielfigur> team = new List<Spielfigur>(); team.Add(mira); … – Zähler vor der Schleife: int besiegt = 0;",
        "foreach (Spielfigur figur in team) { Console.WriteLine(figur.Info()); if (figur.IstBesiegt()) { besiegt = besiegt + 1; } } – danach Console.WriteLine(\"Besiegt: \" + besiegt);",
      ],
      sprint: {
        minutes: 40,
        continues: true,
        continueFrom: 6,
        cards: [
          {
            kind: "read",
            title: "Viele Objekte in einer Liste",
            md: "```\nList<Hund> rudel = new List<Hund>();\nrudel.Add(new Hund(\"Bello\"));\nrudel.Add(new Hund(\"Rex\"));\n\nint alt = 0;\nforeach (Hund h in rudel)          // jeder Hund genau einmal\n{\n    Console.WriteLine(h.Name);\n    if (h.Alter > 10)\n    {\n        alt = alt + 1;            // mitzählen\n    }\n}\n```",
          },
          {
            kind: "tip",
            title: "Erst rechnen, dann schreiben",
            md: "Rechne die erwartete Ausgabe vorher auf Papier aus. Ork wünscht sich 30 LP – was macht der zweite Konstruktor daraus?",
          },
        ],
        quiz: [
          {
            a: "Eine Liste kann nur int, double und string verwalten.",
            b: "Mit `List<Auto> autos = new List<Auto>();` kann man viele Auto-Objekte verwalten.",
            answer: 2,
            why: "Listen können jeden Datentyp verwalten, auch eigene Klassen.",
          },
          {
            a: "Attribute speichern die Daten (den Zustand) eines Objekts.",
            b: "Attribute beschreiben, was ein Objekt tun kann.",
            answer: 1,
            why: "Was ein Objekt tun kann, beschreiben Methoden.",
          },
          {
            a: "Datenkapselung heißt: Attribute können von außen nicht direkt geändert werden.",
            b: "Zu jedem Attribut muss es eine Eigenschaft geben.",
            answer: 1,
            why: "Nicht jedes Attribut braucht eine Eigenschaft.",
          },
          {
            a: "Eine berechnete Eigenschaft (z. B. Flaeche) braucht ein eigenes Attribut.",
            b: "Eine berechnete Eigenschaft hat keinen set-Block.",
            answer: 2,
            why: "Berechnet = kein eigenes Attribut, kein set.",
          },
        ],
      },
    },
  ]),
};
