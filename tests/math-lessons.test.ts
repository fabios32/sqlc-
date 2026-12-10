import katex from "katex";
import { describe, expect, test } from "vitest";
import { checkPart, checkTask, solutionInput } from "@/lib/math/check";
import { evaluate, parse } from "@/lib/math/expr";
import { allMathTasks, mathLessons } from "@/lib/math/lessons";
import type { MathPart, PlotSpec } from "@/lib/math/types";

/** Alle Formeln eines Textes mit KaTeX im strengen Modus rendern – fängt Tippfehler im LaTeX ab. */
function renderAll(md: string) {
  for (const m of md.matchAll(/\$\$([\s\S]+?)\$\$/g)) katex.renderToString(m[1], { displayMode: true, throwOnError: true });
  for (const m of md.replace(/\$\$[\s\S]+?\$\$/g, "").matchAll(/\$([^$]+)\$/g)) katex.renderToString(m[1], { throwOnError: true });
}

function plotParses(p: PlotSpec) {
  for (const f of p.fns) expect(() => parse(f.expr), f.expr).not.toThrow();
}

describe("Mathe-Lektionen", () => {
  test("eindeutige IDs und Reihenfolge", () => {
    const ids = allMathTasks.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    mathLessons.forEach((l, i) => expect(l.order).toBe(i + 1));
  });

  for (const lesson of mathLessons) {
    test(`${lesson.id}: Erklärung rendert`, () => {
      for (const b of lesson.theory) {
        if (b.kind === "plot") plotParses(b.plot);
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

describe("Zeichenaufgaben", () => {
  const pts = { kind: "points", prompt: "", explain: "", fn: "0,5*2^x", xs: [0, 1, 2], snap: [1, 0.25], view: { x: [-3, 4], y: [-1, 5] } } satisfies MathPart;
  test("Punkte", () => {
    expect(checkPart(pts, "[[0,0.5],[1,1],[2,2]]").status).toBe("correct");
    expect(checkPart(pts, "[[0,0.5],[1,1]]").message).toMatch(/fehlt noch der Punkt bei x = 2/);
    expect(checkPart(pts, "[[0,0.5],[1,1.5],[2,2]]").message).toMatch(/x = 1 zu hoch/);
    expect(checkPart(pts, "[]").status).toBe("empty");
  });
  const sl = {
    kind: "slider", prompt: "", explain: "", template: "a*e^(x-c)+d",
    params: { a: { min: -3, max: 3, step: 0.5, value: 1 }, c: { min: -3, max: 3, step: 0.5, value: 0 }, d: { min: -3, max: 3, step: 0.5, value: 0 } },
    target: { a: -1, c: 1, d: 2 }, view: { x: [-4, 5], y: [-5, 5] },
  } satisfies MathPart;
  test("Schieberegler", () => {
    expect(checkPart(sl, JSON.stringify({ a: -1, c: 1, d: 2 })).status).toBe("correct");
    expect(checkPart(sl, JSON.stringify({ a: -1, c: 1, d: 1.5 })).status).toBe("wrong");
    expect(checkPart(sl, JSON.stringify({ d: 2 })).status).toBe("wrong");
    expect(checkPart(sl, undefined).status).toBe("empty");
  });
  test("Parameter im Parser", () => {
    expect(evaluate(parse("a*q^x", { params: true }), { a: 3, q: 2, x: 2 })).toBe(12);
    expect(evaluate(parse("log_b(x)", { params: true }), { b: 2, x: 8 })).toBeCloseTo(3);
    expect(() => parse("a*x")).toThrow();
  });
});

describe("Antwortprüfung", () => {
  const num = { kind: "number", prompt: "", explain: "", answer: 3716.13, digits: 2, solution: "3716,13" } satisfies MathPart;
  test("Rundung", () => {
    expect(checkPart(num, "3716,13").status).toBe("correct");
    expect(checkPart(num, "3716.134").status).toBe("correct");
    expect(checkPart(num, "3716,2").status).toBe("wrong");
    expect(checkPart(num, "3716").message).toMatch(/Knapp daneben/);
  });
  test("Vorzeichen und Kehrwert werden erkannt", () => {
    const p = { kind: "number", prompt: "", explain: "", answer: 0.125, solution: "1/8" } satisfies MathPart;
    expect(checkPart(p, "8").message).toMatch(/Kehrwert/);
    expect(checkPart(p, "-1/8").message).toMatch(/Vorzeichen/);
    expect(checkPart(p, "2^-3").status).toBe("correct");
    expect(checkPart(p, "x").status).toBe("invalid");
    expect(checkPart(p, "ln(-1)").status).toBe("invalid");
  });
  test("Mengen", () => {
    const p = { kind: "set", prompt: "", explain: "", answer: [1, 2], solution: "1; 2" } satisfies MathPart;
    expect(checkPart(p, "2; 1").status).toBe("correct");
    expect(checkPart(p, "x1 = 1 und x2 = 2").status).toBe("correct");
    expect(checkPart(p, "L = {1; 2}").status).toBe("correct");
    expect(checkPart(p, "1").message).toMatch(/unvollständig/);
    const none = { kind: "set", prompt: "", explain: "", answer: [], solution: "keine" } satisfies MathPart;
    expect(checkPart(none, "keine Lösung").status).toBe("correct");
    expect(checkPart(none, "L = {}").status).toBe("correct");
  });
  test("Funktionsterme", () => {
    const p = { kind: "expr", prompt: "", explain: "", answer: "2*3^x", solution: "2*3^x" } satisfies MathPart;
    expect(checkPart(p, "f(x) = 2·3^x").status).toBe("correct");
    expect(checkPart(p, "2*3^(x)").status).toBe("correct");
    expect(checkPart(p, "6*3^(x-1)").status).toBe("correct");
    expect(checkPart(p, "2*e^(ln(3)x)").status).toBe("correct");
    expect(checkPart(p, "3*2^x").status).toBe("wrong");
    expect(checkPart(p, "18").message).toMatch(/Variable/);
  });
});
