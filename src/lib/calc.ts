/**
 * Rechenkern des Taschenrechners: Grundrechenarten, Klammern, Potenzen, Wurzeln, Prozent,
 * Winkelfunktionen (Grad oder Bogenmaß) samt Umkehrfunktionen, ln/lg, π, e und Ans.
 * Schreibweise wie auf dem Schultaschenrechner: Komma oder Punkt, ×, ÷, −, ², √, 2π, sin 30.
 */

export type AngleMode = "deg" | "rad";

export class CalcError extends Error {}

type Tok = { t: "num"; v: number } | { t: "id"; v: string } | { t: "op"; v: string };

const FUNCS: Record<string, true> = { sin: true, cos: true, tan: true, asin: true, acos: true, atan: true, ln: true, lg: true, log: true, sqrt: true, exp: true, abs: true };

function tokenize(input: string): Tok[] {
  const s = input
    .replace(/[×·]/g, "*")
    .replace(/÷|:/g, "/")
    .replace(/[−–]/g, "-")
    .replace(/(sin|cos|tan)⁻¹/g, "a$1")
    .replace(/arc(sin|cos|tan)/gi, "a$1")
    .replace(/√/g, " sqrt ")
    .replace(/\*\*/g, "^");
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    const num = /^(\d+(?:[.,]\d*)?|[.,]\d+)(?:[eE][+-]?\d+)?/.exec(s.slice(i));
    if (num) {
      const v = Number(num[0].replace(",", "."));
      if (!Number.isFinite(v)) throw new CalcError("Zahl nicht lesbar");
      out.push({ t: "num", v });
      i += num[0].length;
      continue;
    }
    const id = /^[a-zA-Zπ]+/.exec(s.slice(i));
    if (id) {
      // Wörter wie „sinx“ oder „pie“ zerlegen: bekannte Namen von links nach rechts abschneiden
      let w = id[0].toLowerCase();
      i += id[0].length;
      while (w) {
        const name = ["asin", "acos", "atan", "sqrt", "sin", "cos", "tan", "exp", "abs", "ans", "log", "ln", "lg", "pi", "π", "e"].find((n) => w.startsWith(n));
        if (!name) throw new CalcError(`Unbekannt: „${w}“`);
        out.push({ t: "id", v: name === "pi" ? "π" : name });
        w = w.slice(name.length);
      }
      continue;
    }
    if ("+-*/^()²%!".includes(c)) {
      out.push({ t: "op", v: c });
      i++;
      continue;
    }
    throw new CalcError(`Zeichen „${c}“ nicht erlaubt`);
  }
  return out;
}

export function calculate(input: string, opts: { mode?: AngleMode; ans?: number } = {}): number {
  const mode = opts.mode ?? "deg";
  const toRad = (x: number) => (mode === "deg" ? (x * Math.PI) / 180 : x);
  const fromRad = (x: number) => (mode === "deg" ? (x * 180) / Math.PI : x);
  const toks = tokenize(input);
  if (toks.length === 0) throw new CalcError("Leere Eingabe");
  let p = 0;
  const peek = () => toks[p];
  const isOp = (v: string) => peek()?.t === "op" && peek().v === v;

  function expr(): number {
    let v = term();
    while (isOp("+") || isOp("-")) {
      const op = toks[p++].v;
      const r = term();
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }

  /** Beginnt hier ein Wert, der ohne Malpunkt angehängt ist (2π, 3(4), 2 sin 30)? */
  function startsValue() {
    const t = peek();
    return !!t && (t.t === "num" || t.t === "id" || (t.t === "op" && t.v === "("));
  }

  function term(): number {
    let v = unary();
    for (;;) {
      if (isOp("*") || isOp("/")) {
        const op = toks[p++].v;
        const r = unary();
        if (op === "/" && r === 0) throw new CalcError("Division durch 0");
        v = op === "*" ? v * r : v / r;
      } else if (startsValue()) v *= unary();
      else return v;
    }
  }

  function unary(): number {
    if (isOp("-")) {
      p++;
      return -unary();
    }
    if (isOp("+")) {
      p++;
      return unary();
    }
    return power();
  }

  function power(): number {
    const base = postfix();
    if (isOp("^")) {
      p++;
      return base ** unary();
    }
    return base;
  }

  function postfix(): number {
    let v = primary();
    for (;;) {
      if (isOp("²")) {
        p++;
        v = v * v;
      } else if (isOp("%")) {
        p++;
        v = v / 100;
      } else if (isOp("!")) {
        p++;
        if (!Number.isInteger(v) || v < 0 || v > 170) throw new CalcError("Fakultät nur für ganze Zahlen 0 bis 170");
        let f = 1;
        for (let k = 2; k <= v; k++) f *= k;
        v = f;
      } else return v;
    }
  }

  function primary(): number {
    const t = toks[p++];
    if (!t) throw new CalcError("Ausdruck unvollständig");
    if (t.t === "num") return t.v;
    if (t.t === "op" && t.v === "(") {
      const v = expr();
      if (isOp(")")) p++; // fehlende schließende Klammern am Ende sind erlaubt
      else if (p < toks.length) throw new CalcError("Klammer nicht geschlossen");
      return v;
    }
    if (t.t === "id") {
      if (t.v === "π") return Math.PI;
      if (t.v === "e") return Math.E;
      if (t.v === "ans") {
        if (opts.ans === undefined) throw new CalcError("Noch kein Ergebnis für Ans");
        return opts.ans;
      }
      if (FUNCS[t.v]) {
        // sin(30) oder sin 30 – ohne Klammer gilt der direkt folgende Wert samt Potenz
        const x = isOp("(") ? primaryParen() : power();
        return applyFn(t.v, x);
      }
    }
    throw new CalcError(`Unerwartet: „${t.v}“`);
  }

  function primaryParen(): number {
    p++;
    const v = expr();
    if (isOp(")")) p++;
    else if (p < toks.length) throw new CalcError("Klammer nicht geschlossen");
    return v;
  }

  function applyFn(fn: string, x: number): number {
    switch (fn) {
      case "sin":
        return cleanTrig(Math.sin(toRad(x)));
      case "cos":
        return cleanTrig(Math.cos(toRad(x)));
      case "tan": {
        const c = Math.cos(toRad(x));
        if (Math.abs(c) < 1e-12) throw new CalcError("tan ist hier nicht definiert");
        return cleanTrig(Math.tan(toRad(x)));
      }
      case "asin":
      case "acos":
        if (x < -1 || x > 1) throw new CalcError(`${fn === "asin" ? "sin⁻¹" : "cos⁻¹"} nur für Werte von −1 bis 1`);
        return fromRad(fn === "asin" ? Math.asin(x) : Math.acos(x));
      case "atan":
        return fromRad(Math.atan(x));
      case "ln":
        if (x <= 0) throw new CalcError("ln nur für positive Zahlen");
        return Math.log(x);
      case "lg":
      case "log":
        if (x <= 0) throw new CalcError("lg nur für positive Zahlen");
        return Math.log10(x);
      case "sqrt":
        if (x < 0) throw new CalcError("Wurzel aus negativer Zahl");
        return Math.sqrt(x);
      case "exp":
        return Math.exp(x);
      default:
        return Math.abs(x);
    }
  }

  const v = expr();
  if (p < toks.length) throw new CalcError(toks[p].v === ")" ? "Klammer zu viel" : `Unerwartet: „${toks[p].v}“`);
  if (!Number.isFinite(v)) throw new CalcError("Ergebnis zu groß oder nicht definiert");
  return v;
}

/** sin 180° soll 0 ergeben, nicht 1,2e-16. */
function cleanTrig(v: number) {
  return Math.abs(v) < 1e-12 ? 0 : v;
}

/** Ergebnis wie auf dem Taschenrechner: höchstens 10 gültige Stellen, deutsches Komma. */
export function formatResult(v: number): string {
  if (v === 0) return "0";
  const abs = Math.abs(v);
  let s: string;
  if (abs >= 1e10 || abs < 1e-6) {
    const [m, e] = v.toExponential(8).split("e");
    s = `${String(Number(m))}·10^${Number(e)}`;
  } else s = String(Number(v.toPrecision(10)));
  return s.replace(".", ",");
}
