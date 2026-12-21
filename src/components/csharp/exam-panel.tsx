"use client";

import { type ReactNode, useEffect, useState } from "react";
import { BookOpen, Check, ClipboardList, Pause, Play, RotateCcw, Timer, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PublicCSharpLesson, PublicCSharpTask, SprintPair } from "@/lib/csharp-types";
import type { ProgressState } from "@/lib/progress/model";
import { getTaskProgress } from "@/lib/progress/model";
import { cn } from "@/lib/utils";
import { InlineCode } from "./sprint-panel";

interface ExamState {
  /** Zeitpunkt, seit dem die Uhr läuft (null = angehalten). */
  startedAt: number | null;
  /** Bereits verbrauchte Zeit vor dem letzten Start, in ms. */
  elapsed: number;
  answers: (number | null)[];
  submitted: boolean;
}

const STORAGE_KEY = "sql-trainer:csharp-exam:v1";
const ANSWER_TEXT = ["keine richtig", "nur A richtig", "nur B richtig", "beide richtig"];

function emptyState(pairs: number): ExamState {
  return { startedAt: null, elapsed: 0, answers: Array(pairs).fill(null), submitted: false };
}

function useExamState(pairs: number) {
  const [state, setState] = useState<ExamState>(() => emptyState(pairs));
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setState({ ...emptyState(pairs), ...(JSON.parse(raw) as ExamState) });
    } catch {
      /* ungültiger Speicherstand: neu beginnen */
    }
    setLoaded(true);
  }, [pairs]);
  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, loaded]);
  return [state, setState] as const;
}

function grade(points: number): string {
  if (points >= 92) return "1 (sehr gut)";
  if (points >= 81) return "2 (gut)";
  if (points >= 67) return "3 (befriedigend)";
  if (points >= 50) return "4 (ausreichend)";
  if (points >= 30) return "5 (mangelhaft)";
  return "6 (ungenügend)";
}

function clock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

interface Props {
  lesson: PublicCSharpLesson;
  task: PublicCSharpTask;
  progress: ProgressState;
  onSelect: (taskId: string) => void;
  onOpenTheory: () => void;
  taskPanel: ReactNode;
}

export function ExamPanel({ lesson, task, progress, onSelect, onOpenTheory, taskPanel }: Props) {
  const exam = lesson.exam!;
  const [state, setState] = useExamState(exam.pairs.length);
  const [showPartA, setShowPartA] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const running = state.startedAt !== null;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const used = state.elapsed + (state.startedAt !== null ? now - state.startedAt : 0);
  const left = exam.minutes * 60_000 - used;
  const over = left <= 0;

  const pointsA = exam.pairs.length * exam.pairPoints;
  const correctA = state.answers.filter((a, i) => a !== null && a === exam.pairs[i].answer).length;
  const earnedA = state.submitted ? correctA * exam.pairPoints : 0;
  const rows = lesson.tasks.map((t) => {
    const tp = getTaskProgress(progress, t.id);
    const solved = tp.status === "solved";
    return { t, solved, withSolution: tp.solutionViewed, earned: solved && !tp.solutionViewed ? (t.points ?? 0) : 0 };
  });
  const total = pointsA + rows.reduce((s, r) => s + (r.t.points ?? 0), 0);
  const earned = earnedA + rows.reduce((s, r) => s + r.earned, 0);

  const toggleClock = () =>
    setState((s) =>
      s.startedAt !== null
        ? { ...s, elapsed: s.elapsed + Date.now() - s.startedAt, startedAt: null }
        : { ...s, startedAt: Date.now() },
    );
  const restart = () => {
    if (!window.confirm("Uhr und Teil A zurücksetzen? Dein Code und gelöste Aufgaben bleiben erhalten.")) return;
    setState(emptyState(exam.pairs.length));
    setNow(Date.now());
  };

  return (
    <div className="flex flex-col gap-4">
      <header className="rounded-xl border-2 border-slate-800 bg-slate-900 p-4 text-slate-50 shadow-md dark:border-slate-600">
        <div className="flex items-center justify-between gap-2 text-xs font-bold tracking-widest text-slate-300 uppercase">
          <span>Probeklausur · C# OOP</span>
          <span className="tracking-normal normal-case">
            {exam.minutes} min · {total} Punkte
          </span>
        </div>
        <h1 className="mt-1 text-2xl leading-tight font-extrabold">{lesson.title.replace("Probeklausur ", "")}</h1>
        <div className="mt-3 flex items-center gap-3">
          <div
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-1.5 font-mono text-2xl font-bold tabular-nums",
              over ? "bg-rose-600" : left < 10 * 60_000 ? "bg-amber-500 text-slate-900" : "bg-white/10",
            )}
            aria-live="off"
          >
            <Timer className="size-5" aria-hidden />
            {over ? "Zeit um!" : clock(left)}
          </div>
          <Button size="sm" variant="secondary" onClick={toggleClock}>
            {running ? <Pause aria-hidden /> : <Play aria-hidden />}
            {running ? "Pause" : used > 0 ? "Weiter" : "Start"}
          </Button>
          <Button size="sm" variant="ghost" className="text-slate-300 hover:text-white" onClick={restart} title="Neu beginnen">
            <RotateCcw aria-hidden />
          </Button>
        </div>
        <p className="mt-3 text-xs text-slate-300">
          Wie in der echten Arbeit: keine Hinweise, keine Musterlösung. Faustregel: <b>1 Punkt ≈ 1 Minute.</b> Mit Musterlösung gibt
          eine Aufgabe 0 Punkte.
        </p>
      </header>

      <section className="rounded-xl border bg-card" aria-label="Aufgabenübersicht">
        <div className="flex items-center justify-between border-b px-3 py-2 text-sm">
          <span className="flex items-center gap-1.5 font-semibold">
            <ClipboardList className="size-4" aria-hidden /> Aufgaben
          </span>
          <span className="tabular-nums">
            <b>{earned}</b> / {total} P · Note {grade(earned)}
          </span>
        </div>
        <ul className="divide-y text-sm">
          <li>
            <button
              type="button"
              onClick={() => setShowPartA(true)}
              className={cn("flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-muted/60", showPartA && "bg-muted")}
            >
              <span className="w-8 font-bold">A</span>
              <span className="flex-1">
                Aussagenpaare <span className="text-xs text-muted-foreground">NumProg · alle Themen</span>
              </span>
              <span className="tabular-nums">
                {state.submitted ? `${earnedA}/` : ""}
                {pointsA} P
              </span>
              {state.submitted ? <Check className="size-4 text-emerald-600" aria-label="abgegeben" /> : <span className="size-4" />}
            </button>
          </li>
          {rows.map(({ t, solved, withSolution, earned: e }) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => {
                  setShowPartA(false);
                  onSelect(t.id);
                }}
                className={cn(
                  "flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-muted/60",
                  !showPartA && t.id === task.id && "bg-muted",
                )}
              >
                <span className="w-8 font-bold">B{t.order}</span>
                <span className="flex-1">
                  {t.title} <span className="text-xs text-muted-foreground">{t.examTopic}</span>
                </span>
                <span className="tabular-nums">
                  {solved ? `${e}/` : ""}
                  {t.points} P
                </span>
                {solved ? (
                  withSolution ? (
                    <X className="size-4 text-amber-600" aria-label="mit Musterlösung" />
                  ) : (
                    <Check className="size-4 text-emerald-600" aria-label="gelöst" />
                  )
                ) : (
                  <span className="size-4" />
                )}
              </button>
            </li>
          ))}
        </ul>
        <div className="border-t px-3 py-2">
          <Button variant="ghost" size="sm" className="-ml-2" onClick={onOpenTheory}>
            <BookOpen aria-hidden /> Checkliste und typische Fehler
          </Button>
        </div>
      </section>

      {showPartA ? (
        <PartA
          pairs={exam.pairs}
          pairPoints={exam.pairPoints}
          state={state}
          onAnswer={(i, a) => setState((s) => ({ ...s, answers: s.answers.map((v, j) => (j === i ? a : v)) }))}
          onSubmit={() => setState((s) => ({ ...s, submitted: true }))}
        />
      ) : (
        <>
          <p className="-mb-2 text-xs font-bold tracking-widest text-muted-foreground uppercase">
            Teil B · Aufgabe B{task.order} · {task.points} Punkte · {task.examTopic}
          </p>
          {taskPanel}
        </>
      )}
    </div>
  );
}

function PartA({
  pairs,
  pairPoints,
  state,
  onAnswer,
  onSubmit,
}: {
  pairs: SprintPair[];
  pairPoints: number;
  state: ExamState;
  onAnswer: (i: number, a: number) => void;
  onSubmit: () => void;
}) {
  const open = state.answers.filter((a) => a === null).length;
  return (
    <section className="flex flex-col gap-3" aria-label="Teil A">
      <div className="rounded-xl border bg-muted/30 p-3 text-sm">
        <p className="font-semibold">Teil A · Aussagenpaare ({pairs.length * pairPoints} Punkte)</p>
        <p className="mt-1">
          Kreuzen Sie an: <b>0</b> keine Aussage richtig · <b>1</b> nur A · <b>2</b> nur B · <b>3</b> beide richtig. Je Paar{" "}
          {pairPoints} Punkte. Die Auswertung gibt es erst nach dem Abgeben.
        </p>
      </div>
      {pairs.map((pair, i) => {
        const answer = state.answers[i];
        const right = answer === pair.answer;
        return (
          <article key={i} className="rounded-xl border bg-card p-3">
            <p className="mb-2 text-xs font-bold text-muted-foreground">Paar {i + 1}</p>
            <div className="grid gap-2 text-sm">
              <p>
                <b className="mr-1.5">A</b>
                <InlineCode text={pair.a} />
              </p>
              <p>
                <b className="mr-1.5">B</b>
                <InlineCode text={pair.b} />
              </p>
            </div>
            <div className="mt-3 flex gap-1.5" role="group" aria-label={`Antwort für Paar ${i + 1}`}>
              {[0, 1, 2, 3].map((v) => (
                <button
                  key={v}
                  type="button"
                  disabled={state.submitted}
                  onClick={() => onAnswer(i, v)}
                  title={ANSWER_TEXT[v]}
                  aria-pressed={answer === v}
                  className={cn(
                    "size-10 rounded-lg border-2 text-lg font-extrabold transition",
                    !state.submitted && answer === v && "border-slate-800 bg-slate-800 text-white dark:border-slate-200 dark:bg-slate-200 dark:text-slate-900",
                    !state.submitted && answer !== v && "hover:bg-muted",
                    state.submitted && v === pair.answer && "border-emerald-500 bg-emerald-500 text-white",
                    state.submitted && v === answer && !right && "border-rose-500 bg-rose-500 text-white",
                    state.submitted && v !== pair.answer && v !== answer && "opacity-40",
                  )}
                >
                  {v}
                </button>
              ))}
            </div>
            {state.submitted && (
              <p className={cn("mt-2 text-sm", right ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400")}>
                <b>{right ? `Richtig, +${pairPoints} P.` : `Richtig wäre ${pair.answer} (${ANSWER_TEXT[pair.answer]}).`}</b>{" "}
                <InlineCode text={pair.why} />
              </p>
            )}
          </article>
        );
      })}
      {!state.submitted && (
        <Button
          onClick={() => {
            if (open > 0 && !window.confirm(`Noch ${open} Paar(e) offen. Trotzdem abgeben?`)) return;
            onSubmit();
          }}
        >
          Teil A abgeben und auswerten
        </Button>
      )}
    </section>
  );
}
