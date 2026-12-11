import { describe, expect, test } from "vitest";
import { checkPart } from "@/lib/math/check";
import { evaluate, parse } from "@/lib/math/expr";
import { mathLessons } from "@/lib/math/lessons";
import type { MathPart } from "@/lib/math/types";
import { describeLessons } from "./lesson-suite";

describeLessons("Mathe-Lektionen", mathLessons);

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
