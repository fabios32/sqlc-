import type { ExamInfo, SprintStep } from "@/lib/csharp-types";
import type { Difficulty } from "@/lib/types";

/**
 * Quelltext-Anforderung, die das Ergebnis allein nicht zeigen kann
 * (z. B. „Werte stehen in Objekten“ statt fest in Console.WriteLine).
 * Geprüft wird auf dem Code ohne Kommentare und Zeichenketten.
 */
export interface SourceCheck {
  title: string;
  pattern: RegExp;
  /** Mindestanzahl Treffer (Standard 1). */
  min?: number;
  message: string;
}

/** Anforderung an eine Datei, z. B. „Konto.cs enthält die Klasse Konto“. Geprüft ohne Kommentare und Zeichenketten. */
export interface FileCheck {
  name: string;
  title: string;
  contains?: RegExp;
  notContains?: RegExp;
  message: string;
}

/** Vollständige C#-Aufgabe inkl. Musterlösung und verborgener Prüfung – existiert ausschließlich serverseitig. */
export interface CSharpTaskDefinition {
  id: string;
  lessonId: string;
  order: number;
  title: string;
  /** Aufgabentext. Absätze durch Leerzeilen, Listen mit „- “, Code in `…` bzw. ```…```. */
  description: string;
  difficulty: Difficulty;
  topics: string[];
  /**
   * Code aus dem Unterricht, den die Aufgabe voraussetzt (z. B. fehlerhafte Klasse, Ausgangsklasse).
   * Er steht unter dem Aufgabentext; der Editor startet immer leer.
   */
  givenCode?: string;
  solutionCode: string;
  /** Öffentliche Liste dessen, was geprüft wird (ohne Testwerte). */
  requirements: string[];
  /** C#-Anweisungen der verborgenen Prüfung; `p` ist der Prüfer (siehe csharp-runner/Support/Pruefer.cs). */
  harness: string;
  sourceChecks?: SourceCheck[];
  /** Verlangte Dateien (Program.cs gibt es immer) und was in ihnen stehen muss bzw. nicht stehen darf. */
  files?: FileCheck[];
  /** 1. allgemeiner Hinweis, 2. benötigte Bausteine, 3. Aufbau des Codes. */
  hints: [string, string, string];
  /** Nur im Prüfungs-Sprint: Lesekarten, Mini-Boss und Startcode. */
  sprint?: SprintStep;
  /** Nur in der Probeklausur: Punkte und Thema der Aufgabe. */
  points?: number;
  examTopic?: string;
}

export interface CSharpLessonDefinition {
  id: string;
  order: number;
  /** Bezeichnung wie im Unterricht, z. B. „OOP 3“. */
  label: string;
  title: string;
  subtitle: string;
  mode?: "sprint" | "exam";
  exam?: ExamInfo;
  tasks: CSharpTaskDefinition[];
}

type TaskInput = Omit<CSharpTaskDefinition, "id" | "lessonId">;

export function defineCSharpTasks(lessonId: string, tasks: TaskInput[]): CSharpTaskDefinition[] {
  return tasks.map((t) => ({ ...t, id: `${lessonId}-task-${t.order}`, lessonId }));
}

/** Gemeinsamer Rahmen wie bei dotnetfiddle: Program mit Main, eigene Klassen darunter. */
export function programFrame(mainBody: string, classes: string): string {
  return `using System;

public class Program
{
    public static void Main()
    {
${mainBody
  .split("\n")
  .map((l) => (l ? "        " + l : l))
  .join("\n")}
    }
}

${classes.trim()}
`;
}
