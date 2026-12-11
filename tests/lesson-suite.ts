import katex from "katex";
import { describe, expect, test } from "vitest";
import { checkPart, checkTask, solutionInput } from "@/lib/math/check";
import { evaluate, parse } from "@/lib/math/expr";
import type { MathLesson, MathPart, PlotSpec } from "@/lib/math/types";

/** Alle Formeln eines Textes mit KaTeX im strengen Modus rendern – fängt Tippfehler im LaTeX ab. */
export function renderAll(md: string) {
  for (const m of md.matchAll(/\$\$([\s\S]+?)\$\$/g)) katex.renderToString(m[1], { displayMode: true, throwOnError: true });
  for (const m of md.replace(/\$\$[\s\S]+?\$\$/g, "").matchAll(/\$([^$]+)\$/g)) katex.renderToString(m[1], { throwOnError: true });
}

function plotParses(p: PlotSpec) {
  for (const f of p.fns) expect(() => parse(f.expr), f.expr).not.toThrow();
}

export function describeLessons(name: string, lessons: MathLesson[]) {
  const allMathTasks = lessons.flatMap((l) => l.tasks);
  const mathLessons = lessons;
  describe(name, () => {
  test("eindeutige IDs und Reihenfolge", () => {
    const ids = allMathTasks.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    mathLessons.forEach((l, i) => expect(l.order).toBe(i + 1));
  });

  for (const lesson of mathLessons) {
    test(`${lesson.id}: Erklärung rendert`, () => {
      for (const b of lesson.theory) {
        if (b.kind === "plot") plotParses(b.plot);
        else if (b.kind === "figure") expect(b.figure.name).toBeTruthy();
        else renderAll(b.md);
        if (b.kind === "explore") {
          for (const f of b.fns) {
            const node = parse(f.expr, { params: true });
            const vars = Object.fromEntries(Object.entries(b.params).map(([k, v]) => [k, v.value]));
            // Jeder Buchstabe im Term braucht einen Regler (sonst wäre der Graph leer)
            expect(Number.isFinite(evaluate(node, { ...vars, x: 1.5, t: 1.5 })), f.expr).toBe(true);
          }
        }
      }
    });
  }

  for (const task of allMathTasks) {
    describe(task.id, () => {
      test("Texte und Formeln rendern, Graph lässt sich zeichnen", () => {
        renderAll(task.intro);
        if (task.plot) plotParses(task.plot);
        for (const p of task.parts) {
          renderAll(p.prompt);
          renderAll(p.explain);
          if (p.kind === "choice") p.options.forEach(renderAll);
        }
        expect(task.hints.length).toBeGreaterThanOrEqual(2);
      });

      test("Musterlösung ist richtig", () => {
        const answers = Object.fromEntries(task.parts.map((p, i) => [i, solutionInput(p)]));
        const r = checkTask(task, answers);
        expect(r.results.map((x, i) => `${i}: ${x.status} ${x.message ?? ""}`)).toEqual(task.parts.map((_, i) => `${i}: correct `));
        expect(r.correct).toBe(true);
      });

      test("leere Antworten und typische Fehler gelten nicht als richtig", () => {
        expect(checkTask(task, {}).correct).toBe(false);
        task.parts.forEach((p: MathPart) => {
          for (const m of p.mistakes ?? []) {
            const input = p.kind === "choice" ? Number(m.value) : String(m.value);
            const r = checkPart(p, input);
            expect(r.status, `${JSON.stringify(m.value)}`).toBe("wrong");
            expect(r.message).toBe(m.message);
          }
          if (p.kind === "choice") expect(p.answer).toBeLessThan(p.options.length);
        });
      });
    });
  }
});
}
