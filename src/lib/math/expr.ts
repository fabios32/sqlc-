/**
 * Kleiner, sicherer Formel-Parser für Mathe-Antworten (kein eval).
 *
 * Unterstützt: Zahlen mit Komma oder Punkt, + − · * × / : ÷, ^ und **, Klammern, |Betrag|,
 * implizite Multiplikation (2x, 3e^x, 2(x+1)), Konstanten e und π (pi),
 * Funktionen ln, lg, log (Basis 10), log_b(…) bzw. log2(…), sqrt/√/wurzel, ∛, root(n; x), exp, abs,
 * hochgestellte Ziffern (x², 10⁻³) und die Variablen x und t.
 */

export type Node =
  | { k: "num"; v: number; raw: string }
  | { k: "const"; name: "e" | "pi" }
  | { k: "var"; name: string }
  | { k: "neg"; a: Node }
  | { k: "bin"; op: "+" | "-" | "*" | "/" | "^"; a: Node; b: Node; implicit?: boolean }
  | { k: "fn"; name: Fn; args: Node[]; base?: Node };

type Fn = "ln" | "lg" | "log" | "sqrt" | "cbrt" | "root" | "exp" | "abs";

export class ParseError extends Error {}

const VARIABLES = new Set(["x", "t"]);

/** Erlaubte Namen: nur x und t (Antworten) oder zusätzlich beliebige einzelne Buchstaben (Parameter im Zeichenbrett). */
export interface ParseOptions {
  /** true: jeder einzelne Buchstabe außer e ist eine Variable (z. B. a, b, c, d, k, q). */
  params?: boolean;
}

const SUPERSCRIPT: Record<string, string> = {
  "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-",
};

/** Vereinheitlicht Schreibweisen (Unicode-Zeichen, hochgestellte Ziffern, „f(x) =“ am Anfang). */
export function normalizeInput(input: string): string {
  let s = input.trim();
  // „f(x) = …“, „x = …“, „K(t) ≈ …“ am Anfang entfernen
  s = s.replace(/^[A-Za-z][A-Za-z0-9_]*\s*(\(\s*[a-z]\s*\))?\s*(=|≈|~)\s*/, "");
  s = s.replace(/^(=|≈|~)\s*/, "");
  s = s
    .replace(/[−–]/g, "-")
    .replace(/[·⋅×∙]/g, "*")
    .replace(/÷/g, "/")
    .replace(/π/g, "pi")
    .replace(/\*\*/g, "^")
    .replace(/∛/g, "cbrt")
    .replace(/√/g, "sqrt");
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => `^(${[...m].map((c) => SUPERSCRIPT[c]).join("")})`);
  // Tausendertrennzeichen mit Leerzeichen („100 000“) zusammenziehen
  s = s.replace(/(\d) (?=\d{3}(\D|$))/g, "$1");
  return s;
}

type Tok =
  | { t: "num"; v: number; raw: string }
  | { t: "id"; v: string }
  | { t: "op"; v: string }
  | { t: "(" }
  | { t: ")" }
  | { t: "|" }
  | { t: ";" }
  | { t: "_" };

function tokenize(s: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    const num = /^(\d+([.,]\d+)?|[.,]\d+)/.exec(s.slice(i));
    if (num) {
      out.push({ t: "num", v: Number(num[0].replace(",", ".")), raw: num[0].replace(".", ",") });
      i += num[0].length;
      continue;
    }
    const id = /^[A-Za-zäöüÄÖÜ]+/.exec(s.slice(i));
    if (id) {
      out.push({ t: "id", v: id[0].toLowerCase() });
      i += id[0].length;
      continue;
    }
    if ("+-*/:^".includes(c)) out.push({ t: "op", v: c === ":" ? "/" : c });
    else if (c === "(" || c === "[" || c === "{") out.push({ t: "(" });
    else if (c === ")" || c === "]" || c === "}") out.push({ t: ")" });
    else if (c === "|") out.push({ t: "|" });
    else if (c === ";") out.push({ t: ";" });
    else if (c === "_") out.push({ t: "_" });
    else throw new ParseError(`Unbekanntes Zeichen „${c}“`);
    i++;
  }
  return out;
}

const FUNCTIONS: Record<string, Fn> = {
  ln: "ln",
  lg: "lg",
  log: "log",
  sqrt: "sqrt",
  wurzel: "sqrt",
  cbrt: "cbrt",
  root: "root",
  exp: "exp",
  abs: "abs",
  betrag: "abs",
};

/** Zerlegt zusammengeschriebene Namen wie „xe“ oder „ex“ in einzelne Bezeichner. */
function splitIdentifier(id: string, isVar: (name: string) => boolean): string[] {
  if (FUNCTIONS[id] || id === "pi" || id === "e" || isVar(id)) return [id];
  const parts: string[] = [];
  let rest = id;
  outer: while (rest) {
    for (const name of [...Object.keys(FUNCTIONS), "pi"].sort((a, b) => b.length - a.length)) {
      if (rest.startsWith(name)) {
        parts.push(name);
        rest = rest.slice(name.length);
        continue outer;
      }
    }
    if (rest[0] === "e" || isVar(rest[0])) {
      parts.push(rest[0]);
      rest = rest.slice(1);
      continue;
    }
    throw new ParseError(`Unbekannter Name „${id}“. Erlaubt sind x, t, e, π sowie ln, log, sqrt …`);
  }
  return parts;
}

class Parser {
  private toks: Tok[] = [];
  private pos = 0;
  private absDepth = 0;

  private readonly isVar: (name: string) => boolean;

  constructor(raw: Tok[], opts: ParseOptions = {}) {
    this.isVar = opts.params ? (n) => VARIABLES.has(n) || (/^[a-zäöü]$/.test(n) && n !== "e") : (n) => VARIABLES.has(n);
    for (const tok of raw) {
      if (tok.t === "id") for (const p of splitIdentifier(tok.v, this.isVar)) this.toks.push({ t: "id", v: p });
      else this.toks.push(tok);
    }
  }

  private peek(): Tok | undefined {
    return this.toks[this.pos];
  }

  private next(): Tok | undefined {
    return this.toks[this.pos++];
  }

  private expect(t: Tok["t"], msg: string) {
    const tok = this.next();
    if (!tok || tok.t !== t) throw new ParseError(msg);
    return tok;
  }

  parse(): Node {
    if (!this.toks.length) throw new ParseError("Bitte eine Antwort eingeben.");
    const n = this.sum();
    if (this.pos < this.toks.length) {
      const tok = this.peek()!;
      throw new ParseError(tok.t === ")" ? "Eine Klammer wird geschlossen, die nie geöffnet wurde." : "Der Ausdruck ist unvollständig oder enthält zu viel.");
    }
    return n;
  }

  private sum(): Node {
    let a = this.product();
    for (;;) {
      const tok = this.peek();
      if (tok?.t === "op" && (tok.v === "+" || tok.v === "-")) {
        this.next();
        a = { k: "bin", op: tok.v, a, b: this.product() };
      } else return a;
    }
  }

  /** Beginnt hier ein Faktor, der ohne Malzeichen angehängt werden darf? */
  private startsImplicit(): boolean {
    const tok = this.peek();
    if (!tok) return false;
    if (tok.t === "num" || tok.t === "id" || tok.t === "(") return true;
    if (tok.t === "|") return this.absDepth === 0;
    return false;
  }

  private product(): Node {
    let a = this.unary();
    for (;;) {
      const tok = this.peek();
      if (tok?.t === "op" && (tok.v === "*" || tok.v === "/")) {
        this.next();
        a = { k: "bin", op: tok.v, a, b: this.unary() };
      } else if (this.startsImplicit()) {
        a = { k: "bin", op: "*", a, b: this.power(), implicit: true };
      } else return a;
    }
  }

  private unary(): Node {
    const tok = this.peek();
    if (tok?.t === "op" && (tok.v === "-" || tok.v === "+")) {
      this.next();
      const a = this.unary();
      return tok.v === "-" ? { k: "neg", a } : a;
    }
    return this.power();
  }

  private power(): Node {
    const base = this.primary();
    const tok = this.peek();
    if (tok?.t === "op" && tok.v === "^") {
      this.next();
      if (!this.peek()) throw new ParseError("Nach ^ fehlt der Exponent.");
      return { k: "bin", op: "^", a: base, b: this.unary() };
    }
    return base;
  }

  private primary(): Node {
    const tok = this.next();
    if (!tok) throw new ParseError("Der Ausdruck endet zu früh.");
    switch (tok.t) {
      case "num":
        return { k: "num", v: tok.v, raw: tok.raw };
      case "(": {
        const n = this.sum();
        this.expect(")", "Eine Klammer wurde nicht geschlossen.");
        return n;
      }
      case "|": {
        this.absDepth++;
        const n = this.sum();
        this.absDepth--;
        this.expect("|", "Ein Betragsstrich | wurde nicht geschlossen.");
        return { k: "fn", name: "abs", args: [n] };
      }
      case "id":
        return this.identifier(tok.v);
      case "op":
        throw new ParseError(`An dieser Stelle fehlt eine Zahl vor „${tok.v}“.`);
      default:
        throw new ParseError("Der Ausdruck ist an dieser Stelle unvollständig.");
    }
  }

  private identifier(id: string): Node {
    if (id === "e") return { k: "const", name: "e" };
    if (id === "pi") return { k: "const", name: "pi" };
    if (this.isVar(id)) return { k: "var", name: id };
    const fn = FUNCTIONS[id];
    if (!fn) throw new ParseError(`Unbekannter Name „${id}“.`);

    // log mit Basis: log_2(8), log_{2}(8), log2(8)
    let base: Node | undefined;
    if (fn === "log") {
      if (this.peek()?.t === "_") {
        this.next();
        const b = this.next();
        if (b?.t === "num") base = { k: "num", v: b.v, raw: b.raw };
        else if (b?.t === "(") {
          base = this.sum();
          this.expect(")", "Die Basis des Logarithmus wurde nicht geschlossen.");
        } else if (b?.t === "id" && (b.v === "e" || this.isVar(b.v))) base = this.identifier(b.v);
        else throw new ParseError("Nach log_ fehlt die Basis, z. B. log_2(8).");
      } else if (this.peek()?.t === "num" && this.toks[this.pos + 1]?.t === "(") {
        const b = this.next() as { t: "num"; v: number; raw: string };
        base = { k: "num", v: b.v, raw: b.raw };
      }
    }

    if (this.peek()?.t === "(") {
      this.next();
      const args = [this.sum()];
      while (this.peek()?.t === ";") {
        this.next();
        args.push(this.sum());
      }
      this.expect(")", `Die Klammer nach ${id} wurde nicht geschlossen.`);
      if (fn === "root") {
        if (args.length !== 2) throw new ParseError("root braucht zwei Angaben: root(n; x), z. B. root(3; 8).");
      } else if (args.length !== 1) throw new ParseError(`${id} erwartet genau einen Wert.`);
      // ln(x)^2 → (ln x)^2 wird von power() übernommen
      return { k: "fn", name: fn, args, base };
    }
    if (fn === "root") throw new ParseError("root braucht Klammern: root(n; x).");
    // ln 5, sqrt 2, ln x – ohne Klammern gilt nur der direkt folgende Wert
    const arg = this.power();
    return { k: "fn", name: fn, args: [arg], base };
  }
}

export function parse(input: string, opts: ParseOptions = {}): Node {
  const s = normalizeInput(input);
  if (!s) throw new ParseError("Bitte eine Antwort eingeben.");
  return new Parser(tokenize(s), opts).parse();
}

export type Vars = Record<string, number>;

export function evaluate(n: Node, vars: Vars = {}): number {
  switch (n.k) {
    case "num":
      return n.v;
    case "const":
      return n.name === "e" ? Math.E : Math.PI;
    case "var": {
      const v = vars[n.name] ?? (VARIABLES.has(n.name) ? (vars.x ?? vars.t) : undefined);
      if (v === undefined) throw new ParseError(`Hier ist keine Variable ${n.name} erlaubt – gesucht ist eine Zahl.`);
      return v;
    }
    case "neg":
      return -evaluate(n.a, vars);
    case "bin": {
      const a = evaluate(n.a, vars);
      const b = evaluate(n.b, vars);
      switch (n.op) {
        case "+":
          return a + b;
        case "-":
          return a - b;
        case "*":
          return a * b;
        case "/":
          return a / b;
        case "^":
          // Ungerade Wurzeln negativer Zahlen: (-8)^(1/3) = -2
          if (a < 0 && !Number.isInteger(b)) {
            const inv = 1 / b;
            if (Math.abs(inv - Math.round(inv)) < 1e-9 && Math.round(inv) % 2 !== 0) return -Math.pow(-a, b);
          }
          return Math.pow(a, b);
      }
    }
    case "fn":
      return evalFn(n, vars);
  }
}

function evalFn(n: Extract<Node, { k: "fn" }>, vars: Vars): number {
  const x = evaluate(n.args[0], vars);
  switch (n.name) {
    case "ln":
      return Math.log(x);
    case "lg":
      return Math.log10(x);
    case "log":
      return n.base ? Math.log(x) / Math.log(evaluate(n.base, vars)) : Math.log10(x);
    case "sqrt":
      return Math.sqrt(x);
    case "cbrt":
      return Math.cbrt(x);
    case "root": {
      const r = evaluate(n.args[1], vars);
      return r < 0 && x % 2 === 1 ? -Math.pow(-r, 1 / x) : Math.pow(r, 1 / x);
    }
    case "exp":
      return Math.exp(x);
    case "abs":
      return Math.abs(x);
  }
}

/** Alle Variablennamen eines Ausdrucks (z. B. für Schieberegler). */
export function collectVars(n: Node, out = new Set<string>()): Set<string> {
  switch (n.k) {
    case "var":
      out.add(n.name);
      break;
    case "neg":
      collectVars(n.a, out);
      break;
    case "bin":
      collectVars(n.a, out);
      collectVars(n.b, out);
      break;
    case "fn":
      n.args.forEach((a) => collectVars(a, out));
      if (n.base) collectVars(n.base, out);
      break;
  }
  return out;
}

/** Enthält der Ausdruck eine Variable? */
export function hasVariable(n: Node): boolean {
  switch (n.k) {
    case "var":
      return true;
    case "num":
    case "const":
      return false;
    case "neg":
      return hasVariable(n.a);
    case "bin":
      return hasVariable(n.a) || hasVariable(n.b);
    case "fn":
      return n.args.some(hasVariable) || (n.base ? hasVariable(n.base) : false);
  }
}

const PREC = { "+": 1, "-": 1, "*": 2, "/": 2, neg: 3, "^": 4 } as const;

function prec(n: Node): number {
  if (n.k === "bin") return PREC[n.op];
  if (n.k === "neg") return PREC.neg;
  if (n.k === "num" && n.v < 0) return PREC.neg;
  return 5;
}

/** LaTeX für die Vorschau unter dem Eingabefeld (zeigt, wie die Eingabe verstanden wurde). */
export function toTex(n: Node): string {
  const wrap = (c: Node, min: number) => (prec(c) < min ? `\\left(${toTex(c)}\\right)` : toTex(c));
  switch (n.k) {
    case "num":
      return n.raw.replace(",", "{,}");
    case "const":
      return n.name === "e" ? "e" : "\\pi";
    case "var":
      return n.name;
    case "neg":
      return `-${wrap(n.a, PREC.neg)}`;
    case "bin":
      switch (n.op) {
        case "+":
          return `${toTex(n.a)} + ${wrap(n.b, 1)}`;
        case "-":
          return `${toTex(n.a)} - ${wrap(n.b, 2)}`;
        case "*": {
          const left = wrap(n.a, 2);
          const right = wrap(n.b, 3);
          const implicitOk = n.implicit && !(n.b.k === "num");
          return implicitOk ? `${left}\\,${right}` : `${left} \\cdot ${right}`;
        }
        case "/":
          return `\\frac{${toTex(n.a)}}{${toTex(n.b)}}`;
        case "^": {
          const base = n.a.k === "fn" || prec(n.a) < 5 ? `\\left(${toTex(n.a)}\\right)` : toTex(n.a);
          return `${base}^{${toTex(n.b)}}`;
        }
      }
    case "fn":
      return fnTex(n);
  }
}

function fnTex(n: Extract<Node, { k: "fn" }>): string {
  const a = toTex(n.args[0]);
  switch (n.name) {
    case "ln":
      return `\\ln\\left(${a}\\right)`;
    case "lg":
      return `\\lg\\left(${a}\\right)`;
    case "log":
      return n.base ? `\\log_{${toTex(n.base)}}\\left(${a}\\right)` : `\\log\\left(${a}\\right)`;
    case "sqrt":
      return `\\sqrt{${a}}`;
    case "cbrt":
      return `\\sqrt[3]{${a}}`;
    case "root":
      return `\\sqrt[${a}]{${toTex(n.args[1])}}`;
    case "exp":
      return `e^{${a}}`;
    case "abs":
      return `\\left|${a}\\right|`;
  }
}

/** Zahl in deutscher Schreibweise (Komma, höchstens `digits` Nachkommastellen). */
export function formatNumber(v: number, digits = 4): string {
  if (!Number.isFinite(v)) return String(v);
  const r = Math.round(v * 10 ** digits) / 10 ** digits;
  return r.toLocaleString("de-DE", { maximumFractionDigits: digits, useGrouping: false });
}
