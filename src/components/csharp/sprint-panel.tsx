"use client";

import { type ReactNode, useEffect, useState } from "react";
import { AlertTriangle, ArrowRight, BookOpen, Check, Coffee, Code2, Download, Lightbulb, Loader2, Swords, Timer, Trophy, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PublicCSharpLesson, PublicCSharpTask, SprintCard, SprintPair } from "@/lib/csharp-types";
import type { ProgressState } from "@/lib/progress/model";
import { getTaskProgress } from "@/lib/progress/model";
import { cn } from "@/lib/utils";
import { RichText } from "./rich-text";

type Step = "read" | "quiz" | "code";

interface LevelState {
  step: Step;
  /** Wie viele Lesekarten schon aufgedeckt sind. */
  cards: number;
  /** Antwort je Aussagenpaar (null = noch offen). */
  answers: (number | null)[];
}

const STORAGE_KEY = "sql-trainer:csharp-sprint:v1";
/** Nach diesen Levels ist eine Pause eingeplant. */
const PAUSE_AFTER = new Set([3, 6]);

function loadStates(): Record<string, LevelState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, LevelState>) : {};
  } catch {
    return {};
  }
}

/** Fortschritt innerhalb der Levels (Schritt, Karten, Mini-Boss) – nur im Browser gespeichert. */
function useLevelStates() {
  const [states, setStates] = useState<Record<string, LevelState>>({});
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStates(loadStates());
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(states));
  }, [states, loaded]);
  return [states, setStates] as const;
}

const cardStyle: Record<SprintCard["kind"], { box: string; icon: ReactNode; label: string }> = {
  read: {
    box: "border-violet-300 bg-violet-50/70 dark:border-violet-800 dark:bg-violet-950/30",
    icon: <BookOpen className="size-4 text-violet-600 dark:text-violet-300" aria-hidden />,
    label: "Lesen",
  },
  tip: {
    box: "border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30",
    icon: <Lightbulb className="size-4 text-emerald-600 dark:text-emerald-300" aria-hidden />,
    label: "Tipp",
  },
  trap: {
    box: "border-rose-300 bg-rose-50/70 dark:border-rose-800 dark:bg-rose-950/30",
    icon: <AlertTriangle className="size-4 text-rose-600 dark:text-rose-300" aria-hidden />,
    label: "Falle",
  },
};

const ANSWER_TEXT = ["keine richtig", "nur A richtig", "nur B richtig", "beide richtig"];

interface Props {
  lesson: PublicCSharpLesson;
  task: PublicCSharpTask;
  progress: ProgressState;
  onSelect: (taskId: string) => void;
  onOpenTheory: () => void;
  /** Lädt die Musterlösung eines Levels (als Startstand für das aktuelle Level). */
  fetchSolution: (taskId: string) => Promise<string>;
  onInsert: (code: string) => void;
  /** Aufgabenpanel mit Anforderungen, Hinweisen und Musterlösung (Schritt „Coden“). */
  taskPanel: ReactNode;
}

export function SprintPanel({ lesson, task, progress, onSelect, onOpenTheory, fetchSolution, onInsert, taskPanel }: Props) {
  const [states, setStates] = useLevelStates();
  const [loadingStart, setLoadingStart] = useState(false);
  const sprint = task.sprint!;
  const levels = lesson.tasks;
  const total = levels.length;
  const state: LevelState = states[task.id] ?? { step: "read", cards: 1, answers: sprint.quiz.map(() => null) };
  const solved = getTaskProgress(progress, task.id).status === "solved";
  const solvedCount = levels.filter((t) => getTaskProgress(progress, t.id).status === "solved").length;
  const quizCorrect = levels.reduce(
    (sum, t) => sum + (states[t.id]?.answers ?? []).filter((a, i) => a !== null && a === t.sprint?.quiz[i]?.answer).length,
    0,
  );
  const xp = solvedCount * 100 + quizCorrect * 20;
  const next = levels[levels.findIndex((t) => t.id === task.id) + 1];
  const fromOrder = sprint.continueFrom ?? task.order - 1;
  const source = sprint.continues ? levels.find((t) => t.order === fromOrder) : undefined;
  const sourceSolved = source ? getTaskProgress(progress, source.id).status === "solved" : true;

  const update = (patch: Partial<LevelState>) => setStates((s) => ({ ...s, [task.id]: { ...state, ...patch } }));

  async function loadSourceSolution() {
    if (!source) return;
    if (!window.confirm(`Den Musterstand von Level ${source.order} in den Editor laden? Dein Code in diesem Level wird ersetzt (rückgängig mit Strg+Z).`))
      return;
    setLoadingStart(true);
    try {
      onInsert(await fetchSolution(source.id));
    } finally {
      setLoadingStart(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Kopf mit Fortschritt */}
      <header className="overflow-hidden rounded-xl bg-gradient-to-br from-violet-600 via-fuchsia-600 to-orange-500 p-4 text-white shadow-md">
        <div className="flex items-center justify-between gap-2 text-xs font-bold tracking-widest uppercase">
          <span>Prüfungs-Sprint</span>
          <span className="flex items-center gap-3 tracking-normal normal-case">
            <span className="flex items-center gap-1">
              <Timer className="size-3.5" aria-hidden /> ca. {sprint.minutes} min
            </span>
            <span className="rounded-full bg-white/20 px-2 py-0.5 tabular-nums">{xp} XP</span>
          </span>
        </div>
        <p className="mt-2 text-sm font-medium opacity-90">
          Level {task.order} von {total}
        </p>
        <h1 className="text-2xl leading-tight font-extrabold text-balance">{task.title}</h1>
        <ol className="mt-3 flex items-center" aria-label="Level">
          {levels.map((t, i) => {
            const done = getTaskProgress(progress, t.id).status === "solved";
            const current = t.id === task.id;
            return (
              <li key={t.id} className="flex flex-1 items-center last:flex-none">
                <button
                  type="button"
                  onClick={() => onSelect(t.id)}
                  title={`Level ${t.order}: ${t.title}`}
                  aria-current={current ? "step" : undefined}
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition",
                    done ? "bg-white text-violet-700" : "bg-white/20 text-white hover:bg-white/35",
                    current && "ring-3 ring-yellow-300",
                  )}
                >
                  {done ? <Check className="size-4" aria-hidden /> : t.order}
                  <span className="sr-only">{done ? " (geschafft)" : ""}</span>
                </button>
                {i < levels.length - 1 && <span className={cn("mx-0.5 h-1 flex-1 rounded", done ? "bg-white" : "bg-white/25")} />}
              </li>
            );
          })}
        </ol>
      </header>

      {/* Schritte */}
      <div role="tablist" aria-label="Schritte" className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1">
        {(
          [
            ["read", "1 · Lesen", BookOpen],
            ["quiz", "2 · Mini-Boss", Swords],
            ["code", "3 · Coden", Code2],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={state.step === id}
            onClick={() => update({ step: id })}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold transition",
              state.step === id ? "bg-background text-violet-700 shadow-sm dark:text-violet-300" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden /> {label}
          </button>
        ))}
      </div>

      {state.step === "read" && (
        <section aria-label="Lesen" className="flex flex-col gap-3">
          {sprint.cards.slice(0, Math.max(1, state.cards)).map((c, i) => (
            <article key={i} className={cn("animate-in rounded-xl border-l-4 p-4 duration-300 fade-in slide-in-from-bottom-2", cardStyle[c.kind].box)}>
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold tracking-wide uppercase opacity-80">
                {cardStyle[c.kind].icon} {cardStyle[c.kind].label} · {i + 1}/{sprint.cards.length}
              </p>
              <h2 className="mb-2 text-base font-bold">{c.title}</h2>
              <div className="text-[0.95rem]">
                <RichText text={c.md} />
              </div>
            </article>
          ))}
          {state.cards < sprint.cards.length ? (
            <Button className="self-start" onClick={() => update({ cards: state.cards + 1 })}>
              Nächste Karte <ArrowRight aria-hidden />
            </Button>
          ) : (
            <Button className="self-start bg-violet-600 text-white hover:bg-violet-700" onClick={() => update({ step: "quiz" })}>
              <Swords aria-hidden /> Verstanden – auf zum Mini-Boss
            </Button>
          )}
          <button type="button" onClick={onOpenTheory} className="self-start text-xs text-muted-foreground underline-offset-2 hover:underline">
            So funktioniert der Sprint
          </button>
        </section>
      )}

      {state.step === "quiz" && (
        <section aria-label="Mini-Boss" className="flex flex-col gap-3">
          <div className="rounded-xl border-2 border-dashed border-orange-400 p-3 text-sm">
            <p className="font-bold text-orange-600 dark:text-orange-400">👾 Mini-Boss: Aussagenpaare wie in der Arbeit</p>
            <p className="mt-1 text-muted-foreground">
              Wähle <b>0</b> = keine richtig, <b>1</b> = nur A, <b>2</b> = nur B, <b>3</b> = beide. In der Arbeit gibt Falsches Minuspunkte – hier nur
              eine Erklärung.
            </p>
          </div>
          {sprint.quiz.map((q, i) => (
            <QuizPair
              key={i}
              n={i + 1}
              pair={q}
              answer={state.answers[i] ?? null}
              onAnswer={(a) => {
                const answers = [...state.answers];
                answers[i] = a;
                update({ answers });
              }}
            />
          ))}
          {state.answers.every((a) => a !== null) && (
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold">
                {state.answers.filter((a, i) => a === sprint.quiz[i].answer).length} von {sprint.quiz.length} richtig
              </p>
              <Button className="bg-violet-600 text-white hover:bg-violet-700" onClick={() => update({ step: "code" })}>
                <Code2 aria-hidden /> Weiter zum Coden
              </Button>
              <Button variant="ghost" size="sm" onClick={() => update({ answers: sprint.quiz.map(() => null) })}>
                Nochmal
              </Button>
            </div>
          )}
        </section>
      )}

      {state.step === "code" && (
        <section aria-label="Coden" className="flex flex-col gap-3">
          {sprint.startWithGiven && (
            <p className="rounded-lg bg-muted/60 p-3 text-sm">
              <Code2 className="mr-1 inline size-4" aria-hidden /> Der fehlerhafte Code steht schon im Editor rechts.
            </p>
          )}
          {source && (
            <div className="rounded-lg bg-muted/60 p-3 text-sm">
              {sourceSolved ? (
                <p>
                  <Code2 className="mr-1 inline size-4" aria-hidden /> Im Editor steht <b>dein Code aus Level {source.order}</b>. Bau ihn weiter aus.
                </p>
              ) : (
                <p>
                  Level {source.order} ist noch nicht gelöst. Du kannst mit deinem Stand weitermachen oder den Musterstand laden.
                </p>
              )}
              <Button className="mt-2" size="sm" variant="outline" onClick={loadSourceSolution} disabled={loadingStart}>
                {loadingStart ? <Loader2 className="animate-spin" aria-hidden /> : <Download aria-hidden />}
                Musterstand von Level {source.order} laden
              </Button>
            </div>
          )}
          {solved && (
            <div className="animate-in rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 p-4 text-white shadow-md duration-300 zoom-in-95">
              <p className="flex items-center gap-2 text-lg font-extrabold">
                <Trophy className="size-5" aria-hidden /> Level {task.order} geschafft! +100 XP
              </p>
              {PAUSE_AFTER.has(task.order) && (
                <p className="mt-2 flex items-start gap-2 text-sm">
                  <Coffee className="mt-0.5 size-4 shrink-0" aria-hidden />
                  Zeit für 10 Minuten Pause: aufstehen, Wasser trinken, kurz raus. Kein Handy-Scrollen!
                </p>
              )}
              {next ? (
                <Button className="mt-3 bg-white text-emerald-700 hover:bg-white/90" onClick={() => onSelect(next.id)}>
                  Weiter zu Level {next.order}: {next.title} <ArrowRight aria-hidden />
                </Button>
              ) : (
                <p className="mt-2 text-sm">
                  Alle {total} Level durch – du hast die komplette Spielfigur gebaut. Jetzt ab ins Bett: Im Schlaf speichert dein Gehirn das Gelernte. 🏆
                </p>
              )}
            </div>
          )}
          {taskPanel}
        </section>
      )}
    </div>
  );
}

function QuizPair({ n, pair, answer, onAnswer }: { n: number; pair: SprintPair; answer: number | null; onAnswer: (a: number) => void }) {
  const answered = answer !== null;
  const right = answer === pair.answer;
  return (
    <article className="rounded-xl border bg-card p-3">
      <p className="mb-2 text-xs font-bold text-muted-foreground">Paar {n}</p>
      <div className="grid gap-2 text-sm">
        <p>
          <span className="mr-1.5 inline-flex size-5 items-center justify-center rounded bg-violet-100 text-xs font-bold text-violet-700 dark:bg-violet-900 dark:text-violet-200">
            A
          </span>
          <InlineCode text={pair.a} />
        </p>
        <p>
          <span className="mr-1.5 inline-flex size-5 items-center justify-center rounded bg-orange-100 text-xs font-bold text-orange-700 dark:bg-orange-900 dark:text-orange-200">
            B
          </span>
          <InlineCode text={pair.b} />
        </p>
      </div>
      <div className="mt-3 flex gap-1.5" role="group" aria-label={`Antwort für Paar ${n}`}>
        {[0, 1, 2, 3].map((v) => (
          <button
            key={v}
            type="button"
            disabled={answered}
            onClick={() => onAnswer(v)}
            title={ANSWER_TEXT[v]}
            className={cn(
              "size-10 rounded-lg border-2 text-lg font-extrabold transition",
              !answered && "hover:border-violet-500 hover:bg-violet-50 dark:hover:bg-violet-950",
              answered && v === pair.answer && "border-emerald-500 bg-emerald-500 text-white",
              answered && v === answer && !right && "border-rose-500 bg-rose-500 text-white",
              answered && v !== pair.answer && v !== answer && "opacity-40",
            )}
          >
            {v}
          </button>
        ))}
      </div>
      {answered && (
        <p className={cn("mt-2 flex items-start gap-1.5 text-sm", right ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400")}>
          {right ? <Check className="mt-0.5 size-4 shrink-0" aria-hidden /> : <X className="mt-0.5 size-4 shrink-0" aria-hidden />}
          <span>
            <b>{right ? "Richtig! +20 XP" : `Richtig wäre ${pair.answer} (${ANSWER_TEXT[pair.answer]}).`}</b> {pair.why}
          </span>
        </p>
      )}
    </article>
  );
}

/** Kurzer Text mit `Code`-Stellen. */
export function InlineCode({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/g).map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 1 ? (
          <code key={i} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]">
            {part.slice(1, -1)}
          </code>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}
