import { describe, expect, test } from "vitest";
import { fileNameError, MAIN_FILE, mergeFiles, newFileTemplate, parseFiles, remapRange, serializeFiles } from "@/lib/csharp-files";

describe("C#-Dateien", () => {
  test("Text ohne Kopfzeile ist Program.cs", () => {
    expect(parseFiles("class A {}")).toEqual([{ name: MAIN_FILE, code: "class A {}" }]);
    expect(serializeFiles([{ name: MAIN_FILE, code: "x" }])).toBe("x");
  });

  test("Bündel hin und zurück", () => {
    const files = [
      { name: "Program.cs", code: "using System;\n\nclass Program {}\n" },
      { name: "Konto.cs", code: "class Konto\n{\n}" },
      { name: "Leer.cs", code: "" },
    ];
    expect(parseFiles(serializeFiles(files))).toEqual(files);
  });

  test("Dateinamen", () => {
    expect(fileNameError("Konto.cs", ["Program.cs"])).toBeNull();
    expect(fileNameError("Konto", [])).toMatch(/\.cs/);
    expect(fileNameError("mein konto.cs", [])).toMatch(/Buchstaben/);
    expect(fileNameError("program.cs", ["Program.cs"])).toMatch(/gibt es schon/);
    expect(newFileTemplate("Konto.cs")).toContain("public class Konto");
  });

  test("Zusammenfügen: using nach oben, Zeilen zurückrechnen", () => {
    const merged = mergeFiles([
      { name: "Program.cs", code: "using System;\n\npublic class Program\n{\n}" },
      { name: "Konto.cs", code: "// Bank\nusing System;\nusing System.Collections.Generic;\n\npublic class Konto\n{\n    int x = ;\n}" },
    ]);
    const lines = merged.code.split("\n");
    // using-Zeilen stehen vorne, doppelte nur einmal
    expect(lines.slice(0, 2)).toEqual(["using System;", "using System.Collections.Generic;"]);
    expect(lines.filter((l) => l.startsWith("using")).length).toBe(2);
    const fehler = lines.findIndex((l) => l.includes("int x = ;")) + 1;
    expect(merged.locate(fehler)).toEqual({ file: "Konto.cs", line: 7 });
    expect(merged.locate(2)).toEqual({ file: "Konto.cs", line: 3 });
    expect(merged.locate(9999)).toBeNull();
    const d = remapRange({ startLine: fehler, endLine: fehler, endColumn: 15 }, merged);
    expect(d).toMatchObject({ file: "Konto.cs", startLine: 7, endLine: 7, endColumn: 15 });
  });

  test("using in Methoden bleibt stehen", () => {
    const merged = mergeFiles([{ name: "Program.cs", code: "class A\n{\n    void M()\n    {\n        using var s = new X();\n    }\n}" }]);
    expect(merged.code).toContain("using var s");
    expect(merged.code.split("\n")[0]).toBe("class A");
  });
});
