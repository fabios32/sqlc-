"use client";

import { useState } from "react";
import { BookOpen, ChevronRight } from "lucide-react";
import { getTaskProgress, lessonStats, type ProgressState } from "@/lib/progress/model";
import { cn } from "@/lib/utils";
import { StatusIcon, statusLabel } from "./status-icon";

/** Minimale Sicht auf eine Lektion – passt für SQL- und C#-Lektionen. */
export interface SidebarLesson {
  id: string;
  order: number;
  /** z. B. „OOP 3“; ohne Angabe „Lektion n“. */
  label?: string;
  title: string;
  tasks: { id: string; order: number; title: string }[];
  /** Optionaler Eintrag „Erklärung“ vor den Aufgaben (Kennung für onSelect). */
  theoryId?: string;
}

interface Props {
  lessons: SidebarLesson[];
  progress: ProgressState;
  activeTaskId: string;
  onSelect: (taskId: string) => void;
}

/**
 * Aufgabenliste als einklappbarer Baum. Aufgeklappt ist anfangs nur die Lektion der aktuellen Aufgabe;
 * so bleibt die Liste auch mit vielen Lektionen übersichtlich.
 */
export function LessonSidebar({ lessons, progress, activeTaskId, onSelect }: Props) {
  const activeLesson = lessons.find((l) => l.theoryId === activeTaskId || l.tasks.some((t) => t.id === activeTaskId))?.id;
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const isOpen = (id: string) => open[id] ?? id === activeLesson;

  return (
    <nav aria-label="Lektionen und Aufgaben" className="flex flex-col py-2 text-sm">
      <p className="px-3 pb-1.5 font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
        Aufgaben
      </p>
      {lessons.map((lesson) => {
        const stats = lessonStats(
          progress,
          lesson.tasks.map((t) => t.id),
        );
        const expanded = isOpen(lesson.id);
        const label = lesson.label ?? `Lektion ${lesson.order}`;
        const done = stats.total > 0 && stats.solved === stats.total;
        return (
          <section key={lesson.id} aria-labelledby={`${lesson.id}-title`}>
            <h2 id={`${lesson.id}-title`}>
              <button
                type="button"
                onClick={() => setOpen((o) => ({ ...o, [lesson.id]: !expanded }))}
                aria-expanded={expanded}
                aria-controls={`${lesson.id}-tasks`}
                className="flex h-8 w-full items-center gap-1 px-2 text-left hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
              >
                <ChevronRight
                  className={cn("size-3.5 shrink-0 text-muted-foreground transition-transform", expanded && "rotate-90")}
                  aria-hidden
                />
                <span className="w-16 shrink-0 font-mono text-xs text-muted-foreground">{label}</span>
                <span className="min-w-0 flex-1 truncate font-medium" title={lesson.title}>{lesson.title}</span>
                <span
                  className={cn(
                    "ml-1 font-mono text-[11px] tabular-nums",
                    done ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground",
                  )}
                  aria-label={`${stats.solved} von ${stats.total} gelöst`}
                >
                  {stats.solved}/{stats.total}
                </span>
              </button>
            </h2>
            {expanded && (
              <ul id={`${lesson.id}-tasks`} className="mb-1 flex flex-col">
                {lesson.theoryId && (
                  <li>
                    <button
                      type="button"
                      onClick={() => onSelect(lesson.theoryId!)}
                      aria-current={lesson.theoryId === activeTaskId ? "page" : undefined}
                      className={cn(
                        "relative flex h-7 w-full items-center gap-2 pr-2 pl-7 text-left",
                        "hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset",
                        lesson.theoryId === activeTaskId &&
                          "bg-sidebar-accent text-sidebar-accent-foreground before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-primary hover:bg-sidebar-accent",
                      )}
                    >
                      <BookOpen className="size-3.5 text-primary" aria-hidden />
                      <span className="w-8 shrink-0" aria-hidden />
                      <span className="truncate">Erklärung</span>
                    </button>
                  </li>
                )}
                {lesson.tasks.map((task) => {
                  const status = getTaskProgress(progress, task.id).status;
                  const active = task.id === activeTaskId;
                  return (
                    <li key={task.id}>
                      <button
                        type="button"
                        onClick={() => onSelect(task.id)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative flex h-7 w-full items-center gap-2 pr-2 pl-7 text-left",
                          "hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset",
                          active &&
                            "bg-sidebar-accent text-sidebar-accent-foreground before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-primary hover:bg-sidebar-accent",
                        )}
                      >
                        <StatusIcon status={status} className="size-3.5" />
                        <span className="w-8 shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                          {lesson.order}.{task.order}
                        </span>
                        <span className="truncate" title={task.title}>{task.title}</span>
                        <span className="sr-only">({statusLabel[status]})</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </nav>
  );
}
