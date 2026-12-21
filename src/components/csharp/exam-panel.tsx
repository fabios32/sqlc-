"use client";

import { type ReactNode, useEffect, useState } from "react";
import { ArrowRight, BookOpen, Check, ClipboardList, Pause, Play, RotateCcw, Timer, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ExamPage, ExamQuestion, PublicCSharpLesson, PublicCSharpTask } from "@/lib/csharp-types";
import type { ProgressState } from "@/lib/progress/model";
import { getTaskProgress } from "@/lib/progress/model";
import { cn } from "@/lib/utils";
import { RichText } from "./rich-text";

type Answer = boolean | number | string | string[] | null;

interface ExamState {
  /** Zeitpunkt, seit dem die Uhr läuft (null = angehalten). */
  startedAt: number | null;
  /** Bereits verbrauchte Zeit vor dem letzten Start, in ms. */
  elapsed: number;
  /** Antworten je Frage, Schlüssel „Seite-Frage“. */
  answers: Record<string, Answer>;
  /** Selbstbewertung der Freitextfragen (Anteil 0, 0.5, 1). */
  self: Record<string, number>;
  submitted: boolean;
}

const STORAGE_KEY = "sql-trainer:csharp-exam:v2";
const ANSWER_TEXT = ["keine richtig", "nur A richtig", "nur B richtig", "beide richtig"];

function emptyState(): ExamState {
  return { startedAt: null, elapsed: 0, answers: {}, self: {}, submitted: false };
}

function useExamState() {
  const [state, setState] = useState<ExamState>(emptyState);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setState({ ...emptyState(), ...(JSON.parse(raw) as ExamState) });
    } catch {
      /* ungültiger Speicherstand: neu beginnen */
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, loaded]);
  return [state, setState] as const;
}

const norm = (s: string) =>
  s
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.trim().replace(/\s+/g, " ").replace(/,/g, ".").toLowerCase())
    .filter((l) => l !== "")
    .join("\n");
const normGap = (s: string) => s.replace(/\s+/g, "").replace(/;$/, "");

/** Erreichte Punkte einer Frage (null = Freitext noch nicht selbst bewertet). */
function score(q: ExamQuestion, a: Answer, self: number | undefined): number | null {
  switch (q.kind) {
    case "tf":
    case "mc":
    case "pair":
      return a === q.answer ? q.points : 0;
    case "output":
      return typeof a === "string" && norm(a) === norm(q.answer) ? q.points : 0;
    case "gap": {
      const vals = Array.isArray(a) ? a : [];
      const right = q.gaps.filter((ok, i) => ok.some((o) => normGap(o) === normGap(vals[i] ?? ""))).length;
      return Math.round((q.points * right * 2) / q.gaps.length) / 2;
    }
    case "explain":
      return self === undefined ? null : q.points * self;
  }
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
  const [state, setState] = useExamState();
  /** Angezeigte Seite (Index) oder null = Code-Aufgabe. */
  const [page, setPage] = useState<number | null>(0);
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

  const pageStats = exam.pages.map((p, pi) => {
    const max = p.questions.reduce((s, q) => s + q.points, 0);
    const got = p.questions.reduce((s, q, qi) => s + (score(q, state.answers[`${pi}-${qi}`] ?? null, state.self[`${pi}-${qi}`]) ?? 0), 0);
    return { max, got };
  });
  const openSelf = exam.pages.flatMap((p, pi) => p.questions.map((q, qi) => (q.kind === "explain" && state.self[`${pi}-${qi}`] === undefined ? 1 : 0))).reduce((a: number, b: number) => a + b, 0);
  const rows = lesson.tasks.map((t) => {
    const tp = getTaskProgress(progress, t.id);
    const solved = tp.status === "solved";
    return { t, solved, withSolution: tp.solutionViewed, earned: solved && !tp.solutionViewed ? (t.points ?? 0) : 0 };
  });
  const total = pageStats.reduce((s, p) => s + p.max, 0) + rows.reduce((s, r) => s + (r.t.points ?? 0), 0);
  const earned = (state.submitted ? pageStats.reduce((s, p) => s + p.got, 0) : 0) + rows.reduce((s, r) => s + r.earned, 0);

  const toggleClock = () =>
    setState((s) => (s.startedAt !== null ? { ...s, elapsed: s.elapsed + Date.now() - s.startedAt, startedAt: null } : { ...s, startedAt: Date.now() }));
  const restart = () => {
    if (!window.confirm("Uhr und alle Antworten zurücksetzen? Dein Code und gelöste Code-Aufgaben bleiben erhalten.")) return;
    setState(emptyState());
    setNow(Date.now());
    setPage(0);
  };
  const submit = () => {
    const missing = exam.pages.reduce((n, p, pi) => n + p.questions.filter((_, qi) => state.answers[`${pi}-${qi}`] == null).length, 0);
    if (!window.confirm(missing > 0 ? `Noch ${missing} Frage(n) unbeantwortet. Trotzdem abgeben?` : "Klausur abgeben und auswerten?")) return;
    setState((s) => ({ ...s, submitted: true, startedAt: null, elapsed: s.startedAt !== null ? s.elapsed + Date.now() - s.startedAt : s.elapsed }));
  };
  const setAnswer = (key: string, a: Answer) => setState((s) => ({ ...s, answers: { ...s.answers, [key]: a } }));

  const lastPage = exam.pages.length - 1;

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
          >
            <Timer className="size-5" aria-hidden />
            {over ? "Zeit um!" : clock(left)}
          </div>
          {!state.submitted && (
            <Button size="sm" variant="secondary" onClick={toggleClock}>
              {running ? <Pause aria-hidden /> : <Play aria-hidden />}
              {running ? "Pause" : used > 0 ? "Weiter" : "Start"}
            </Button>
          )}
          <Button size="sm" variant="ghost" className="text-slate-300 hover:text-white" onClick={restart} title="Neu beginnen">
            <RotateCcw aria-hidden />
          </Button>
        </div>
        <p className="mt-3 text-xs text-slate-300">
          Wie in der echten Arbeit: erst alles beantworten, dann abgeben. Faustregel: <b>1 Punkt ≈ 1 Minute.</b> Bei den Code-Aufgaben
          gibt es mit Musterlösung 0 Punkte.
        </p>
      </header>

      <section className="rounded-xl border bg-card" aria-label="Übersicht">
        <div className="flex items-center justify-between border-b px-3 py-2 text-sm">
          <span className="flex items-center gap-1.5 font-semibold">
            <ClipboardList className="size-4" aria-hidden /> Übersicht
          </span>
          <span className="tabular-nums">
            {state.submitted ? (
              <>
                <b>{earned}</b> / {total} P · Note {grade(earned)}
              </>
            ) : (
              "Auswertung nach dem Abgeben"
            )}
          </span>
        </div>
        <ul className="divide-y text-sm">
          {exam.pages.map((p, pi) => (
            <li key={pi}>
              <button
                type="button"
                onClick={() => setPage(pi)}
                className={cn("flex w-full items-center gap-2 px-3 py-1.5 text-left hover:bg-muted/60", page === pi && "bg-muted")}
              >
                <span className="w-14 shrink-0 font-bold">Seite {pi + 1}</span>
                <span className="flex-1">
                  {p.title} <span className="text-xs text-muted-foreground">{p.topic}</span>
                </span>
                <span className="shrink-0 tabular-nums">
                  {state.submitted ? `${pageStats[pi].got}/` : ""}
                  {pageStats[pi].max} P
                </span>
              </button>
            </li>
          ))}
          {rows.map(({ t, solved, withSolution, earned: e }) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => {
                  setPage(null);
                  onSelect(t.id);
                }}
                className={cn("flex w-full items-center gap-2 px-3 py-1.5 text-left hover:bg-muted/60", page === null && t.id === task.id && "bg-muted")}
              >
                <span className="w-14 shrink-0 font-bold">Code {t.order}</span>
                <span className="flex-1">
                  {t.title} <span className="text-xs text-muted-foreground">{t.examTopic}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1 tabular-nums">
                  {solved ? `${e}/` : ""}
                  {t.points} P
                  {solved &&
                    (withSolution ? (
                      <X className="size-4 text-amber-600" aria-label="mit Musterlösung" />
                    ) : (
                      <Check className="size-4 text-emerald-600" aria-label="gelöst" />
                    ))}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between gap-2 border-t px-3 py-2">
          <Button variant="ghost" size="sm" className="-ml-2" onClick={onOpenTheory}>
            <BookOpen aria-hidden /> Ablauf und Notenschlüssel
          </Button>
          {!state.submitted ? (
            <Button size="sm" onClick={submit}>
              Klausur abgeben
            </Button>
          ) : (
            openSelf > 0 && <span className="text-xs text-amber-700 dark:text-amber-400">{openSelf} Freitext-Antwort(en) noch selbst bewerten</span>
          )}
        </div>
      </section>

      {page !== null ? (
        <PageView
          key={page}
          index={page}
          page={exam.pages[page]}
          state={state}
          onAnswer={setAnswer}
          onSelf={(key, v) => setState((s) => ({ ...s, self: { ...s.self, [key]: v } }))}
          onNext={
            page < lastPage
              ? () => setPage(page + 1)
              : () => {
                  setPage(null);
                  onSelect(lesson.tasks[0].id);
                }
          }
          nextLabel={page < lastPage ? `Weiter zu Seite ${page + 2}` : "Weiter zu den Code-Aufgaben"}
        />
      ) : (
        <>
          <p className="-mb-2 text-xs font-bold tracking-widest text-muted-foreground uppercase">
            Code-Aufgabe {task.order} · {task.points} Punkte · {task.examTopic}
          </p>
          {taskPanel}
        </>
      )}
    </div>
  );
}

function PageView({
  index,
  page,
  state,
  onAnswer,
  onSelf,
  onNext,
  nextLabel,
}: {
  index: number;
  page: ExamPage;
  state: ExamState;
  onAnswer: (key: string, a: Answer) => void;
  onSelf: (key: string, v: number) => void;
  onNext: () => void;
  nextLabel: string;
}) {
  return (
    <section className="flex flex-col gap-3" aria-label={`Seite ${index + 1}`}>
      <div>
        <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
          Seite {index + 1} · {page.topic}
        </p>
        <h2 className="text-xl font-bold">{page.title}</h2>
      </div>
      {page.intro && <RichText text={page.intro} />}
      {page.questions.map((q, qi) => {
        const key = `${index}-${qi}`;
        return (
          <Question
            key={key}
            n={qi + 1}
            q={q}
            answer={state.answers[key] ?? null}
            self={state.self[key]}
            submitted={state.submitted}
            onAnswer={(a) => onAnswer(key, a)}
            onSelf={(v) => onSelf(key, v)}
          />
        );
      })}
      <Button variant="outline" className="self-end" onClick={onNext}>
        {nextLabel} <ArrowRight aria-hidden />
      </Button>
    </section>
  );
}

const choiceClass = (selected: boolean, submitted: boolean, correct: boolean) =>
  cn(
    "rounded-lg border-2 px-3 py-1.5 text-left text-sm transition",
    !submitted && selected && "border-slate-800 bg-slate-800 text-white dark:border-slate-200 dark:bg-slate-200 dark:text-slate-900",
    !submitted && !selected && "hover:bg-muted",
    submitted && correct && "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40",
    submitted && selected && !correct && "border-rose-500 bg-rose-50 dark:bg-rose-950/40",
    submitted && !selected && !correct && "opacity-50",
  );

function Question({
  n,
  q,
  answer,
  self,
  submitted,
  onAnswer,
  onSelf,
}: {
  n: number;
  q: ExamQuestion;
  answer: Answer;
  self: number | undefined;
  submitted: boolean;
  onAnswer: (a: Answer) => void;
  onSelf: (v: number) => void;
}) {
  const got = score(q, answer, self);
  const kindLabel = { tf: "Richtig oder falsch?", mc: "Eine Antwort ist richtig", pair: "Aussagenpaar", output: "Ausgabe", gap: "Lückentext", explain: "Erklären" }[q.kind];
  return (
    <article className="rounded-xl border bg-card p-3">
      <p className="mb-2 flex justify-between text-xs font-bold text-muted-foreground">
        <span>
          Frage {n} · {kindLabel}
        </span>
        <span className="tabular-nums">
          {submitted && got !== null ? `${got}/` : ""}
          {q.points} P
        </span>
      </p>

      {q.kind === "pair" ? (
        <div className="grid gap-2 text-sm">
          <div className="flex gap-1.5">
            <b>A</b> <RichText text={q.a} />
          </div>
          <div className="flex gap-1.5">
            <b>B</b> <RichText text={q.b} />
          </div>
        </div>
      ) : (
        <div className="text-sm">
          <RichText text={q.text} />
        </div>
      )}

      <div className="mt-3">
        {q.kind === "tf" && (
          <div className="flex gap-2">
            {[true, false].map((v) => (
              <button key={String(v)} type="button" disabled={submitted} onClick={() => onAnswer(v)} className={choiceClass(answer === v, submitted, q.answer === v)}>
                {v ? "Richtig" : "Falsch"}
              </button>
            ))}
          </div>
        )}
        {q.kind === "mc" && (
          <div className="flex flex-col gap-1.5">
            {q.options.map((o, i) => (
              <button key={i} type="button" disabled={submitted} onClick={() => onAnswer(i)} className={choiceClass(answer === i, submitted, q.answer === i)}>
                <span className="mr-2 font-bold">{String.fromCharCode(97 + i)})</span>
                <RichInline text={o} />
              </button>
            ))}
          </div>
        )}
        {q.kind === "pair" && (
          <div className="flex gap-1.5">
            {[0, 1, 2, 3].map((v) => (
              <button
                key={v}
                type="button"
                disabled={submitted}
                onClick={() => onAnswer(v)}
                title={ANSWER_TEXT[v]}
                className={cn(choiceClass(answer === v, submitted, q.answer === v), "size-10 px-0 text-center text-lg font-extrabold")}
              >
                {v}
              </button>
            ))}
          </div>
        )}
        {q.kind === "output" && (
          <textarea
            value={typeof answer === "string" ? answer : ""}
            onChange={(e) => onAnswer(e.target.value)}
            disabled={submitted}
            rows={3}
            placeholder="Ausgabe Zeile für Zeile"
            className="w-full rounded-lg border bg-background p-2 font-mono text-sm"
            aria-label={`Ausgabe zu Frage ${n}`}
          />
        )}
        {q.kind === "gap" && (
          <div className="flex flex-wrap gap-2">
            {q.gaps.map((ok, i) => {
              const vals = Array.isArray(answer) ? answer : [];
              const right = ok.some((o) => normGap(o) === normGap(vals[i] ?? ""));
              return (
                <label key={i} className="flex items-center gap-1.5 text-sm">
                  <b>[{i + 1}]</b>
                  <input
                    value={vals[i] ?? ""}
                    disabled={submitted}
                    onChange={(e) => {
                      const next = q.gaps.map((_, j) => vals[j] ?? "");
                      next[i] = e.target.value;
                      onAnswer(next);
                    }}
                    className={cn(
                      "w-32 rounded-lg border bg-background px-2 py-1 font-mono",
                      submitted && (right ? "border-emerald-500" : "border-rose-500"),
                    )}
                  />
                </label>
              );
            })}
          </div>
        )}
        {q.kind === "explain" && (
          <textarea
            value={typeof answer === "string" ? answer : ""}
            onChange={(e) => onAnswer(e.target.value)}
            disabled={submitted}
            rows={4}
            placeholder="Ihre Antwort in eigenen Worten"
            className="w-full rounded-lg border bg-background p-2 text-sm"
            aria-label={`Antwort zu Frage ${n}`}
          />
        )}
      </div>

      {submitted && q.kind !== "explain" && (
        <div className={cn("mt-2 text-sm", got === q.points ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400")}>
          <b>
            {got === q.points
              ? "Richtig."
              : q.kind === "tf"
                ? `Richtig wäre: ${q.answer ? "Richtig" : "Falsch"}.`
                : q.kind === "mc"
                  ? `Richtig wäre ${String.fromCharCode(97 + q.answer)}).`
                  : q.kind === "pair"
                    ? `Richtig wäre ${q.answer} (${ANSWER_TEXT[q.answer]}).`
                    : q.kind === "gap"
                      ? `Lösung: ${q.gaps.map((g, i) => `[${i + 1}] ${g[0]}`).join(" · ")}.`
                      : "Richtige Ausgabe:"}
          </b>
          {q.kind === "output" && got !== q.points && <pre className="my-1 rounded bg-muted p-2 font-mono text-xs text-foreground">{q.answer}</pre>}{" "}
          <RichInline text={q.why} />
        </div>
      )}
      {submitted && q.kind === "explain" && (
        <div className="mt-2 rounded-lg border border-emerald-300 bg-emerald-50/60 p-2 text-sm dark:border-emerald-800 dark:bg-emerald-950/30">
          <p className="font-semibold">Musterantwort</p>
          <p className="whitespace-pre-line">{q.model}</p>
          <p className="mt-2 text-xs font-semibold">Vergleichen Sie und bewerten Sie sich selbst:</p>
          <div className="mt-1 flex gap-1.5">
            {[
              [1, "Alles drin"],
              [0.5, "Teilweise"],
              [0, "Falsch / leer"],
            ].map(([v, label]) => (
              <button
                key={label}
                type="button"
                onClick={() => onSelf(v as number)}
                className={cn("rounded-lg border px-2 py-1 text-xs", self === v && "border-slate-800 bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900")}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

/** Einzeiliger Text mit `Code` und **fett** (ohne Absätze). */
function RichInline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 1 ? (
          <code key={i} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]">
            {part.slice(1, -1)}
          </code>
        ) : part.startsWith("**") && part.endsWith("**") && part.length > 3 ? (
          <strong key={i}>{part.slice(2, -2)}</strong>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}
