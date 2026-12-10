import { afterAll, describe, expect, test } from "vitest";
import { checkCSharp, diagnoseCSharp, runCSharp, stripCommentsAndStrings } from "@/server/csharp/checker";
import { allCSharpTasks, csharpLessons, getCSharpTask, getPublicCSharpLessons } from "@/server/csharp/lessons";
import { stopRunner } from "@/server/csharp/runner";
import { CSHARP_TEMPLATE } from "@/lib/csharp-types";

afterAll(stopRunner);

async function check(taskId: string, code: string) {
  const task = getCSharpTask(taskId);
  if (!task) throw new Error(`Aufgabe ${taskId} fehlt`);
  return checkCSharp(task, code);
}

/** Ersetzt genau eine Stelle der Musterlösung (schlägt fehl, wenn die Stelle fehlt). */
function variant(taskId: string, from: string | RegExp, to: string): string {
  const code = getCSharpTask(taskId)!.solutionCode;
  const next = code.replace(from, to);
  if (next === code) throw new Error(`Variante für ${taskId} greift nicht: ${from}`);
  return next;
}

describe("Aufbau der C#-Lektionen", () => {
  test("Lektionen OOP 1, 3, 4, 5, 6 mit fortlaufenden Aufgaben", () => {
    expect(csharpLessons.map((l) => l.label)).toEqual(["OOP 1", "OOP 3", "OOP 4", "OOP 5", "OOP 6"]);
    for (const l of csharpLessons) {
      expect(l.tasks.length).toBeGreaterThanOrEqual(4);
      expect(l.tasks.map((t) => t.order)).toEqual(l.tasks.map((_, i) => i + 1));
    }
    const ids = allCSharpTasks().map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("jede Aufgabe hat 3 Hinweise, Anforderungen und eine Prüfung", () => {
    for (const t of allCSharpTasks()) {
      expect(t.hints, t.id).toHaveLength(3);
      expect(t.requirements.length, t.id).toBeGreaterThan(0);
      expect(t.harness.trim().length, t.id).toBeGreaterThan(0);
    }
  });

  test("öffentliche Daten enthalten weder Lösung, Prüfung noch Hinweistexte", () => {
    const json = JSON.stringify(getPublicCSharpLessons());
    expect(json).not.toMatch(/solutionCode|harness|sourceChecks|"hints"/);
    for (const t of allCSharpTasks()) {
      expect(json).not.toContain(t.solutionCode);
      expect(json).not.toContain(t.harness.trim());
      for (const h of t.hints) expect(json).not.toContain(h);
    }
  });
});

describe("Musterlösungen und Ausgangslage", () => {
  for (const t of allCSharpTasks()) {
    test(`${t.id}: Musterlösung wird akzeptiert`, async () => {
      const r = await check(t.id, t.solutionCode);
      expect(r.status, `${r.title}\n${r.message}\n${JSON.stringify(r.items.filter((i) => !i.ok))}`).toBe("correct");
      expect(r.diagnostics.filter((d) => d.severity === "error")).toEqual([]);
    });

    test(`${t.id}: leerer Editor, Grundgerüst${t.givenCode ? " und vorgegebener Code sind" : " ist"} noch nicht richtig`, async () => {
      expect((await check(t.id, "")).status).not.toBe("correct");
      expect((await check(t.id, CSHARP_TEMPLATE)).status).not.toBe("correct");
      if (t.givenCode) expect((await check(t.id, t.givenCode)).status).not.toBe("correct");
    });
  }
});

describe("typische Fehler werden erkannt", () => {
  const cases: [string, string | RegExp, string][] = [
    ["oop-3-task-3", "value.Trim().Length >= 3", "value.Length >= 3"],
    ["oop-3-task-3", "benutzername = value.Trim();", "benutzername = value;"],
    ["oop-3-task-4", "value > 23", "value > 24"],
    ["oop-3-task-4", 'stunde.ToString("00")', "stunde"],
    ["oop-4-task-1", "this.plaetze = plaetze;", "plaetze = plaetze;"],
    ["oop-4-task-3", "this.name = name;", "name = name;"],
    ["oop-4-task-4", 'throw new ArgumentException("Unbekannte Kategorie: " + kategorie);', "return;"],
    ["oop-5-task-1", "betrag <= 0 || betrag > kontostand", "betrag <= 0"],
    ["oop-5-task-2", "strecke <= 0 || benoetigt > akkustand", "benoetigt > akkustand"],
    ["oop-5-task-3", "Math.Min(prozent, frei)", "prozent"],
    ["oop-6-task-1", 'name = "Namenlos";', "name = value;"],
    ["oop-6-task-2", "maxLebenspunkte = 50;", "maxLebenspunkte = 30;"],
    ["oop-6-task-2", /Name = name;/, "this.name = name;"],
    ["oop-6-task-3", "if (punkte < 0 || IstBesiegt())", "if (punkte < 0)"],
    ["oop-6-task-3", /if \(lebenspunkte < 0\)\s*\{\s*lebenspunkte = 0;\s*\}/, ""],
    ["oop-6-task-4", /maxLebenspunkte = maxLebenspunkte \+ 10;\s*lebenspunkte = maxLebenspunkte;/, "maxLebenspunkte = maxLebenspunkte + 10;"],
  ];
  for (const [id, from, to] of cases) {
    test(`${id}: ${String(from)} → ${to}`, async () => {
      const r = await check(id, variant(id, from, to));
      expect(r.status).not.toBe("correct");
    });
  }

  test("Werte nur ausgegeben statt in Objekten gespeichert (OOP 1)", async () => {
    const r = await check(
      "oop-1-task-2",
      `using System;
public class Program
{
    public static void Main()
    {
        Console.WriteLine("Bello (Hund), 3 Jahre");
        Console.WriteLine("Minka (Katze), 5 Jahre");
    }
}`,
    );
    expect(r.status).not.toBe("correct");
  });
});

describe("Ausführen", () => {
  test("Programm mit Ausgabe (deutsche Zahlenformatierung)", async () => {
    const r = await runCSharp(`using System;
public class Program { public static void Main() { Console.WriteLine(1.5); Console.WriteLine("Hallo"); } }`);
    expect(r.status).toBe("ok");
    if (r.status === "ok") expect(r.output).toBe("1,5\nHallo\n".replace(/\n/g, r.output.includes("\r\n") ? "\r\n" : "\n"));
  });

  test("Laufzeitfehler mit Zeilennummer", async () => {
    const r = await runCSharp(`using System;
public class Program
{
    public static void Main()
    {
        throw new ArgumentException("kaputt");
    }
}`);
    expect(r.status).toBe("runtime_error");
    if (r.status === "runtime_error") {
      expect(r.error?.type).toBe("ArgumentException");
      expect(r.error?.line).toBe(6);
    }
  });

  test("Endlosschleife wird abgebrochen", async () => {
    const r = await runCSharp(`public class Program { public static void Main() { while (true) { } } }`);
    expect(r.status).toBe("timeout");
  }, 30_000);

  test("Klasse ohne Main lässt sich nicht starten", async () => {
    const r = await runCSharp(`public class Auto { public int Ps; }`);
    expect(r.status).toBe("no_main");
  });
});

describe("Sicherheit", () => {
  const blocked = [
    `System.IO.File.Delete("x");`,
    `System.Diagnostics.Process.Start("cmd");`,
    `System.Environment.Exit(0);`,
    `var t = typeof(string);`,
    `System.Net.Http.HttpClient c = null;`,
    `Console.SetOut(null);`,
  ];
  for (const stmt of blocked) {
    test(`gesperrt: ${stmt}`, async () => {
      const r = await runCSharp(`using System;
public class Program { public static void Main() { ${stmt} } }`);
      expect(r.status).toBe("blocked");
      expect(r.diagnostics.some((d) => d.severity === "error" && d.code.startsWith("UEBUNG"))).toBe(true);
    });
  }
});

describe("Diagnosen (Unterstreichungen)", () => {
  test("Compilerfehler mit Position und deutscher Meldung", async () => {
    const d = await diagnoseCSharp(`public class Program
{
    public static void Main()
    {
        int x = "Text";
    }
}`);
    const err = d.find((x) => x.code === "CS0029");
    expect(err).toBeDefined();
    expect(err!.startLine).toBe(5);
    expect(err!.message).toMatch(/konvertiert|Konvertierung/i);
  });

  test("Eigenschaft, die sich selbst aufruft", async () => {
    const d = await diagnoseCSharp(`public class Konto
{
    private double stand;
    public double Stand
    {
        get { return Stand; }
        set { stand = value; }
    }
}`);
    expect(d.some((x) => x.code === "UEBUNG10" && x.severity === "error" && x.startLine === 6)).toBe(true);
  });

  test("Setter ohne value und Parameter-Selbstzuweisung als Warnung", async () => {
    const d = await diagnoseCSharp(`public class Hund
{
    private string name;
    private int alter;
    public Hund(string name) { name = name; }
    public int Alter { get { return alter; } set { alter = 3; } }
}`);
    expect(d.some((x) => x.code === "UEBUNG12" && x.severity === "warning")).toBe(true);
    expect(d.some((x) => x.code === "UEBUNG11" && x.severity === "warning")).toBe(true);
  });
});

describe("Quelltextregeln", () => {
  test("Kommentare und Zeichenketten werden ignoriert", () => {
    const s = stripCommentsAndStrings(`// new Haustier
var a = "new Haustier"; /* new Haustier */ var b = @"x""y"; var c = '"';
var d = new Haustier();`);
    expect(s.match(/new Haustier/g)).toHaveLength(1);
  });
});


