import "server-only";
import type { PublicLesson, PublicTask } from "@/lib/types";
import { lesson1 } from "./lesson-1";
import { lesson2 } from "./lesson-2";
import { lesson3 } from "./lesson-3";
import { lesson4 } from "./lesson-4";
import { lesson5 } from "./lesson-5";
import { lesson6 } from "./lesson-6";
import { lesson7 } from "./lesson-7";
import { probeBus, probeBusBonus } from "./probe-bus";
import type { LessonDefinition, TaskDefinition } from "./types";

/**
 * Registrierte Lektionen. Neue Lektionen werden hier ergänzt
 * (siehe README, Abschnitt „Neue Lektion hinzufügen“).
 */
export const lessons: LessonDefinition[] = [
  lesson1,
  lesson2,
  lesson3,
  lesson4,
  lesson5,
  lesson6,
  lesson7,
  probeBus,
  probeBusBonus,
];

const taskIndex = new Map<string, TaskDefinition>(lessons.flatMap((l) => l.tasks.map((t) => [t.id, t])));

export function getTask(id: string): TaskDefinition | undefined {
  return taskIndex.get(id);
}

export function allTasks(): TaskDefinition[] {
  return [...taskIndex.values()];
}

/** Entfernt alles, was nicht an den Browser darf (Lösung, Validierung, Hinweistexte). */
export function toPublicTask(t: TaskDefinition): PublicTask {
  return {
    id: t.id,
    lessonId: t.lessonId,
    order: t.order,
    title: t.title,
    description: t.description,
    difficulty: t.difficulty,
    topics: t.topics,
    starterSql: t.starterSql,
    expectedColumns: t.expectedColumns,
    sortRequired: t.validation.orderMatters,
    hintCount: t.hints.length,
  };
}

export function getPublicLessons(): PublicLesson[] {
  return lessons.map((l) => ({
    id: l.id,
    order: l.order,
    title: l.title,
    subtitle: l.subtitle,
    database: l.tasks[0]?.database ?? "byce",
    ...(l.label ? { label: l.label } : {}),
    tasks: l.tasks.map(toPublicTask),
  }));
}
