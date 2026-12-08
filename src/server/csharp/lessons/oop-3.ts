import { type CSharpLessonDefinition, defineCSharpTasks, programFrame } from "../types";

/**
 * OOP 3 – Datenkapselung / Eigenschaften
 * Inhalte laut Unterricht: private Attribute, public Eigenschaften mit get/set, value,
 * Prüfungen im set-Block, schreibgeschützte und berechnete Eigenschaften, Ausnahmen (throw).
 */
export const oop3: CSharpLessonDefinition = {
  id: "oop-3",
  order: 3,
  label: "OOP 3",
  title: "Datenkapselung / Eigenschaften",
  subtitle: "private, get/set, value, berechnete Eigenschaften",
  tasks: defineCSharpTasks("oop-3", [
    {
      order: 1,
      title: "Thermostat",
      description:
        "Ein Thermostat darf nur Temperaturen zwischen 5 und 30 Grad (jeweils einschließlich) annehmen. Schreiben Sie eine Klasse `Thermostat` mit\n\n" +
        "- dem privaten Attribut `temperatur` (double) mit dem Startwert 20: `private double temperatur = 20;`\n" +
        "- der öffentlichen Eigenschaft `Temperatur` (double) mit get und set.\n\n" +
        "Der set-Block übernimmt nur gültige Werte. Ein ungültiger Wert wird ignoriert – die bisherige Temperatur bleibt erhalten.",
      difficulty: "easy",
      topics: ["private", "Eigenschaft", "get/set", "value"],
      solutionCode: programFrame(
        "Thermostat t = new Thermostat();\nt.Temperatur = 22.5;\nConsole.WriteLine(t.Temperatur);",
        "class Thermostat\n{\n    private double temperatur = 20;\n\n    public double Temperatur\n    {\n        get { return temperatur; }\n        set\n        {\n            if (value >= 5 && value <= 30)\n            {\n                temperatur = value;\n            }\n        }\n    }\n}",
      ),
      requirements: [
        "Alle Attribute sind private",
        "Eigenschaft Temperatur (double, lesen und schreiben)",
        "Startwert 20",
        "Gültige Werte 5 bis 30 werden übernommen (Grenzen eingeschlossen)",
        "Ungültige Werte werden ignoriert",
      ],
      harness: `
p.AttributePrivat("Thermostat");
p.Eigenschaft("Thermostat", "Temperatur", typeof(double), true);
p.Gleich("Startwert", 20.0, () => new Thermostat().Temperatur);
p.Gleich("Gültiger Wert wird übernommen", 22.5, () => { var t = new Thermostat(); t.Temperatur = 22.5; return t.Temperatur; });
p.Gleich("Untere Grenze 5 ist erlaubt", 5.0, () => { var t = new Thermostat(); t.Temperatur = 5; return t.Temperatur; });
p.Gleich("Obere Grenze 30 ist erlaubt", 30.0, () => { var t = new Thermostat(); t.Temperatur = 30; return t.Temperatur; });
p.Gleich("Zu hoher Wert wird ignoriert", 18.0, () => { var t = new Thermostat(); t.Temperatur = 18; t.Temperatur = 30.5; return t.Temperatur; });
p.Gleich("Zu niedriger Wert wird ignoriert", 18.0, () => { var t = new Thermostat(); t.Temperatur = 18; t.Temperatur = 4.9; return t.Temperatur; });
p.Gleich("Negativer Wert wird ignoriert", 20.0, () => { var t = new Thermostat(); t.Temperatur = -3; return t.Temperatur; });
`,
      hints: [
        "Das Attribut ist von außen nicht erreichbar. Jede Änderung läuft über den set-Block der Eigenschaft – dort können Sie prüfen.",
        "Im set-Block steht der zugewiesene Wert in value. Eine if-Abfrage mit && verbindet beide Grenzen.",
        "Aufbau: private double temperatur = 20; public double Temperatur { get { return temperatur; } set { if (value >= 5 && value <= 30) { temperatur = value; } } }",
      ],
    },
    {
      order: 2,
      title: "Kreis mit berechneten Eigenschaften",
      description:
        "Schreiben Sie eine Klasse `Kreis` mit dem privaten Attribut `radius` (double) und der Eigenschaft `Radius` (double, get und set). " +
        "Der set-Block übernimmt nur Werte größer als 0, sonst bleibt der alte Radius erhalten (Startwert 1).\n\n" +
        "Ergänzen Sie zwei schreibgeschützte, **berechnete** Eigenschaften (nur get):\n\n" +
        "- `Umfang` = 2 · π · r\n- `Flaeche` = π · r²\n\n" +
        "Verwenden Sie `Math.PI`. Für Umfang und Fläche gibt es kein eigenes Attribut – sie werden bei jedem Abruf aus dem Radius berechnet.",
      difficulty: "medium",
      topics: ["berechnete Eigenschaft", "schreibgeschützt", "Math.PI"],
      solutionCode: programFrame(
        'Kreis k = new Kreis();\nk.Radius = 2;\nConsole.WriteLine("Umfang: " + k.Umfang);\nConsole.WriteLine("Fläche: " + k.Flaeche);',
        "class Kreis\n{\n    private double radius = 1;\n\n    public double Radius\n    {\n        get { return radius; }\n        set\n        {\n            if (value > 0)\n            {\n                radius = value;\n            }\n        }\n    }\n\n" +
          "    public double Umfang\n    {\n        get { return 2 * Math.PI * radius; }\n    }\n\n" +
          "    public double Flaeche\n    {\n        get { return Math.PI * radius * radius; }\n    }\n}",
      ),
      requirements: [
        "Alle Attribute sind private",
        "Eigenschaft Radius (double, lesen und schreiben), nur Werte > 0, Startwert 1",
        "Schreibgeschützte Eigenschaften Umfang und Flaeche (double)",
        "Kein eigenes Attribut für Umfang und Fläche",
        "Werte stimmen auch nach einer Änderung des Radius",
      ],
      harness: `
p.AttributePrivat("Kreis");
p.Eigenschaft("Kreis", "Radius", typeof(double), true);
p.Eigenschaft("Kreis", "Umfang", typeof(double), false);
p.Eigenschaft("Kreis", "Flaeche", typeof(double), false);
p.KeinAttribut("Kreis", "umfang", "Der Umfang wird aus dem Radius berechnet und nicht gespeichert.");
p.KeinAttribut("Kreis", "flaeche", "Die Fläche wird aus dem Radius berechnet und nicht gespeichert.");
p.Gleich("Startwert des Radius", 1.0, () => new Kreis().Radius);
p.Gleich("Umfang bei r = 2", 4 * Math.PI, () => { var k = new Kreis(); k.Radius = 2; return k.Umfang; });
p.Gleich("Fläche bei r = 2", 4 * Math.PI, () => { var k = new Kreis(); k.Radius = 2; return k.Flaeche; });
p.Gleich("Fläche nach Änderung auf r = 3", 9 * Math.PI, () => { var k = new Kreis(); k.Radius = 2; double _ = k.Flaeche; k.Radius = 3; return k.Flaeche; });
p.Gleich("Radius 0 wird ignoriert", 2.5, () => { var k = new Kreis(); k.Radius = 2.5; k.Radius = 0; return k.Radius; });
p.Gleich("Negativer Radius wird ignoriert", 2.5, () => { var k = new Kreis(); k.Radius = 2.5; k.Radius = -1; return k.Radius; });
`,
      hints: [
        "Eine berechnete Eigenschaft hat nur einen get-Block und kein eigenes Attribut. Ein set-Block ergäbe keinen Sinn: Aus einer Fläche lässt sich der Radius nicht „zuweisen“.",
        "Math.PI liefert π. Im get-Block rechnen Sie mit dem Attribut radius und geben das Ergebnis mit return zurück.",
        "Aufbau: public double Umfang { get { return 2 * Math.PI * radius; } } und entsprechend Flaeche mit Math.PI * radius * radius.",
      ],
    },
    {
      order: 3,
      title: "Benutzerkonto mit Eingabeprüfung",
      description:
        "Schreiben Sie eine Klasse `Benutzer` mit den privaten Attributen `benutzername` (Startwert `\"gast\"`) und `email` (Startwert `\"\"`) sowie den Eigenschaften `Benutzername` und `Email` (beide string, get und set).\n\n" +
        "- `Benutzername` übernimmt nur Werte, die nicht `null` sind und – ohne Leerzeichen am Anfang und Ende – mindestens 3 Zeichen haben. Gespeichert wird der Wert ohne diese Leerzeichen (`Trim()`).\n" +
        "- `Email` übernimmt nur Werte, die genau ein `@` enthalten, das weder am Anfang noch am Ende steht.\n\n" +
        "Ungültige Werte werden ignoriert, der bisherige Wert bleibt erhalten.",
      difficulty: "medium",
      topics: ["Eigenschaft", "Prüfung im set", "string-Methoden"],
      solutionCode: programFrame(
        'Benutzer b = new Benutzer();\nb.Benutzername = "  anna_k ";\nb.Email = "anna@schule.de";\nConsole.WriteLine(b.Benutzername + " / " + b.Email);',
        'class Benutzer\n{\n    private string benutzername = "gast";\n    private string email = "";\n\n' +
          "    public string Benutzername\n    {\n        get { return benutzername; }\n        set\n        {\n            if (value != null && value.Trim().Length >= 3)\n            {\n                benutzername = value.Trim();\n            }\n        }\n    }\n\n" +
          "    public string Email\n    {\n        get { return email; }\n        set\n        {\n            if (value != null && value.Count(c => c == '@') == 1 && !value.StartsWith(\"@\") && !value.EndsWith(\"@\"))\n            {\n                email = value;\n            }\n        }\n    }\n}",
      ),
      requirements: [
        "Alle Attribute sind private",
        "Eigenschaften Benutzername und Email (string, lesen und schreiben)",
        "Startwerte \"gast\" und \"\"",
        "Benutzername: mindestens 3 Zeichen, Leerzeichen am Rand werden entfernt, null wird ignoriert",
        "Email: genau ein @, nicht am Anfang oder Ende",
      ],
      harness: `
p.AttributePrivat("Benutzer");
p.Eigenschaft("Benutzer", "Benutzername", typeof(string), true);
p.Eigenschaft("Benutzer", "Email", typeof(string), true);
p.Gleich("Startwert Benutzername", "gast", () => new Benutzer().Benutzername);
p.Gleich("Startwert Email", "", () => new Benutzer().Email);
p.Gleich("Gültiger Name wird übernommen", "tom", () => { var b = new Benutzer(); b.Benutzername = "tom"; return b.Benutzername; });
p.Gleich("Leerzeichen am Rand werden entfernt", "anna_k", () => { var b = new Benutzer(); b.Benutzername = "  anna_k "; return b.Benutzername; });
p.Gleich("Zu kurzer Name wird ignoriert", "tom", () => { var b = new Benutzer(); b.Benutzername = "tom"; b.Benutzername = "jo"; return b.Benutzername; });
p.Gleich("Nur Leerzeichen werden ignoriert", "tom", () => { var b = new Benutzer(); b.Benutzername = "tom"; b.Benutzername = "     "; return b.Benutzername; });
p.Gleich("\\" a \\" (1 Zeichen) wird ignoriert", "gast", () => { var b = new Benutzer(); b.Benutzername = " a "; return b.Benutzername; });
p.Gleich("null wird ignoriert", "tom", () => { var b = new Benutzer(); b.Benutzername = "tom"; b.Benutzername = null; return b.Benutzername; });
p.Gleich("Gültige Email wird übernommen", "anna@schule.de", () => { var b = new Benutzer(); b.Email = "anna@schule.de"; return b.Email; });
p.Gleich("Email ohne @ wird ignoriert", "a@b.de", () => { var b = new Benutzer(); b.Email = "a@b.de"; b.Email = "anna.schule.de"; return b.Email; });
p.Gleich("Email mit zwei @ wird ignoriert", "a@b.de", () => { var b = new Benutzer(); b.Email = "a@b.de"; b.Email = "a@@b.de"; return b.Email; });
p.Gleich("@ am Anfang wird ignoriert", "", () => { var b = new Benutzer(); b.Email = "@schule.de"; return b.Email; });
p.Gleich("@ am Ende wird ignoriert", "", () => { var b = new Benutzer(); b.Email = "anna@"; return b.Email; });
p.Gleich("null als Email wird ignoriert", "a@b.de", () => { var b = new Benutzer(); b.Email = "a@b.de"; b.Email = null; return b.Email; });
`,
      hints: [
        "Prüfen Sie zuerst auf null, bevor Sie Methoden wie Trim() oder Length auf value anwenden – sonst gibt es eine NullReferenceException.",
        "Nützlich sind value.Trim(), .Length, .StartsWith(\"@\"), .EndsWith(\"@\") und zum Zählen value.Count(c => c == '@') oder eine Schleife.",
        "Aufbau: set { if (value != null && value.Trim().Length >= 3) { benutzername = value.Trim(); } } – entsprechend für Email mit den drei Bedingungen.",
      ],
    },
    {
      order: 4,
      title: "Uhrzeit mit Ausnahmen",
      description:
        "Schreiben Sie eine Klasse `Uhrzeit` mit den privaten Attributen `stunde` und `minute` (int, Startwert jeweils 0) und den Eigenschaften `Stunde` und `Minute` (int, get und set).\n\n" +
        "- `Stunde` erlaubt 0 bis 23, `Minute` erlaubt 0 bis 59.\n" +
        "- Bei einem ungültigen Wert wird eine `ArgumentOutOfRangeException` ausgelöst (`throw`); der bisherige Wert bleibt erhalten.\n" +
        "- Die schreibgeschützte, berechnete Eigenschaft `Anzeige` (string) liefert die Uhrzeit zweistellig im Format `08:05`.\n\n" +
        "Tipp: `zahl.ToString(\"00\")` liefert eine Zahl mindestens zweistellig.",
      difficulty: "hard",
      topics: ["throw", "ArgumentOutOfRangeException", "berechnete Eigenschaft"],
      solutionCode: programFrame(
        'Uhrzeit u = new Uhrzeit();\nu.Stunde = 8;\nu.Minute = 5;\nConsole.WriteLine(u.Anzeige);\n\ntry\n{\n    u.Stunde = 25;\n}\ncatch (ArgumentOutOfRangeException ex)\n{\n    Console.WriteLine("Fehler: " + ex.Message);\n}',
        "class Uhrzeit\n{\n    private int stunde;\n    private int minute;\n\n" +
          '    public int Stunde\n    {\n        get { return stunde; }\n        set\n        {\n            if (value < 0 || value > 23)\n            {\n                throw new ArgumentOutOfRangeException(nameof(Stunde), "Die Stunde muss zwischen 0 und 23 liegen.");\n            }\n            stunde = value;\n        }\n    }\n\n' +
          '    public int Minute\n    {\n        get { return minute; }\n        set\n        {\n            if (value < 0 || value > 59)\n            {\n                throw new ArgumentOutOfRangeException(nameof(Minute), "Die Minute muss zwischen 0 und 59 liegen.");\n            }\n            minute = value;\n        }\n    }\n\n' +
          '    public string Anzeige\n    {\n        get { return stunde.ToString("00") + ":" + minute.ToString("00"); }\n    }\n}',
      ),
      requirements: [
        "Alle Attribute sind private",
        "Eigenschaften Stunde und Minute (int, lesen und schreiben), Startwert 0",
        "Ungültige Werte lösen ArgumentOutOfRangeException aus",
        "Nach einer Ausnahme bleibt der alte Wert erhalten",
        "Schreibgeschützte Eigenschaft Anzeige im Format hh:mm",
      ],
      harness: `
p.AttributePrivat("Uhrzeit");
p.Eigenschaft("Uhrzeit", "Stunde", typeof(int), true);
p.Eigenschaft("Uhrzeit", "Minute", typeof(int), true);
p.Eigenschaft("Uhrzeit", "Anzeige", typeof(string), false);
p.Gleich("Startwert", "00:00", () => new Uhrzeit().Anzeige);
p.Gleich("Anzeige zweistellig", "08:05", () => { var u = new Uhrzeit(); u.Stunde = 8; u.Minute = 5; return u.Anzeige; });
p.Gleich("Anzeige zweistellige Werte", "23:59", () => { var u = new Uhrzeit(); u.Stunde = 23; u.Minute = 59; return u.Anzeige; });
p.Wirft<ArgumentOutOfRangeException>("Stunde 24 löst eine Ausnahme aus", () => new Uhrzeit().Stunde = 24);
p.Wirft<ArgumentOutOfRangeException>("Stunde -1 löst eine Ausnahme aus", () => new Uhrzeit().Stunde = -1);
p.Wirft<ArgumentOutOfRangeException>("Minute 60 löst eine Ausnahme aus", () => new Uhrzeit().Minute = 60);
p.Wirft<ArgumentOutOfRangeException>("Minute -5 löst eine Ausnahme aus", () => new Uhrzeit().Minute = -5);
p.WirftNicht("Grenzwerte 0 und 23/59 sind erlaubt", () => { var u = new Uhrzeit(); u.Stunde = 0; u.Stunde = 23; u.Minute = 0; u.Minute = 59; });
p.Gleich("Alter Wert bleibt nach Ausnahme erhalten", "10:30", () =>
{
    var u = new Uhrzeit(); u.Stunde = 10; u.Minute = 30;
    try { u.Stunde = 99; } catch (ArgumentOutOfRangeException) { }
    try { u.Minute = 99; } catch (ArgumentOutOfRangeException) { }
    return u.Anzeige;
});
`,
      hints: [
        "Statt einen ungültigen Wert stillschweigend zu ignorieren, meldet die Klasse den Fehler mit einer Ausnahme. Das aufrufende Programm kann ihn mit try-catch abfangen.",
        "throw new ArgumentOutOfRangeException(…) bricht den set-Block sofort ab – die Zuweisung danach wird nicht mehr ausgeführt. Achten Sie auf die genaue Schreibweise des Ausnahmetyps.",
        "Aufbau: set { if (value < 0 || value > 23) { throw new ArgumentOutOfRangeException(…); } stunde = value; } und get { return stunde.ToString(\"00\") + \":\" + minute.ToString(\"00\"); }",
      ],
    },
    {
      order: 5,
      title: "Fehler finden: Lautsprecher",
      description:
        "Die Klasse `Lautsprecher` soll eine Lautstärke von 0 bis 100 verwalten, enthält aber mehrere Fehler. Übernehmen Sie den vorgegebenen Code in den Editor: Einige Fehler werden dort rot oder gelb markiert – fahren Sie mit der Maus darüber.\n\n" +
        "Überarbeiten Sie die Klasse so, dass\n\n" +
        "- das Attribut `lautstaerke` privat ist,\n" +
        "- die Eigenschaft `Lautstaerke` (int) den Wert des Attributs liefert,\n" +
        "- nur Werte von 0 bis 100 übernommen und andere ignoriert werden.",
      difficulty: "medium",
      topics: ["Fehlersuche", "Rekursion", "value", "private"],
      givenCode: programFrame(
        "Lautsprecher box = new Lautsprecher();\nbox.Lautstaerke = 70;\nConsole.WriteLine(box.Lautstaerke);",
        "class Lautsprecher\n{\n    public int lautstaerke;\n\n    public int Lautstaerke\n    {\n        get { return Lautstaerke; }\n        set\n        {\n            if (value >= 0 && value <= 100)\n            {\n                lautstaerke = lautstaerke;\n            }\n        }\n    }\n}",
      ),
      solutionCode: programFrame(
        "Lautsprecher box = new Lautsprecher();\nbox.Lautstaerke = 70;\nConsole.WriteLine(box.Lautstaerke);",
        "class Lautsprecher\n{\n    private int lautstaerke;\n\n    public int Lautstaerke\n    {\n        get { return lautstaerke; }\n        set\n        {\n            if (value >= 0 && value <= 100)\n            {\n                lautstaerke = value;\n            }\n        }\n    }\n}",
      ),
      requirements: [
        "Alle Attribute sind private",
        "Eigenschaft Lautstaerke (int, lesen und schreiben)",
        "Werte 0 bis 100 werden übernommen",
        "Andere Werte werden ignoriert",
      ],
      harness: `
p.AttributePrivat("Lautsprecher");
p.Eigenschaft("Lautsprecher", "Lautstaerke", typeof(int), true);
p.Gleich("Wert 70 wird übernommen", 70, () => { var l = new Lautsprecher(); l.Lautstaerke = 70; return l.Lautstaerke; });
p.Gleich("Grenzwert 100 wird übernommen", 100, () => { var l = new Lautsprecher(); l.Lautstaerke = 100; return l.Lautstaerke; });
p.Gleich("Grenzwert 0 wird übernommen", 0, () => { var l = new Lautsprecher(); l.Lautstaerke = 40; l.Lautstaerke = 0; return l.Lautstaerke; });
p.Gleich("101 wird ignoriert", 70, () => { var l = new Lautsprecher(); l.Lautstaerke = 70; l.Lautstaerke = 101; return l.Lautstaerke; });
p.Gleich("-5 wird ignoriert", 70, () => { var l = new Lautsprecher(); l.Lautstaerke = 70; l.Lautstaerke = -5; return l.Lautstaerke; });
`,
      hints: [
        "Es gibt drei Fehler: einen beim Zugriffsmodifizierer, einen im get-Block und einen im set-Block.",
        "Im get-Block ruft sich die Eigenschaft selbst auf (Endlosrekursion). Im set-Block wird das Attribut sich selbst zugewiesen – der neue Wert steht aber in value.",
        "Aufbau: private int lautstaerke; get { return lautstaerke; } set { if (value >= 0 && value <= 100) { lautstaerke = value; } }",
      ],
    },
  ]),
};
