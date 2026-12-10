import { evaluate, hasVariable, type Node, parse, ParseError } from "./expr";
import type { ExprPart, MathPart, MathTask, NumberPart, SetPart } from "./types";

export type PartStatus = "correct" | "wrong" | "invalid" | "empty";

export interface PartResult {
  status: PartStatus;
  message?: string;
}

const DEFAULT_SAMPLES = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 3];

function parseNumber(input: string): { value: number } | PartResult {
  let node: Node;
  try {
    node = parse(input);
  } catch (e) {
    return { status: "invalid", message: e instanceof ParseError ? e.message : "Die Eingabe ist kein gültiger Ausdruck." };
  }
  if (hasVariable(node)) return { status: "invalid", message: "Gesucht ist eine Zahl – die Antwort enthält noch eine Variable." };
  const value = evaluate(node);
  if (!Number.isFinite(value))
    return { status: "invalid", message: "Der Ausdruck ist nicht definiert (z. B. Division durch 0 oder Logarithmus einer Zahl ≤ 0)." };
  return { value };
}

function tolerance(answer: number, digits?: number, rel?: number): number {
  const parts = [1e-9 * Math.max(1, Math.abs(answer))];
  if (digits !== undefined) parts.push(0.5 * 10 ** -digits * 1.0001 + 1e-12);
  if (rel !== undefined) parts.push(rel * Math.abs(answer));
  return Math.max(...parts);
}

const close = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol;

function roundingHint(digits?: number): string {
  return digits !== undefined
    ? `Knapp daneben. Runden Sie erst am Ende auf ${digits === 0 ? "ganze Zahlen" : `${digits} Nachkommastelle${digits === 1 ? "" : "n"}`} und rechnen Sie mit ungerundeten Zwischenergebnissen.`
    : "Knapp daneben. Gesucht ist der exakte Wert – geben Sie ihn als Bruch oder Rechenausdruck ein (z. B. 1/8, ln(5)/ln(2)).";
}

function checkNumber(part: NumberPart, input: string): PartResult {
  const r = parseNumber(input);
  if (!("value" in r)) return r;
  const v = r.value;
  const tol = tolerance(part.answer, part.digits, part.rel);
  if (close(v, part.answer, tol)) return { status: "correct" };
  for (const m of part.mistakes ?? []) {
    if (typeof m.value === "number" && close(v, m.value, tolerance(m.value, part.digits, part.rel))) return { status: "wrong", message: m.message };
  }
  if (part.answer !== 0 && close(v, -part.answer, tol)) return { status: "wrong", message: "Fast – aber das Vorzeichen stimmt nicht." };
  if (part.answer !== 0 && Math.abs(part.answer) !== 1 && close(v, 1 / part.answer, tolerance(1 / part.answer, part.digits, part.rel)))
    return { status: "wrong", message: "Das ist der Kehrwert des gesuchten Ergebnisses. Achten Sie auf das Minuszeichen im Exponenten bzw. auf Zähler und Nenner." };
  if (Math.abs(v - part.answer) <= 0.01 * Math.abs(part.answer) + 10 ** -(part.digits ?? 2)) return { status: "wrong", message: roundingHint(part.digits) };
  return { status: "wrong", message: "Das stimmt noch nicht." };
}

function splitSet(input: string): string[] | null {
  const s = input.trim();
  if (/^(keine|l\s*=\s*\{\s*\}|\{\s*\}|∅)/i.test(s)) return [];
  // „L = {0; 1}“ → „0; 1“
  const inner = s.replace(/^L\s*=\s*/i, "").replace(/^\{(.*)\}$/, "$1");
  return inner
    .split(/;|\bund\b|\boder\b/i)
    .map((p) => p.trim())
    .filter(Boolean);
}

function checkSet(part: SetPart, input: string): PartResult {
  const items = splitSet(input);
  if (!items) return { status: "invalid", message: "Bitte die Lösungen mit Semikolon trennen, z. B. 0; 1." };
  const values: number[] = [];
  for (const item of items) {
    const r = parseNumber(item);
    if (!("value" in r)) return { status: "invalid", message: `„${item}“: ${r.message}` };
    values.push(r.value);
  }
  const remaining = [...part.answer];
  let extra = 0;
  for (const v of values) {
    const i = remaining.findIndex((a) => close(v, a, tolerance(a, part.digits)));
    if (i >= 0) remaining.splice(i, 1);
    else extra++;
  }
  if (!remaining.length && !extra) return { status: "correct" };
  for (const m of part.mistakes ?? []) {
    if (typeof m.value !== "string") continue;
    const wrong = (splitSet(m.value) ?? []).map((i) => evaluate(parse(i)));
    if (wrong.length === values.length && wrong.every((w) => values.some((v) => close(v, w, tolerance(w, part.digits))))) return { status: "wrong", message: m.message };
  }
  if (part.answer.length === 0) return { status: "wrong", message: "Die Gleichung hat keine Lösung. Geben Sie „keine“ ein." };
  if (!extra && remaining.length) return { status: "wrong", message: `Richtig, aber unvollständig: Es fehl${remaining.length === 1 ? "t noch eine Lösung" : `en noch ${remaining.length} Lösungen`}.` };
  if (extra && remaining.length < part.answer.length) return { status: "wrong", message: "Teilweise richtig – mindestens ein Wert ist keine Lösung." };
  return { status: "wrong", message: "Das stimmt noch nicht. Setzen Sie Ihre Werte zur Probe in die Gleichung ein." };
}

function sameFunction(user: Node, expected: Node, samples: number[], rel: number): boolean {
  let compared = 0;
  for (const x of samples) {
    const e = evaluate(expected, { x, t: x });
    if (!Number.isFinite(e)) continue;
    const u = evaluate(user, { x, t: x });
    if (!Number.isFinite(u) || Math.abs(u - e) > rel * Math.abs(e) + 1e-9) return false;
    compared++;
  }
  return compared > 0;
}

function checkExpr(part: ExprPart, input: string): PartResult {
  let user: Node;
  try {
    user = parse(input);
  } catch (e) {
    return { status: "invalid", message: e instanceof ParseError ? e.message : "Die Eingabe ist kein gültiger Term." };
  }
  const expected = parse(part.answer);
  const v = part.variable ?? "x";
  if (hasVariable(expected) && !hasVariable(user)) return { status: "wrong", message: `Im Funktionsterm fehlt die Variable ${v}.` };
  const samples = part.samples ?? DEFAULT_SAMPLES;
  const rel = part.rel ?? 1e-6;
  if (sameFunction(user, expected, samples, rel)) return { status: "correct" };
  for (const m of part.mistakes ?? []) {
    if (typeof m.value === "string" && sameFunction(user, parse(m.value), samples, rel)) return { status: "wrong", message: m.message };
  }
  // Stimmt der Wert an der Stelle 0 (Startwert), aber nicht der Rest?
  const e0 = evaluate(expected, { x: 0, t: 0 });
  const u0 = evaluate(user, { x: 0, t: 0 });
  if (Number.isFinite(e0) && Math.abs(u0 - e0) <= rel * Math.abs(e0) + 1e-9)
    return { status: "wrong", message: `Der Wert für ${v} = 0 stimmt schon – prüfen Sie den Faktor bzw. den Exponenten.` };
  if (sameFunction(user, expected, samples, 0.02)) return { status: "wrong", message: "Fast – rechnen Sie genauer (mindestens 3 Nachkommastellen) oder exakt." };
  return { status: "wrong", message: "Der Term beschreibt eine andere Funktion. Prüfen Sie ihn mit einem Punkt aus der Aufgabe." };
}

export function checkPart(part: MathPart, input: string | number | undefined): PartResult {
  if (part.kind === "choice") {
    if (typeof input !== "number") return { status: "empty" };
    return input === part.answer ? { status: "correct" } : { status: "wrong", message: part.mistakes?.find((m) => m.value === String(input))?.message ?? "Das ist nicht die richtige Wahl." };
  }
  const text = typeof input === "string" ? input.trim() : "";
  if (!text) return { status: "empty" };
  switch (part.kind) {
    case "number":
      return checkNumber(part, text);
    case "set":
      return checkSet(part, text);
    case "expr":
      return checkExpr(part, text);
  }
}

export type Answers = Record<number, string | number>;

export function checkTask(task: MathTask, answers: Answers): { results: PartResult[]; correct: boolean } {
  const results = task.parts.map((p, i) => checkPart(p, answers[i]));
  return { results, correct: results.every((r) => r.status === "correct") };
}

/** Musterantwort eines Teils, wie sie eingegeben würde. */
export function solutionInput(part: MathPart): string | number {
  return part.kind === "choice" ? part.answer : part.solution;
}
