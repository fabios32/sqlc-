import type { Difficulty } from "@/lib/types";

/**
 * Mathe-Lektionen bestehen aus einer Erklärung (Theorie mit Beispielen) und Aufgaben mit Teilaufgaben.
 * Texte sind einfaches Markdown: Absätze, „- “-Listen, **fett**, $Formel$ (KaTeX) und $$Formel$$ (abgesetzt).
 */

export interface PlotFn {
  /** Funktionsterm in der Eingabesyntax, z. B. "2*3^x" oder "e^(x-2)". */
  expr: string;
  label?: string;
  /** Farbe 0–3 (blau, orange, grün, rot). */
  color?: number;
  dashed?: boolean;
}

export interface PlotSpec {
  x: [number, number];
  y: [number, number];
  fns: PlotFn[];
  points?: { x: number; y: number; label?: string; color?: number }[];
  /** Waagerechte Asymptoten (gestrichelt). */
  asymptotes?: number[];
  /** Beschriftung der Achsen (Standard x und y). */
  axes?: [string, string];
  /** Abstand der Gitterlinien in x- und y-Richtung (Standard 1). */
  step?: [number, number];
  caption?: string;
}

/** Funktion auf dem Zeichenbrett. */
export interface BoardFnSpec {
  expr: string;
  color?: number;
  locked?: boolean;
  dashed?: boolean;
  label?: string;
}

export interface ParamRange {
  min: number;
  max: number;
  step: number;
  value: number;
}

export interface BoardViewSpec {
  x: [number, number];
  y: [number, number];
}

/** Fertige Abbildung (z. B. Bierglas, Kennlinie, Körperstrom-Diagramm), gezeichnet als SVG. */
export interface FigureSpec {
  name: "bierglas" | "leistungsdreieck" | "ls-kennlinie" | "koerperstrom" | "anlage" | "summenstromwandler" | "koerper" | "eva" | "pc-aufbau" | "kompatibilitaet";
  /** Kennlinie: welche Charakteristiken (Standard B). */
  chars?: ("B" | "C" | "D")[];
  /** Markierungen im Diagramm: x (Vielfaches bzw. mA) und y (Sekunden bzw. ms). */
  marks?: { x: number; y?: number; label?: string }[];
  /** Summenstromwandler: Fehlerfall zeigen. */
  fault?: boolean;
  caption?: string;
}

export type TheoryBlock =
  | { kind: "text"; md: string }
  /** Merkkasten (wichtige Regel). */
  | { kind: "rule"; title: string; md: string }
  /** Durchgerechnetes Beispiel. */
  | { kind: "example"; title: string; md: string }
  /** Typischer Fehler. */
  | { kind: "pitfall"; title: string; md: string }
  | { kind: "plot"; plot: PlotSpec }
  | { kind: "figure"; figure: FigureSpec }
  /** Alltagsnahe Erklärung in einfachen Worten: Worum geht es, wozu braucht man das? */
  | { kind: "idea"; title: string; md: string }
  /** Interaktiver Graph mit Schiebereglern („Ausprobieren“, wie in GeoGebra). */
  | { kind: "explore"; title: string; md: string; fns: BoardFnSpec[]; params: Record<string, ParamRange>; view: BoardViewSpec };

interface PartBase {
  /** Aufgabenstellung des Teils (Markdown). */
  prompt: string;
  /** Schritt-für-Schritt-Erklärung, sichtbar nach richtiger Antwort oder in der Musterlösung. */
  explain: string;
  /** Typische Fehler mit gezielter Rückmeldung. */
  mistakes?: { value: number | string; message: string }[];
}

/** Zahl als Antwort. Eingaben dürfen Rechenausdrücke sein (1/8, 2^-3, ln(5)/ln(2)). */
export interface NumberPart extends PartBase {
  kind: "number";
  answer: number;
  /** Erwartete Rundung (Nachkommastellen); ohne Angabe muss der Wert (nahezu) exakt stimmen. */
  digits?: number;
  /** Alternative relative Toleranz (z. B. 0.01 = 1 %). */
  rel?: number;
  unit?: string;
  /** So würde man die Antwort eintippen (für Musterlösung und Tests). */
  solution: string;
}

/** Mehrere Zahlen (z. B. zwei Lösungen einer Gleichung), getrennt durch Semikolon. Reihenfolge egal. */
export interface SetPart extends PartBase {
  kind: "set";
  answer: number[];
  digits?: number;
  solution: string;
}

/** Funktionsterm als Antwort, geprüft durch Einsetzen mehrerer Werte. */
export interface ExprPart extends PartBase {
  kind: "expr";
  /** Erwarteter Term in Eingabesyntax. */
  answer: string;
  /** Variable der Funktion (Anzeige): x oder t. */
  variable?: "x" | "t";
  /** Relative Toleranz beim Vergleich (z. B. 0.005 bei gerundeten Faktoren). Standard 1e-6. */
  rel?: number;
  /** Prüfstellen; Standard -2 … 3. */
  samples?: number[];
  solution: string;
}

/** Auswahl aus festen Möglichkeiten. */
export interface ChoicePart extends PartBase {
  kind: "choice";
  options: string[];
  answer: number;
}

/** Graph zeichnen: Punkte an vorgegebenen x-Stellen ins Koordinatensystem setzen. */
export interface PointsPart extends PartBase {
  kind: "points";
  /** Die Funktion, deren Graph gezeichnet werden soll (wird erst nach dem Lösen angezeigt). */
  fn: string;
  xs: number[];
  /** Raster beim Setzen [x, y]. */
  snap: [number, number];
  view: BoardViewSpec;
  /** Erlaubte Abweichung in y (Standard: 0,75 · Raster). */
  tol?: number;
}

/** Schieberegler so einstellen, dass der eigene Graph auf dem Zielgraphen liegt. */
export interface SliderPart extends PartBase {
  kind: "slider";
  /** Term mit Parametern, z. B. "a*e^(x-c)+d". */
  template: string;
  params: Record<string, ParamRange>;
  /** Zielwerte der Parameter (bestimmen den gestrichelten Zielgraphen). */
  target: Record<string, number>;
  view: BoardViewSpec;
}

export type MathPart = NumberPart | SetPart | ExprPart | ChoicePart | PointsPart | SliderPart;

export interface MathTaskDef {
  order: number;
  title: string;
  difficulty: Difficulty;
  topics: string[];
  /** Einleitung / Situation (Markdown). */
  intro: string;
  plot?: PlotSpec;
  figure?: FigureSpec;
  parts: MathPart[];
  /** Gestufte Hinweise (meist 3). */
  hints: string[];
}

export interface MathTask extends MathTaskDef {
  id: string;
  lessonId: string;
  hintCount: number;
}

export interface MathLesson {
  id: string;
  order: number;
  /** z. B. „M3“. */
  label: string;
  title: string;
  subtitle: string;
  theory: TheoryBlock[];
  tasks: MathTask[];
}

export function defineMathTasks(lessonId: string, tasks: MathTaskDef[]): MathTask[] {
  return tasks.map((t) => ({ ...t, id: `${lessonId}-task-${t.order}`, lessonId, hintCount: t.hints.length }));
}

export const PART_LETTERS = "abcdefghijklmnop";
