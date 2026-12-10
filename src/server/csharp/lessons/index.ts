import "server-only";
import type { PublicCSharpLesson, PublicCSharpTask } from "@/lib/csharp-types";
import type { CSharpLessonDefinition, CSharpTaskDefinition } from "../types";
import { oop1 } from "./oop-1";
import { oop3 } from "./oop-3";
import { oop4 } from "./oop-4";
import { oop5 } from "./oop-5";
import { oop6 } from "./oop-6";

/**
 * Registrierte C#-Lektionen (Bezeichnungen wie im Unterricht).
 * Zu OOP 2 liegt kein Material vor – deshalb gibt es diese Lektion nicht.
 */
export const csharpLessons: CSharpLessonDefinition[] = [oop1, oop3, oop4, oop5, oop6];

const taskIndex = new Map<string, CSharpTaskDefinition>(csharpLessons.flatMap((l) => l.tasks.map((t) => [t.id, t])));

export function getCSharpTask(id: string): CSharpTaskDefinition | undefined {
  return taskIndex.get(id);
}

export function allCSharpTasks(): CSharpTaskDefinition[] {
  return [...taskIndex.values()];
}

/** Entfernt alles, was nicht an den Browser darf (Lösung, Prüfung, Quelltextregeln, Hinweistexte). */
export function toPublicCSharpTask(t: CSharpTaskDefinition): PublicCSharpTask {
  return {
    id: t.id,
    lessonId: t.lessonId,
    order: t.order,
    title: t.title,
    description: t.description,
    difficulty: t.difficulty,
    topics: t.topics,
    givenCode: t.givenCode,
    requirements: t.requirements,
    hintCount: t.hints.length,
  };
}

export function getPublicCSharpLessons(): PublicCSharpLesson[] {
  return csharpLessons.map((l) => ({
    id: l.id,
    order: l.order,
    label: l.label,
    title: l.title,
    subtitle: l.subtitle,
    tasks: l.tasks.map(toPublicCSharpTask),
  }));
}
