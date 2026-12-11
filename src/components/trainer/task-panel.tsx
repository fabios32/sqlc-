"use client";

import { type ReactNode, useState } from "react";
import { Eye, KeyRound, Lightbulb, Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import type { TaskProgress } from "@/lib/progress/model";
import { type Difficulty, difficultyLabel } from "@/lib/types";
import { cn } from "@/lib/utils";
import { StatusIcon, statusLabel } from "./status-icon";

export const sqlHintTitles = ["Allgemeiner Hinweis", "Benötigte Tabellen und Funktionen", "Aufbau der Abfrage"];
export const csharpHintTitles = ["Allgemeiner Hinweis", "Benötigte Bausteine", "Aufbau des Codes"];

const difficultyStyle = {
  easy: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  medium: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  hard: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
} as const;

interface Props {
  /** z. B. „Lektion 2 · Funktionen“ oder „OOP 3 · Eigenschaften“. */
  lessonLabel: string;
  lessonTaskCount: number;
  task: { id: string; order: number; title: string; difficulty: Difficulty; topics: string[]; hintCount: number };
  /** Aufgabentext und aufgabenspezifische Angaben (Ausgabespalten bzw. Anforderungen). */
  children: ReactNode;
  taskProgress: TaskProgress;
  hintTitles: string[];
  fetchHint: (taskId: string, level: number) => Promise<string>;
  fetchSolution: (taskId: string) => Promise<string>;
  solutionNote: string;
  onHint: (level: number, text: string) => void;
  onSolutionViewed: () => void;
  onInsertSolution: (code: string) => void;
  /** Eigene Darstellung der Musterlösung (z. B. Mathe mit Formeln) statt Codeblock. */
  renderSolution?: () => ReactNode;
  /** Beschriftung des Übernehmen-Knopfs. */
  insertLabel?: string;
  /** Themen erst nach dem Lösen zeigen – sie verraten sonst den Lösungsweg. */
  hideTopicsUntilSolved?: boolean;
}

function formatDuration(ms: number): string {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ${s % 60} s`;
  return `${Math.floor(m / 60)} h ${m % 60} min`;
}

export function TaskPanel({
  lessonLabel,
  lessonTaskCount,
  task,
  children,
  taskProgress,
  hintTitles,
  fetchHint,
  fetchSolution,
  solutionNote,
  onHint,
  onSolutionViewed,
  onInsertSolution,
  renderSolution,
  insertLabel = "In den Editor übernehmen",
  hideTopicsUntilSolved = false,
}: Props) {
  const [loadingHint, setLoadingHint] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [solution, setSolution] = useState<{ taskId: string; sql: string } | null>(null);
  const [loadingSolution, setLoadingSolution] = useState(false);

  const revealed = taskProgress.hints.filter(Boolean).length;
  const visibleSolution = solution?.taskId === task.id ? solution.sql : null;
  const showSolution = solution?.taskId === task.id;

  async function nextHint() {
    setLoadingHint(true);
    setError(null);
    try {
      const level = revealed + 1;
      onHint(level, await fetchHint(task.id, level));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Hinweis konnte nicht geladen werden.");
    } finally {
      setLoadingHint(false);
    }
  }

  async function loadSolution() {
    setLoadingSolution(true);
    setError(null);
    try {
      const sql = await fetchSolution(task.id);
      setSolution({ taskId: task.id, sql });
      onSolutionViewed();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Musterlösung konnte nicht geladen werden.");
    } finally {
      setLoadingSolution(false);
      setConfirmOpen(false);
    }
  }

  return (
    <article aria-labelledby="task-title" className="flex flex-col gap-4">
      <header className="flex flex-col gap-2">
        <p className="font-mono text-xs text-muted-foreground">
          {lessonLabel} <span aria-hidden>/</span> Aufgabe {task.order} von {lessonTaskCount}
        </p>
        <h1 id="task-title" className="text-lg font-semibold text-balance">
          {task.title}
        </h1>
        <dl className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <dt className="sr-only">Status</dt>
            <dd className="flex items-center gap-1 text-foreground">
              <StatusIcon status={taskProgress.status} className="size-3.5" />
              {statusLabel[taskProgress.status]}
            </dd>
          </div>
          <div className="flex items-center gap-1">
            <dt className="sr-only">Schwierigkeit</dt>
            <dd className={cn("rounded px-1.5 py-px", difficultyStyle[task.difficulty])}>{difficultyLabel[task.difficulty]}</dd>
          </div>
          <div className="flex gap-1">
            <dt>Versuche</dt>
            <dd className="text-foreground tabular-nums">{taskProgress.attempts}</dd>
          </div>
          <div className="flex gap-1">
            <dt>Hinweise</dt>
            <dd className="text-foreground tabular-nums">
              {revealed}/{task.hintCount}
              {taskProgress.solutionViewed && " + Lösung"}
            </dd>
          </div>
          <div className="flex gap-1">
            <dt>Zeit</dt>
            <dd className="text-foreground tabular-nums">{formatDuration(taskProgress.timeSpentMs)}</dd>
          </div>
        </dl>
        {(!hideTopicsUntilSolved || taskProgress.status === "solved" || taskProgress.solutionViewed) && (
          <ul className="flex flex-wrap gap-1" aria-label="Themen">
            {task.topics.map((t) => (
              <li key={t} className="rounded border bg-muted/50 px-1.5 py-px font-mono text-[11px] text-muted-foreground">
                {t}
              </li>
            ))}
          </ul>
        )}
      </header>

      {children}

      <section aria-labelledby="hints-title" className="flex flex-col gap-2">
        <h2 id="hints-title" className="flex items-center gap-1.5 border-t pt-3 text-sm font-semibold">
          <Lightbulb className="size-4 text-amber-500" aria-hidden /> Hilfe
        </h2>
        <ol className="flex flex-col gap-2" aria-live="polite">
          {taskProgress.hints.map(
            (h, i) =>
              h && (
                <li key={i} className="rounded-lg border-l-4 border-amber-400 bg-amber-50 p-3 text-sm dark:bg-amber-950/30">
                  <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                    Stufe {i + 1}: {hintTitles[i] ?? "Hinweis"}
                  </p>
                  <p className="mt-1">{h}</p>
                </li>
              ),
          )}
        </ol>
        <div className="flex flex-wrap gap-2">
          {revealed < task.hintCount && (
            <Button variant="outline" size="sm" onClick={nextHint} disabled={loadingHint}>
              {loadingHint ? <Loader2 className="animate-spin" aria-hidden /> : <Lightbulb aria-hidden />}
              Hinweis {revealed + 1} von {task.hintCount}: {hintTitles[revealed] ?? "anzeigen"}
            </Button>
          )}
          {revealed >= task.hintCount && !showSolution && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => (taskProgress.solutionViewed ? loadSolution() : setConfirmOpen(true))}
              disabled={loadingSolution}
            >
              {taskProgress.solutionViewed ? <Eye aria-hidden /> : <KeyRound aria-hidden />}
              {taskProgress.solutionViewed ? "Musterlösung erneut anzeigen" : "Musterlösung anzeigen …"}
            </Button>
          )}
        </div>
        {revealed < task.hintCount && (
          <p className="text-xs text-muted-foreground">Die Musterlösung wird erst nach allen Hinweisen angeboten.</p>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {showSolution && (
          <div className="rounded-lg border bg-muted/40 p-3">
            <p className="text-xs font-semibold">Musterlösung</p>
            {renderSolution ? (
              <div className="mt-2">{renderSolution()}</div>
            ) : (
              <pre className="mt-2 overflow-x-auto rounded bg-background p-2 font-mono text-xs leading-relaxed">
                {visibleSolution}
              </pre>
            )}
            <p className="mt-2 text-xs text-muted-foreground">
              {solutionNote}
            </p>
            <Button className="mt-2" size="sm" variant="outline" onClick={() => onInsertSolution(visibleSolution ?? "")}>
              {insertLabel}
            </Button>
          </div>
        )}
      </section>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Musterlösung wirklich anzeigen?</AlertDialogTitle>
            <AlertDialogDescription>
              Versuchen Sie es ruhig noch einmal mit den Hinweisen. Wenn Sie die Lösung ansehen, wird das im
              Fortschritt vermerkt.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction onClick={loadSolution} disabled={loadingSolution}>
              Lösung anzeigen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  );
}
