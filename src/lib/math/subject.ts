import type { Area } from "@/components/layout/app-chrome";
import { MATH_STORAGE_KEY } from "@/lib/progress/store";
import { mathLessons } from "./lessons";
import type { MathLesson } from "./types";

/** Eingabehilfe: Beschriftung, eingefügter Text, Tooltip. */
export type InputKey = [label: string, insert: string, title: string];

/** Alles, was ein Fach im Rechentrainer ausmacht (Mathe, Elektrotechnik). */
export interface TrainerSubject {
  area: Area;
  /** Kurzname für Texte wie „Mathe-Fortschritt“. */
  name: string;
  lessons: MathLesson[];
  storageKey: string;
  statusLabel: string;
  solutionNote: string;
  keys: InputKey[];
}

/** Eingabehilfen für Formeln: fügen Text an der Cursorposition des zuletzt benutzten Felds ein. */
const MATH_KEYS: InputKey[] = [
  ["^", "^", "Potenz, z. B. 2^x"],
  ["( )", "()", "Klammern"],
  ["√", "sqrt()", "Wurzel: sqrt(x)"],
  ["ⁿ√", "root(3; )", "n-te Wurzel: root(n; x)"],
  ["e", "e", "Eulersche Zahl"],
  ["eˣ", "e^()", "e hoch …"],
  ["ln", "ln()", "natürlicher Logarithmus"],
  ["log_b", "log_2()", "Logarithmus zur Basis b: log_b(x)"],
  ["π", "π", "Kreiszahl"],
  [";", "; ", "Trennzeichen für mehrere Lösungen"],
];

export const MATH_SUBJECT: TrainerSubject = {
  area: "mathe",
  name: "Mathe",
  lessons: mathLessons,
  storageKey: MATH_STORAGE_KEY,
  statusLabel: "Mathe · Exponentialfunktionen",
  solutionNote: "Andere Schreibweisen desselben Werts (z. B. 0,5 statt 1/2) werden ebenfalls als richtig erkannt.",
  keys: MATH_KEYS,
};
