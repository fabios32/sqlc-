import { afterAll, describe, expect, test } from "vitest";
import { parseBlocks } from "@/components/csharp/rich-text";
import { closePools, runSelect } from "@/server/db";
import { csharpLessons } from "@/server/csharp/lessons";
import { lessons } from "@/server/lessons";
import { CSHARP_THEORY } from "@/lib/theory/csharp";
import { SQL_THEORY } from "@/lib/theory/sql";
import type { LessonTheories } from "@/lib/theory/types";

afterAll(closePools);

function codeBlocks(theories: LessonTheories, lang: string) {
  return Object.entries(theories).flatMap(([lessonId, blocks]) =>
    blocks.flatMap((b) =>
      [...b.md.matchAll(new RegExp("```" + lang + "\\n([\\s\\S]*?)```", "g"))].map((m) => [lessonId, m[1].trim()] as const),
    ),
  );
}

describe.each([
  ["SQL", SQL_THEORY, lessons.map((l) => l.id)],
  ["C#", CSHARP_THEORY, csharpLessons.map((l) => l.id)],
] as const)("Erklärseiten %s", (_name, theories, ids) => {
  test("jede Lektion hat eine Erklärung, die mit „Einfach erklärt“ beginnt", () => {
    expect(Object.keys(theories).sort()).toEqual([...ids].sort());
    for (const id of ids) {
      const blocks = theories[id];
      expect(blocks[0].kind, id).toBe("idea");
      expect(blocks.some((b) => b.kind === "rule"), id).toBe(true);
      expect(blocks.some((b) => b.kind === "pitfall"), id).toBe(true);
    }
  });

  test("Texte lassen sich darstellen (Codeblöcke geschlossen)", () => {
    for (const blocks of Object.values(theories))
      for (const b of blocks) {
        expect((b.md.match(/```/g) ?? []).length % 2, b.md.slice(0, 40)).toBe(0);
        expect(parseBlocks(b.md).length).toBeGreaterThan(0);
      }
  });
});

describe("SQL-Beispiele aus den Erklärungen", () => {
  test.each(codeBlocks(SQL_THEORY, "sql"))("%s: %s", async (_id, sql) => {
    const r = await runSelect(sql.replace(/;\s*$/, ""), "main");
    expect(r.columns.length).toBeGreaterThan(0);
    expect(r.rows.length, "Beispiel liefert keine Zeilen").toBeGreaterThan(0);
  });

  test("kein Beispiel ist wörtlich eine Musterlösung", () => {
    const norm = (s: string) => s.replace(/\s+/g, " ").replace(/;\s*$/, "").trim().toLowerCase();
    const solutions = new Set(lessons.flatMap((l) => l.tasks.map((t) => norm(t.solutionSql))));
    for (const [id, sql] of codeBlocks(SQL_THEORY, "sql")) expect(solutions.has(norm(sql)), `${id}: ${sql}`).toBe(false);
  });
});
