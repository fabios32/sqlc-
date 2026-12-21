/**
 * Typen des C#-Bereichs, die zwischen Server und Browser ausgetauscht werden.
 * Musterlösungen und verborgene Prüfungen stehen nur in `src/server/csharp`.
 */
import type { Difficulty } from "./types";

/** Lesekarte im Prüfungs-Sprint. */
export interface SprintCard {
  kind: "read" | "tip" | "trap";
  title: string;
  /** Text wie in Aufgaben (Absätze, Listen, `Code`, ```Codeblöcke```). */
  md: string;
}

/** Aussagenpaar im NumProg-Format: 0 keine, 1 nur A, 2 nur B, 3 beide richtig. */
export interface SprintPair {
  a: string;
  b: string;
  answer: 0 | 1 | 2 | 3;
  why: string;
}

/** Frage der Probeklausur. Texte wie in Aufgaben (`Code`, **fett**, ```Codeblöcke```). */
export type ExamQuestion =
  | { kind: "tf"; text: string; answer: boolean; why: string; points: number }
  | { kind: "mc"; text: string; options: string[]; answer: number; why: string; points: number }
  | { kind: "pair"; a: string; b: string; answer: 0 | 1 | 2 | 3; why: string; points: number }
  /** „Was gibt der Code aus?“ – Vergleich zeilenweise, ohne Groß/Klein, Komma = Punkt. */
  | { kind: "output"; text: string; answer: string; why: string; points: number }
  /** Lückentext: Lücken heißen im Text [1], [2] …; je Lücke erlaubte Antworten. */
  | { kind: "gap"; text: string; gaps: string[][]; why: string; points: number }
  /** Freitext: nach dem Abgeben mit Musterantwort selbst bewerten. */
  | { kind: "explain"; text: string; model: string; points: number };

/** Eine Seite der Probeklausur, optional mit Code, der auf der nächsten Seite weitergeht. */
export interface ExamPage {
  title: string;
  topic: string;
  intro?: string;
  questions: ExamQuestion[];
}

/** Probeklausur: Zeit und Frageseiten. Die Code-Aufgaben sind die Aufgaben der Lektion. */
export interface ExamInfo {
  minutes: number;
  pages: ExamPage[];
}

/** Zusätzliche Inhalte einer Sprint-Aufgabe (Level). */
export interface SprintStep {
  minutes: number;
  cards: SprintCard[];
  quiz: SprintPair[];
  /** Der Editor startet mit dem eigenen Code eines früheren Levels. */
  continues?: boolean;
  /** Level, dessen Code übernommen wird (Standard: das vorherige). */
  continueFrom?: number;
  /** Der Editor startet mit dem vorgegebenen Code (z. B. Fehlersuche). */
  startWithGiven?: boolean;
}

export interface PublicCSharpTask {
  id: string;
  lessonId: string;
  order: number;
  title: string;
  description: string;
  difficulty: Difficulty;
  topics: string[];
  /** Vorgegebener Code aus dem Unterricht (steht unter dem Aufgabentext, nicht im Editor). */
  givenCode?: string;
  /** Was geprüft wird (ohne Testwerte). */
  requirements: string[];
  hintCount: number;
  /** Dateien, die die Aufgabe verlangt (außer Program.cs), z. B. ["Konto.cs"]. */
  files?: string[];
  /** Nur im Prüfungs-Sprint. */
  sprint?: SprintStep;
  /** Nur in der Probeklausur: Punkte und Thema der Aufgabe. */
  points?: number;
  examTopic?: string;
}

export interface PublicCSharpLesson {
  id: string;
  order: number;
  label: string;
  title: string;
  subtitle: string;
  /** „sprint“: eigene Darstellung mit Levels (Lesen, Mini-Boss, Coden). */
  mode?: "sprint" | "exam";
  /** Nur in der Probeklausur. */
  exam?: ExamInfo;
  tasks: PublicCSharpTask[];
}

/** Diagnose aus dem Compiler oder den Übungsregeln, 1-basierte Zeilen/Spalten wie in Monaco. */
export interface CodeDiagnostic {
  severity: "error" | "warning" | "info";
  code: string;
  message: string;
  startLine: number;
  startColumn: number;
  endLine: number;
  endColumn: number;
  /** Datei der Meldung, wenn der Code aus mehreren Dateien besteht. */
  file?: string;
}

export interface RuntimeErrorInfo {
  type: string;
  message: string;
  line: number | null;
  column: number | null;
  file?: string;
}

export type CSharpRunResponse =
  | {
      status: "ok" | "runtime_error";
      output: string;
      truncated: boolean;
      durationMs: number;
      error?: RuntimeErrorInfo;
      diagnostics: CodeDiagnostic[];
    }
  | { status: "compile_error" | "blocked"; diagnostics: CodeDiagnostic[]; messages?: string[] }
  | { status: "no_main"; diagnostics: CodeDiagnostic[] }
  | { status: "timeout" | "crash"; message: string; durationMs: number; diagnostics: CodeDiagnostic[] }
  | { status: "unavailable"; message: string; diagnostics: CodeDiagnostic[] };

export interface CSharpCheckItem {
  title: string;
  ok: boolean;
  message: string;
}

export interface CSharpCheckResponse {
  status: "correct" | "incorrect" | "error";
  /** Kurze deutsche Zusammenfassung. */
  title: string;
  message: string;
  items: CSharpCheckItem[];
  diagnostics: CodeDiagnostic[];
}

/** Startinhalt des C#-Editors: nur das Grundgerüst mit dem Hauptprogramm. */
export const CSHARP_TEMPLATE = `using System;

public class Program
{
    public static void Main()
    {
        
    }
}
`;

/** Zeile/Spalte im Grundgerüst, an der der Cursor anfangs steht (im Rumpf von Main). */
export const CSHARP_TEMPLATE_CURSOR = { lineNumber: 7, column: 9 };
