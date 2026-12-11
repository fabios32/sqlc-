"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Calculator as CalculatorIcon, CheckCheck, Columns2, Eraser, Keyboard } from "lucide-react";
import { toast } from "sonner";
import { AppHeader, StatusBar } from "@/components/layout/app-chrome";
import { LessonSidebar, type SidebarLesson } from "@/components/trainer/lesson-sidebar";
import { TaskPanel } from "@/components/trainer/task-panel";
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
import { useProgress } from "@/hooks/use-progress";
import { type Answers, checkTask, type PartResult, solutionInput, solutionText } from "@/lib/math/check";
import { theoryId } from "@/lib/math/lessons";
import { MATH_SUBJECT, type TrainerSubject } from "@/lib/math/subject";
import { type MathTask, PART_LETTERS } from "@/lib/math/types";
import { getTaskProgress, lessonStats } from "@/lib/progress/model";
import { MathPartCard } from "./math-part";
import { MathText } from "./math-text";
import { Figure } from "./figures";
import { Plot } from "./plot";
import { Calculator } from "./calculator";
import { SplitHandle, TheorySplitPanel } from "./theory-split";
import { TheoryView } from "./theory-view";

export const mathHintTitles = ["Tipp", "Ansatz", "Rechenweg"];

function parseAnswers(raw: string | null): Answers {
  if (!raw) return {};
  try {
    const v = JSON.parse(raw);
    return v && typeof v === "object" ? (v as Answers) : {};
  } catch {
    return {};
  }
}

const sameAnswer = (a: string | number | undefined, b: string | number | undefined) =>
  typeof a === "string" && typeof b === "string" ? a.trim() === b.trim() : a === b;

/**
 * Trainer für Rechenaufgaben mit Erklärseiten. Wird für Mathe und Elektrotechnik genutzt;
 * was sich unterscheidet (Lektionen, Speicher, Texte, Eingabehilfen), steht im Fach-Objekt.
 */
const SPLIT_KEY = "sql-trainer:theory-split";
const SPLIT_W_KEY = "sql-trainer:theory-split-width";

export function MathTrainerApp({ subject = MATH_SUBJECT }: { subject?: TrainerSubject }) {
  const { lessons: mathLessons, keys: KEYS } = subject;
  const allMathTasks = useMemo(() => mathLessons.flatMap((l) => l.tasks), [mathLessons]);
  const { progress, loaded, actions, resetAll } = useProgress(undefined, subject.storageKey);
  const [activeId, setActiveId] = useState(theoryId(mathLessons[0].id));
  const [drafts, setDrafts] = useState<Record<string, Answers>>({});
  /** Antworten und Ergebnis der letzten Prüfung je Aufgabe. */
  const [checked, setChecked] = useState<Record<string, { answers: Answers; results: PartResult[] }>>({});
  const [navOpen, setNavOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  // Erklärung daneben (Splitscreen): offen/zu und Breite bleiben über Aufgaben und Besuche erhalten
  const [splitOpen, setSplitOpenState] = useState(() => typeof window !== "undefined" && localStorage.getItem(SPLIT_KEY) === "1");
  const [splitWidth, setSplitWidthState] = useState(() => {
    const w = typeof window !== "undefined" ? Number(localStorage.getItem(SPLIT_W_KEY)) : 0;
    return w >= 320 ? w : 520;
  });
  const setSplitOpen = useCallback((open: boolean) => {
    setSplitOpenState(open);
    localStorage.setItem(SPLIT_KEY, open ? "1" : "0");
  }, []);
  const setSplitWidth = useCallback((w: number) => {
    setSplitWidthState(w);
    localStorage.setItem(SPLIT_W_KEY, String(Math.round(w)));
  }, []);
  const lastInput = useRef<HTMLInputElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);

  const task: MathTask | undefined = allMathTasks.find((t) => t.id === activeId);
  const lesson = mathLessons.find((l) => (task ? l.id === task.lessonId : theoryId(l.id) === activeId)) ?? mathLessons[0];
  const taskProgress = getTaskProgress(progress, task?.id ?? "");
  const answers: Answers = useMemo(
    () => (task ? (drafts[task.id] ?? parseAnswers(taskProgress.lastSql)) : {}),
    [task, drafts, taskProgress.lastSql],
  );

  useEffect(() => {
    if (!loaded || mounted) return;
    const last = progress.lastTaskId;
    const valid = last && (allMathTasks.some((t) => t.id === last) || mathLessons.some((l) => theoryId(l.id) === last));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (valid) setActiveId(last);
    setMounted(true);
  }, [loaded, mounted, progress.lastTaskId, allMathTasks, mathLessons]);

  // Bearbeitungszeit messen (nur für Aufgaben)
  useEffect(() => {
    if (!loaded || !task) return;
    const id = task.id;
    let since = document.visibilityState === "visible" ? Date.now() : null;
    const flush = () => {
      if (since !== null) {
        actions.addTime(id, Date.now() - since);
        since = document.visibilityState === "visible" ? Date.now() : null;
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") since ??= Date.now();
      else flush();
    };
    const timer = setInterval(flush, 15_000);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      flush();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
    };
  }, [task, loaded, actions]);

  // Antworten verzögert speichern
  useEffect(() => {
    if (!task) return;
    const draft = drafts[task.id];
    if (draft === undefined) return;
    const timer = setTimeout(() => actions.saveSql(task.id, JSON.stringify(draft)), 600);
    return () => clearTimeout(timer);
  }, [drafts, task, actions]);

  const select = useCallback(
    (id: string) => {
      setActiveId(id);
      actions.setLastTask(id);
      setNavOpen(false);
      lastInput.current = null;
      mainRef.current?.scrollTo({ top: 0 });
    },
    [actions],
  );

  const setAnswer = (index: number, value: string | number) => {
    if (!task) return;
    setDrafts((d) => ({ ...d, [task.id]: { ...answers, [index]: value } }));
  };

  /** Ergebnis der letzten Prüfung – nach dem Neuladen aus den gespeicherten Antworten rekonstruiert. */
  const lastCheck = useMemo(() => {
    if (!task) return null;
    if (checked[task.id]) return checked[task.id];
    if (taskProgress.attempts > 0 && taskProgress.lastSql) {
      const saved = parseAnswers(taskProgress.lastSql);
      return { answers: saved, results: checkTask(task, saved).results };
    }
    return null;
  }, [task, checked, taskProgress.attempts, taskProgress.lastSql]);

  const check = useCallback(() => {
    if (!task) return;
    const { results, correct } = checkTask(task, answers);
    setChecked((c) => ({ ...c, [task.id]: { answers: { ...answers }, results } }));
    actions.recordAttempt(task.id, JSON.stringify(answers), correct);
    const right = results.filter((r) => r.status === "correct").length;
    if (correct) toast.success(`${lesson.label}, Aufgabe ${task.order} gelöst!`);
    else if (results.every((r) => r.status === "empty")) toast("Noch keine Antwort eingegeben.");
    else toast(`${right} von ${results.length} Teilaufgaben richtig.`);
  }, [task, answers, actions, lesson.label]);

  const insertKey = (text: string) => {
    const el = lastInput.current;
    if (!el || !task) return;
    const index = Number(el.id.replace("part-", ""));
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    const next = el.value.slice(0, start) + text + el.value.slice(end);
    setAnswer(index, next);
    // Cursor hinter das Eingefügte bzw. in die Klammern setzen
    const caret = start + (text.endsWith("()") ? text.length - 1 : text.endsWith("; )") ? text.length - 1 : text.length);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(caret, caret);
    });
  };

  const sidebarLessons: SidebarLesson[] = mathLessons.map((l) => ({ ...l, theoryId: theoryId(l.id) }));
  const totalStats = lessonStats(
    progress,
    allMathTasks.map((t) => t.id),
  );
  const nextTask = task ? allMathTasks[allMathTasks.findIndex((t) => t.id === task.id) + 1] : undefined;
  const results = task?.parts.map((p, i) => (lastCheck && sameAnswer(lastCheck.answers[i], answers[i]) ? lastCheck.results[i] : null)) ?? [];
  const partsRight = results.filter((r) => r?.status === "correct").length;
  const hasTextParts = task?.parts.some((p) => p.kind === "number" || p.kind === "set" || p.kind === "expr");

  // Taschenrechner nur bei Aufgaben, in denen gerechnet wird (nicht bei reinen Auswahl- oder Zeichenaufgaben)
  const canCalc = mounted && !!task && task.parts.some((p) => p.kind === "number" || p.kind === "set" || p.kind === "expr");

  const sidebar = <LessonSidebar lessons={sidebarLessons} progress={progress} activeTaskId={activeId} onSelect={select} />;

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <AppHeader
        area={subject.area}
        solved={totalStats.solved}
        total={totalStats.total}
        navOpen={navOpen}
        onToggleNav={() => setNavOpen((o) => !o)}
        onReset={() => setResetOpen(true)}
        resetLabel={`${subject.name}-Fortschritt zurücksetzen`}
        actions={
          canCalc && (
            <Button
              variant={calcOpen ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setCalcOpen((o) => !o)}
              aria-pressed={calcOpen}
              aria-label={calcOpen ? "Taschenrechner schließen" : "Taschenrechner öffnen"}
              title="Taschenrechner"
            >
              <CalculatorIcon aria-hidden /> <span className="hidden sm:inline">Rechner</span>
            </Button>
          )
        }
      />
      {canCalc && calcOpen && <Calculator onClose={() => setCalcOpen(false)} />}

      <div className="relative flex min-h-0 flex-1">
        <aside className="relative hidden w-80 shrink-0 overflow-y-auto border-r bg-sidebar lg:block">{sidebar}</aside>
        {navOpen && (
          <div id="mobile-nav" className="absolute inset-0 z-30 flex lg:hidden">
            <div className="relative w-80 max-w-[85vw] overflow-y-auto border-r bg-sidebar shadow-xl">{sidebar}</div>
            <button type="button" className="flex-1 bg-black/30" aria-label="Aufgabenliste schließen" onClick={() => setNavOpen(false)} />
          </div>
        )}

        <div className="flex min-h-0 min-w-0 flex-1 flex-col md:flex-row">
        <main ref={mainRef} className="min-h-0 min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-3xl p-4 pb-16 sm:p-6">
            {!mounted ? null : !task ? (
              <TheoryView lesson={lesson} onStart={() => select(lesson.tasks[0].id)} />
            ) : (
              <>
                <TaskPanel
                  key={task.id}
                  lessonLabel={`${lesson.label} · ${lesson.title}`}
                  lessonTaskCount={lesson.tasks.length}
                  task={task}
                  taskProgress={taskProgress}
                  hintTitles={mathHintTitles}
                  fetchHint={async (_id, level) => task.hints[level - 1]}
                  fetchSolution={async () => ""}
                  solutionNote={subject.solutionNote}
                  onHint={(level, text) => actions.revealHint(task.id, level, text)}
                  onSolutionViewed={() => actions.viewSolution(task.id)}
                  insertLabel="Lösungen eintragen"
                  onInsertSolution={() =>
                    setDrafts((d) => ({ ...d, [task.id]: Object.fromEntries(task.parts.map((p, i) => [i, solutionInput(p)])) }))
                  }
                  renderSolution={() => (
                    <ol className="flex flex-col gap-2">
                      {task.parts.map((p, i) => (
                        <li key={i} className="flex gap-2 text-sm">
                          <span className="font-mono font-semibold text-muted-foreground">{PART_LETTERS[i]})</span>
                          <div className="min-w-0 flex-1">
                            {p.kind === "choice" ? (
                              <MathText md={p.options[p.answer]} className="font-medium" />
                            ) : (
                              <p className="font-mono">{solutionText(p)}</p>
                            )}
                            <MathText md={p.explain} className="mt-1 text-muted-foreground" />
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}
                >
                  <MathText md={task.intro} />
                  {task.plot && <Plot spec={task.plot} />}
                  {task.figure && <Figure spec={task.figure} />}

                  {hasTextParts && (
                    <div className="sticky top-0 z-10 -mx-1 flex flex-wrap items-center gap-1 rounded-md border bg-chrome/95 p-1 backdrop-blur" role="toolbar" aria-label="Eingabehilfen">
                      <Keyboard className="mx-1 size-4 text-muted-foreground" aria-hidden />
                      {KEYS.map(([label, insert, title]) => (
                        <button
                          key={label}
                          type="button"
                          title={title}
                          aria-label={title}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => insertKey(insert)}
                          className="h-7 min-w-8 rounded border bg-background px-1.5 font-mono text-xs hover:bg-muted"
                        >
                          {label}
                        </button>
                      ))}
                      <span className="ml-auto hidden px-1 text-[11px] text-muted-foreground md:inline">Komma oder Punkt · Enter prüft</span>
                    </div>
                  )}

                  <ol className="flex flex-col gap-2" aria-label="Teilaufgaben">
                    {task.parts.map((p, i) => (
                      <MathPartCard
                        key={`${task.id}-${i}`}
                        part={p}
                        index={i}
                        value={answers[i]}
                        onChange={(v) => setAnswer(i, v)}
                        result={results[i]}
                        onFocusInput={(el) => (lastInput.current = el)}
                        onSubmit={check}
                        revealExplain={taskProgress.solutionViewed}
                      />
                    ))}
                  </ol>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button onClick={check} className="bg-emerald-600 text-white hover:bg-emerald-700">
                      <CheckCheck aria-hidden /> Antworten prüfen
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setDrafts((d) => ({ ...d, [task.id]: {} }))} title="Alle Eingaben dieser Aufgabe löschen">
                      <Eraser aria-hidden /> Leeren
                    </Button>
                    <Button
                      variant={splitOpen ? "secondary" : "ghost"}
                      size="sm"
                      onClick={() => setSplitOpen(!splitOpen)}
                      aria-pressed={splitOpen}
                      title="Erklärung neben der Aufgabe öffnen"
                    >
                      <Columns2 aria-hidden /> {splitOpen ? "Erklärung schließen" : "Erklärung daneben"}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => select(theoryId(lesson.id))} title="Erklärung als ganze Seite öffnen">
                      <BookOpen aria-hidden /> Erklärung zu {lesson.label}
                    </Button>
                    {lastCheck && (
                      <span className="ml-auto font-mono text-xs text-muted-foreground tabular-nums">
                        {partsRight}/{task.parts.length} richtig
                      </span>
                    )}
                  </div>
                </TaskPanel>
                {taskProgress.status === "solved" && nextTask && (
                  <Button className="mt-4" variant="outline" size="sm" onClick={() => select(nextTask.id)}>
                    Weiter zur nächsten Aufgabe: {nextTask.title}
                  </Button>
                )}
              </>
            )}
          </div>
        </main>
        {mounted && task && splitOpen && (
          <>
            <SplitHandle width={splitWidth} onWidth={setSplitWidth} />
            <aside
              aria-label="Erklärung"
              className="h-[45%] shrink-0 border-t md:h-auto md:w-(--split-w) md:max-w-[calc(100%-360px)] md:border-t-0"
              style={{ "--split-w": `${splitWidth}px` } as React.CSSProperties}
            >
              <TheorySplitPanel lessons={mathLessons} lessonId={lesson.id} onClose={() => setSplitOpen(false)} />
            </aside>
          </>
        )}
        </div>
      </div>

      <StatusBar
        left={
          <>
            <span>{subject.statusLabel}</span>
            <span className="hidden md:inline">Prüfung im Browser · Komma oder Punkt</span>
          </>
        }
        right={
          <span className="hidden sm:inline">
            {task ? `${lesson.label} · Aufgabe ${task.order}/${lesson.tasks.length}` : `${lesson.label} · Erklärung`}
          </span>
        }
      />

      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{subject.name}-Fortschritt löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              Gelöste {subject.name}-Aufgaben, Antworten, Hinweise und Bearbeitungszeiten werden in diesem Browser gelöscht. Die anderen
              Bereiche bleiben erhalten. Das lässt sich nicht rückgängig machen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                resetAll();
                setDrafts({});
                setChecked({});
                setResetOpen(false);
                toast(`${subject.name}-Fortschritt gelöscht.`);
              }}
            >
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
