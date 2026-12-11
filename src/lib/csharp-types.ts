/**
 * Typen des C#-Bereichs, die zwischen Server und Browser ausgetauscht werden.
 * Musterlösungen und verborgene Prüfungen stehen nur in `src/server/csharp`.
 */
import type { Difficulty } from "./types";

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
}

export interface PublicCSharpLesson {
  id: string;
  order: number;
  label: string;
  title: string;
  subtitle: string;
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
