import { type CSharpLessonDefinition, defineCSharpTasks, programFrame } from "../types";

/**
 * OOP 1 – Objekte, Attribute, Klassen
 * Inhalte laut Unterricht: Klasse als Bauplan, öffentliche Attribute, Objekte mit new erzeugen,
 * Attributwerte zuweisen und ausgeben, Listen von Objekten, Programmierrichtlinien.
 */
export const oop1: CSharpLessonDefinition = {
  id: "oop-1",
  order: 1,
  label: "OOP 1",
  title: "Objekte, Attribute, Klassen",
  subtitle: "class, öffentliche Attribute, new, Listen von Objekten",
  tasks: defineCSharpTasks("oop-1", [
    {
      order: 1,
      title: "Klasse Buch",
      description:
        "Eine Bibliothek möchte Bücher verwalten. Schreiben Sie eine Klasse `Buch` mit drei öffentlichen Attributen:\n\n" +
        "- `Titel` (string)\n- `Autor` (string)\n- `Seitenzahl` (int)\n\n" +
        "Die Klasse steht unterhalb der Klasse `Program`. Im Hauptprogramm können Sie Ihre Klasse ausprobieren – geprüft wird nur die Klasse.",
      difficulty: "easy",
      topics: ["class", "public", "Attribute"],
      solutionCode: programFrame(
        'Buch b = new Buch();\nb.Titel = "Momo";\nb.Autor = "Michael Ende";\nb.Seitenzahl = 304;\nConsole.WriteLine(b.Titel + " von " + b.Autor);',
        "class Buch\n{\n    public string Titel;\n    public string Autor;\n    public int Seitenzahl;\n}",
      ),
      requirements: [
        "Klasse Buch",
        "Öffentliches Attribut Titel (string)",
        "Öffentliches Attribut Autor (string)",
        "Öffentliches Attribut Seitenzahl (int)",
        "Attributwerte lassen sich setzen und lesen",
      ],
      harness: `
p.KlasseVorhanden("Buch");
p.Attribut("Buch", "Titel", typeof(string), true);
p.Attribut("Buch", "Autor", typeof(string), true);
p.Attribut("Buch", "Seitenzahl", typeof(int), true);
p.Gleich("Attributwerte lassen sich setzen und lesen", "Krabat|Otfried Preußler|255", () =>
{
    Buch b = new Buch();
    b.Titel = "Krabat";
    b.Autor = "Otfried Preußler";
    b.Seitenzahl = 255;
    return b.Titel + "|" + b.Autor + "|" + b.Seitenzahl;
});
p.Pruefe("Jedes Objekt hat eigene Attributwerte", () =>
{
    Buch a = new Buch();
    Buch b = new Buch();
    a.Seitenzahl = 100;
    b.Seitenzahl = 200;
    return a.Seitenzahl == 100 && b.Seitenzahl == 200;
}, "Zwei Buch-Objekte teilen sich ihre Werte. Attribute dürfen nicht static sein.");
`,
      hints: [
        "Eine Klasse ist ein Bauplan. Sie beschreibt, welche Attribute jedes Buch-Objekt besitzt.",
        "Sie brauchen das Schlüsselwort class und drei Attribute mit dem Zugriffsmodifizierer public. Öffentliche Attribute beginnen mit einem Großbuchstaben.",
        "Aufbau: class Buch { public string Titel; public string Autor; public int Seitenzahl; }",
      ],
    },
    {
      order: 2,
      title: "Zwei Haustiere erzeugen",
      description:
        "Die Klasse `Haustier` ist unten vorgegeben (übernehmen Sie sie in den Editor). Erzeugen Sie im Hauptprogramm zwei Objekte dieser Klasse und weisen Sie ihnen diese Werte zu:\n\n" +
        "- Name `Bello`, Art `Hund`, Alter `3`\n- Name `Minka`, Art `Katze`, Alter `5`\n\n" +
        "Geben Sie danach für jedes Tier genau eine Zeile aus – die Werte müssen aus den Attributen der Objekte kommen:\n\n" +
        "```\nBello (Hund), 3 Jahre\nMinka (Katze), 5 Jahre\n```",
      difficulty: "easy",
      topics: ["new", "Objekte", "Attributwerte", "Console.WriteLine"],
      givenCode: programFrame(
        "// Objekte erzeugen, Werte zuweisen und ausgeben\n",
        "class Haustier\n{\n    public string Name;\n    public string Art;\n    public int Alter;\n}",
      ),
      solutionCode: programFrame(
        'Haustier tier1 = new Haustier();\ntier1.Name = "Bello";\ntier1.Art = "Hund";\ntier1.Alter = 3;\n\n' +
          'Haustier tier2 = new Haustier();\ntier2.Name = "Minka";\ntier2.Art = "Katze";\ntier2.Alter = 5;\n\n' +
          'Console.WriteLine(tier1.Name + " (" + tier1.Art + "), " + tier1.Alter + " Jahre");\n' +
          'Console.WriteLine(tier2.Name + " (" + tier2.Art + "), " + tier2.Alter + " Jahre");',
        "class Haustier\n{\n    public string Name;\n    public string Art;\n    public int Alter;\n}",
      ),
      requirements: [
        "Zwei Objekte mit new Haustier() erzeugt",
        "Ausgabe der Werte aus den Attributen",
        "Genau zwei Ausgabezeilen im vorgegebenen Format",
      ],
      harness: `
string[] zeilen = __Pruefer.Zeilen(p.Hauptprogramm());
p.Gleich("Anzahl der Ausgabezeilen", 2, () => zeilen.Length);
p.Gleich("Zeile 1", "Bello (Hund), 3 Jahre", () => zeilen.ElementAtOrDefault(0));
p.Gleich("Zeile 2", "Minka (Katze), 5 Jahre", () => zeilen.ElementAtOrDefault(1));
`,
      sourceChecks: [
        {
          title: "Zwei Objekte mit new Haustier() erzeugt",
          pattern: /new\s+Haustier\s*\(/g,
          min: 2,
          message: "Erzeugen Sie zwei Objekte mit new Haustier().",
        },
        {
          title: "Ausgabe der Werte aus den Attributen",
          pattern: /\.\s*Name\b[\s\S]*\.\s*Art\b[\s\S]*\.\s*Alter\b/,
          message: "Die Ausgabe soll die Attribute Name, Art und Alter der Objekte verwenden, nicht fest eingetragene Texte.",
        },
      ],
      hints: [
        "Jedes Tier ist ein eigenes Objekt. Erst erzeugen, dann die Attribute einzeln zuweisen, dann ausgeben.",
        "new Haustier() erzeugt ein Objekt. Mit objekt.Name = \"Bello\"; weisen Sie einen Wert zu. Texte verbinden Sie mit +.",
        "Aufbau: Haustier tier1 = new Haustier(); tier1.Name = …; … Console.WriteLine(tier1.Name + \" (\" + tier1.Art + \"), \" + tier1.Alter + \" Jahre\");",
      ],
    },
    {
      order: 3,
      title: "Liste von Städten",
      description:
        "Schreiben Sie eine Klasse `Stadt` mit den öffentlichen Attributen `Name` (string) und `Einwohner` (int).\n\n" +
        "Legen Sie im Hauptprogramm eine `List<Stadt>` an und fügen Sie drei Städte hinzu: Köln mit 1084000, Bonn mit 336000 und Aachen mit 249000 Einwohnern. " +
        "Geben Sie anschließend mit einer `foreach`-Schleife jede Stadt in dieser Reihenfolge aus:\n\n" +
        "```\nKöln: 1084000 Einwohner\nBonn: 336000 Einwohner\nAachen: 249000 Einwohner\n```",
      difficulty: "medium",
      topics: ["List<T>", "foreach", "Objekte", "Attribute"],
      solutionCode: programFrame(
        "List<Stadt> staedte = new List<Stadt>();\n\n" +
          'Stadt koeln = new Stadt();\nkoeln.Name = "Köln";\nkoeln.Einwohner = 1084000;\nstaedte.Add(koeln);\n\n' +
          'Stadt bonn = new Stadt();\nbonn.Name = "Bonn";\nbonn.Einwohner = 336000;\nstaedte.Add(bonn);\n\n' +
          'Stadt aachen = new Stadt();\naachen.Name = "Aachen";\naachen.Einwohner = 249000;\nstaedte.Add(aachen);\n\n' +
          'foreach (Stadt s in staedte)\n{\n    Console.WriteLine(s.Name + ": " + s.Einwohner + " Einwohner");\n}',
        "class Stadt\n{\n    public string Name;\n    public int Einwohner;\n}",
      ).replace("using System;", "using System;\nusing System.Collections.Generic;"),
      requirements: [
        "Klasse Stadt mit öffentlichen Attributen Name (string) und Einwohner (int)",
        "Städte in einer List<Stadt> gespeichert",
        "Ausgabe mit foreach",
        "Drei Ausgabezeilen im vorgegebenen Format",
      ],
      harness: `
p.Attribut("Stadt", "Name", typeof(string), true);
p.Attribut("Stadt", "Einwohner", typeof(int), true);
string[] zeilen = __Pruefer.Zeilen(p.Hauptprogramm());
p.Gleich("Anzahl der Ausgabezeilen", 3, () => zeilen.Length);
p.Gleich("Zeile 1", "Köln: 1084000 Einwohner", () => zeilen.ElementAtOrDefault(0));
p.Gleich("Zeile 2", "Bonn: 336000 Einwohner", () => zeilen.ElementAtOrDefault(1));
p.Gleich("Zeile 3", "Aachen: 249000 Einwohner", () => zeilen.ElementAtOrDefault(2));
`,
      sourceChecks: [
        {
          title: "Städte in einer List<Stadt> gespeichert",
          pattern: /List\s*<\s*Stadt\s*>/,
          message: "Speichern Sie die Städte in einer List<Stadt>.",
        },
        {
          title: "Drei Stadt-Objekte erzeugt",
          pattern: /new\s+Stadt\s*[({]/g,
          min: 3,
          message: "Erzeugen Sie für jede Stadt ein eigenes Objekt mit new Stadt().",
        },
        {
          title: "Ausgabe mit foreach",
          pattern: /\bforeach\s*\(\s*(?:var|Stadt)\s+\w+\s+in\b/,
          message: "Geben Sie die Städte mit einer foreach-Schleife über die Liste aus.",
        },
      ],
      hints: [
        "Eine Liste kann Objekte jeder Klasse aufnehmen. Erst die Objekte erzeugen und füllen, dann mit Add in die Liste legen.",
        "List<Stadt> staedte = new List<Stadt>(); … staedte.Add(objekt); Die Schleife: foreach (Stadt s in staedte) { … }",
        "Aufbau: Klasse Stadt mit zwei public-Attributen; im Main drei Objekte erzeugen, hinzufügen, dann foreach mit Console.WriteLine(s.Name + \": \" + s.Einwohner + \" Einwohner\");",
      ],
    },
    {
      order: 4,
      title: "Programmierrichtlinien einhalten",
      description:
        "Der vorgegebene Code (unten, zum Übernehmen in den Editor) funktioniert, verstößt aber gegen die Programmierrichtlinien aus dem Unterricht. Überarbeiten Sie ihn:\n\n" +
        "- Klassennamen stehen im Singular und beginnen mit einem Großbuchstaben → `Fahrzeug`\n" +
        "- Öffentliche Attribute beginnen mit einem Großbuchstaben → `Kennzeichen`, `Baujahr`, `Kilometerstand`\n" +
        "- Datentypen bleiben gleich (string, int, double)\n\n" +
        "Passen Sie auch das Hauptprogramm an, sodass es weiterhin übersetzt wird und dieselbe Zeile ausgibt.",
      difficulty: "medium",
      topics: ["Programmierrichtlinien", "PascalCase", "Singular"],
      givenCode: programFrame(
        'fahrzeuge f = new fahrzeuge();\nf.kennzeichen = "K-AB 123";\nf.Baujahr = 2019;\nf.km = 48250.5;\nConsole.WriteLine(f.kennzeichen + ", Baujahr " + f.Baujahr);',
        "class fahrzeuge\n{\n    public string kennzeichen;\n    public int Baujahr;\n    public double km;\n}",
      ),
      solutionCode: programFrame(
        'Fahrzeug f = new Fahrzeug();\nf.Kennzeichen = "K-AB 123";\nf.Baujahr = 2019;\nf.Kilometerstand = 48250.5;\nConsole.WriteLine(f.Kennzeichen + ", Baujahr " + f.Baujahr);',
        "class Fahrzeug\n{\n    public string Kennzeichen;\n    public int Baujahr;\n    public double Kilometerstand;\n}",
      ),
      requirements: [
        "Klasse Fahrzeug (die alte Klasse fahrzeuge gibt es nicht mehr)",
        "Öffentliche Attribute Kennzeichen (string), Baujahr (int), Kilometerstand (double)",
        "Ausgabe: K-AB 123, Baujahr 2019",
      ],
      harness: `
p.KlasseVorhanden("Fahrzeug");
p.Pruefe("Alte Klasse entfernt", () => !typeof(__Pruefer).Assembly.GetTypes().Any(t => t.Name == "fahrzeuge"),
    "Es gibt noch eine Klasse fahrzeuge. Benennen Sie sie um, statt eine zweite Klasse anzulegen.");
p.Attribut("Fahrzeug", "Kennzeichen", typeof(string), true);
p.Attribut("Fahrzeug", "Baujahr", typeof(int), true);
p.Attribut("Fahrzeug", "Kilometerstand", typeof(double), true);
p.Gleich("Ausgabe des Hauptprogramms", "K-AB 123, Baujahr 2019", () => __Pruefer.Zeilen(p.Hauptprogramm()).FirstOrDefault());
`,
      hints: [
        "Ändern Sie nur Namen, nicht die Logik. Jeder Name muss an allen Stellen gleich geändert werden – sonst meldet der Editor rot unterstrichene Fehler.",
        "Betroffen sind der Klassenname (zweimal im Hauptprogramm), kennzeichen und km. Baujahr ist bereits richtig.",
        "Aufbau: class Fahrzeug { public string Kennzeichen; public int Baujahr; public double Kilometerstand; } und im Main Fahrzeug f = new Fahrzeug(); f.Kennzeichen = …",
      ],
    },
  ]),
};
