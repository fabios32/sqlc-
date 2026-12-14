"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import type { editor } from "monaco-editor";
import { BookOpen, CheckCheck, Play, RotateCcw, Table2 } from "lucide-react";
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
import { AppHeader, ProblemCounter, StatusBar } from "@/components/layout/app-chrome";
import { CodeTheoryView } from "@/components/shared/code-theory-view";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/hooks/use-progress";
import { useThemeMode } from "@/hooks/use-theme-mode";
import { api, ApiError } from "@/lib/api";
import { getTaskProgress, lessonStats } from "@/lib/progress/model";
import type { CodeDiagnostic } from "@/lib/csharp-types";
import { SQL_THEORY } from "@/lib/theory/sql";
import { lessonIdOfTheory, theoryIdOf } from "@/lib/theory/types";
import type { PublicLesson, SchemaTable } from "@/lib/types";
import { cn } from "@/lib/utils";
import { LessonSidebar } from "./lesson-sidebar";
import { ResultPanel, type RunState } from "./result-panel";
import { SchemaExplorer } from "./schema-explorer";
import { SqlEditor } from "./sql-editor";
import { RowResizer, useStoredHeight } from "@/components/layout/row-resizer";
import { SqlTaskDetails } from "./sql-task-details";
import { sqlHintTitles, TaskPanel } from "./task-panel";

export function TrainerApp({ lessons }: { lessons: PublicLesson[] }) {
  const allTasks = useMemo(() => lessons.flatMap((l) => l.tasks), [lessons]);
  const { progress, loaded, actions, resetAll } = useProgress();
  const { dark } = useThemeMode();
  const [diagnostics, setDiagnostics] = useState<CodeDiagnostic[]>([]);
  const [cursor, setCursor] = useState({ line: 1, column: 1 });

  const [activeId, setActiveId] = useState(allTasks[0].id);
  /** Lektion, deren Erklärseite gerade offen ist (statt einer Aufgabe). */
  const [theoryLessonId, setTheoryLessonId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [runState, setRunState] = useState<RunState>({ kind: "idle" });
  const [bottomTab, setBottomTab] = useState<"result" | "schema">("result");
  const [schema, setSchema] = useState<SchemaTable[]>([]);
  const [schemaError, setSchemaError] = useState<string | null>(null);
  const [navOpen, setNavOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [editorHeight, setEditorHeight] = useStoredHeight("sql-trainer:sql-editor-height", 256);
  /** Wird beim Zurücksetzen erhöht, damit Monaco frische Modelle anlegt. */
  const [modelGeneration, setModelGeneration] = useState(0);
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);

  const task = allTasks.find((t) => t.id === activeId) ?? allTasks[0];
  const lesson = lessons.find((l) => l.id === task.lessonId)!;
  const db = lesson.database;
  const lintSql = useCallback((text: string, signal?: AbortSignal) => api.lintSql(text, signal, db), [db]);
  const taskProgress = getTaskProgress(progress, task.id);
  const sql = drafts[task.id] ?? taskProgress.lastSql ?? task.starterSql;
  const busy = runState.kind === "loading";

  // Nach dem Laden des Fortschritts zur zuletzt bearbeiteten Aufgabe springen (einmalig)
  const restored = useRef(false);
  useEffect(() => {
    if (!loaded || restored.current) return;
    restored.current = true;
    const last = progress.lastTaskId;
    const lastTheory = last ? lessonIdOfTheory(last) : null;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (last && allTasks.some((t) => t.id === last)) setActiveId(last);
    // Beim ersten Besuch (oder wenn zuletzt eine Erklärung offen war) mit der Erklärung beginnen
    else if (lastTheory && SQL_THEORY[lastTheory]) setTheoryLessonId(lastTheory);
    else if (!last) setTheoryLessonId(lessons[0].id);
    setMounted(true);
  }, [loaded, progress.lastTaskId, allTasks, lessons]);

  // Schema für Autovervollständigung und Vorschau (je nach Datenbank der Lektion)
  useEffect(() => {
    let cancelled = false;
    api
      .schema(db)
      .then((t) => {
        if (cancelled) return;
        setSchema(t);
        setSchemaError(null);
      })
      .catch((e) => !cancelled && setSchemaError(e instanceof ApiError ? e.message : "Schema konnte nicht geladen werden."));
    return () => {
      cancelled = true;
    };
  }, [db]);

  // Bearbeitungszeit messen, solange die Aufgabe offen und das Fenster sichtbar ist
  useEffect(() => {
    if (!loaded || theoryLessonId) return;
    let since = document.visibilityState === "visible" ? Date.now() : null;
    const flush = () => {
      if (since !== null) {
        actions.addTime(task.id, Date.now() - since);
        since = document.visibilityState === "visible" ? Date.now() : null;
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") since ??= Date.now();
      else flush();
    };
    const id = setInterval(flush, 15_000);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      flush();
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
    };
  }, [task.id, loaded, actions, theoryLessonId]);

  // SQL-Entwurf verzögert speichern
  useEffect(() => {
    const draft = drafts[task.id];
    if (draft === undefined) return;
    const id = setTimeout(() => actions.saveSql(task.id, draft), 600);
    return () => clearTimeout(id);
  }, [drafts, task.id, actions]);

  const selectTask = useCallback(
    (id: string) => {
      const theoryOf = lessonIdOfTheory(id);
      actions.setLastTask(id);
      setNavOpen(false);
      if (theoryOf) {
        setTheoryLessonId(theoryOf);
        return;
      }
      setTheoryLessonId(null);
      setActiveId(id);
      setRunState({ kind: "idle" });
      setDiagnostics([]);
    },
    [actions],
  );

  const setEditorText = useCallback(
    (text: string) => {
      const ed = editorRef.current;
      const model = ed?.getModel();
      if (ed && model) {
        // Über executeEdits, damit Strg+Z den alten Text zurückholt
        ed.pushUndoStop();
        ed.executeEdits("trainer", [{ range: model.getFullModelRange(), text }]);
        ed.pushUndoStop();
        ed.focus();
      }
      setDrafts((d) => ({ ...d, [task.id]: text }));
    },
    [task.id],
  );

  /** Aktueller Editorinhalt – direkt aus Monaco gelesen, damit nie ein veralteter Stand geprüft wird. */
  const currentSql = useCallback(() => editorRef.current?.getValue() ?? sql, [sql]);

  const run = useCallback(async () => {
    if (busy) return;
    const current = currentSql();
    setBottomTab("result");
    setRunState({ kind: "loading", action: "run" });
    actions.recordRun(task.id, current);
    try {
      const res = await api.runQuery(current, db);
      setRunState(res.ok ? { kind: "result", result: res.result } : { kind: "error", error: res.error });
    } catch (e) {
      setRunState({ kind: "error", error: e instanceof ApiError ? e.info : { code: "UNKNOWN", message: String(e) } });
    }
  }, [busy, currentSql, task.id, actions, db]);

  const check = useCallback(async () => {
    if (busy) return;
    const current = currentSql();
    setBottomTab("result");
    setRunState({ kind: "loading", action: "check" });
    try {
      const res = await api.checkTask(task.id, current);
      const correct = res.status === "correct";
      actions.recordAttempt(task.id, current, correct);
      setRunState({ kind: "check", check: res });
      if (correct) toast.success(`Aufgabe ${lesson.order}.${task.order} gelöst!`);
    } catch (e) {
      setRunState({ kind: "error", error: e instanceof ApiError ? e.info : { code: "UNKNOWN", message: String(e) } });
    }
  }, [busy, currentSql, task.id, task.order, lesson.order, actions]);

  const totalStats = lessonStats(
    progress,
    allTasks.map((t) => t.id),
  );
  const errorCount = diagnostics.filter((d) => d.severity === "error").length;
  const warnCount = diagnostics.length - errorCount;
  const lessonLabelShort = lesson.label ?? `Lektion ${lesson.order}`;
  /** Springt zum ersten Problem im Editor. */
  const showProblems = () => {
    const d = diagnostics.find((x) => x.severity === "error") ?? diagnostics[0];
    const ed = editorRef.current;
    if (!d || !ed) return;
    ed.revealLineInCenter(d.startLine);
    ed.setPosition({ lineNumber: d.startLine, column: d.startColumn });
    ed.focus();
  };
  const nextTask = allTasks[allTasks.findIndex((t) => t.id === task.id) + 1];

  const sidebarLessons = lessons.map((l) => ({ ...l, theoryId: SQL_THEORY[l.id] ? theoryIdOf(l.id) : undefined }));
  const theoryLesson = theoryLessonId ? lessons.find((l) => l.id === theoryLessonId) : undefined;
  const sidebar = (
    <LessonSidebar
      lessons={sidebarLessons}
      progress={progress}
      activeTaskId={theoryLesson ? theoryIdOf(theoryLesson.id) : task.id}
      onSelect={selectTask}
    />
  );

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <a
        href="#editor"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-background focus:p-2"
      >
        Zum SQL-Editor springen
      </a>
      <AppHeader
        area="sql"
        solved={totalStats.solved}
        total={totalStats.total}
        navOpen={navOpen}
        onToggleNav={() => setNavOpen((o) => !o)}
        onReset={() => setResetOpen(true)}
        resetLabel="Fortschritt zurücksetzen"
      />

      <div className="relative flex min-h-0 flex-1">
        <aside className="relative hidden w-80 shrink-0 overflow-y-auto border-r bg-sidebar lg:block">{sidebar}</aside>
        {navOpen && (
          <div id="mobile-nav" className="absolute inset-0 z-30 flex lg:hidden">
            <div className="relative w-80 max-w-[85vw] overflow-y-auto border-r bg-sidebar shadow-xl">{sidebar}</div>
            <button type="button" className="flex-1 bg-black/30" aria-label="Aufgabenliste schließen" onClick={() => setNavOpen(false)} />
          </div>
        )}

        {theoryLesson && (
          <main className="min-w-0 flex-1 overflow-y-auto">
            <CodeTheoryView
              label={theoryLesson.label ?? `Lektion ${theoryLesson.order}`}
              title={theoryLesson.title}
              subtitle={theoryLesson.subtitle}
              blocks={SQL_THEORY[theoryLesson.id] ?? []}
              taskCount={theoryLesson.tasks.length}
              onStart={() => selectTask(theoryLesson.tasks[0].id)}
            />
          </main>
        )}
        {/* Der Aufgabenbereich bleibt eingehängt (nur versteckt), damit der Editor seinen Zustand behält. */}
        <main
          className={cn(
            "flex min-w-0 flex-1 flex-col overflow-y-auto xl:grid xl:grid-cols-[minmax(340px,420px)_minmax(0,1fr)] xl:overflow-hidden",
            theoryLesson && "hidden xl:hidden",
          )}
        >
          <div className="border-b p-4 xl:overflow-y-auto xl:border-r xl:border-b-0">
            {SQL_THEORY[lesson.id] && (
              <Button variant="ghost" size="sm" className="-mt-1 mb-2 -ml-2" onClick={() => selectTask(theoryIdOf(lesson.id))}>
                <BookOpen aria-hidden /> Erklärung zu {lessonLabelShort}
              </Button>
            )}
            <TaskPanel
              key={task.id}
              lessonLabel={`${lessonLabelShort} · ${lesson.title}`}
              lessonTaskCount={lesson.tasks.length}
              task={task}
              taskProgress={taskProgress}
              hintTitles={sqlHintTitles}
              hideTopicsUntilSolved
              fetchHint={api.hint}
              fetchSolution={api.solution}
              solutionNote="Andere Lösungswege sind ebenfalls richtig, solange das Ergebnis stimmt."
              onHint={(level, text) => actions.revealHint(task.id, level, text)}
              onSolutionViewed={() => actions.viewSolution(task.id)}
              onInsertSolution={setEditorText}
            >
              <SqlTaskDetails task={task} />
            </TaskPanel>
            {taskProgress.status === "solved" && nextTask && (
              <Button className="mt-4" variant="outline" size="sm" onClick={() => selectTask(nextTask.id)}>
                Weiter zur nächsten Aufgabe: {nextTask.title}
              </Button>
            )}
          </div>

          <div className="flex min-h-0 flex-col">
            <section id="editor" aria-label="SQL-Editor" className="flex shrink-0 flex-col">
              <div className="flex flex-wrap items-center gap-1.5 border-b bg-chrome px-2 py-1">
                <Button size="sm" onClick={run} disabled={busy} title="Ausführen (Strg+Enter)">
                  <Play aria-hidden /> Ausführen
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={check}
                  disabled={busy}
                  className="bg-emerald-600 text-white hover:bg-emerald-700"
                  title="Lösung prüfen (Strg+Umschalt+Enter)"
                >
                  <CheckCheck aria-hidden /> Lösung prüfen
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setEditorText(task.starterSql)} disabled={busy} title="Editor auf den Ausgangszustand zurücksetzen (rückgängig mit Strg+Z)">
                  <RotateCcw aria-hidden /> Zurücksetzen
                </Button>
                <span className="ml-auto hidden text-xs text-muted-foreground md:inline">
                  <kbd className="rounded border px-1">Strg</kbd>+<kbd className="rounded border px-1">Enter</kbd> ausführen ·{" "}
                  <kbd className="rounded border px-1">Strg</kbd>+<kbd className="rounded border px-1">⇧</kbd>+
                  <kbd className="rounded border px-1">Enter</kbd> prüfen
                </span>
              </div>
              <div style={{ height: editorHeight }}>
                {mounted && (
                  <SqlEditor
                    path={`${modelGeneration}/${task.id}.sql`}
                    defaultValue={sql}
                    onChange={(v) => setDrafts((d) => ({ ...d, [task.id]: v }))}
                    onRun={run}
                    onCheck={check}
                    schema={schema}
                    dark={dark}
                    onMountEditor={(ed) => {
                      editorRef.current = ed;
                      ed.onDidChangeCursorPosition((e) => setCursor({ line: e.position.lineNumber, column: e.position.column }));
                    }}
                    lint={lintSql}
                    onDiagnostics={setDiagnostics}
                  />
                )}
              </div>
            </section>
            <RowResizer height={editorHeight} onHeight={setEditorHeight} reset={256} label="Höhe des SQL-Editors ändern" />

            <section aria-label="Ausgabe" className="flex min-h-[22rem] flex-1 flex-col xl:min-h-0">
              <div role="tablist" aria-label="Ausgabebereich" className="flex h-8 shrink-0 items-stretch border-b bg-chrome px-1">
                {(
                  [
                    ["result", "Ergebnis", Play],
                    ["schema", "Tabellen & Schema", Table2],
                  ] as const
                ).map(([id, label, Icon]) => (
                  <button
                    key={id}
                    role="tab"
                    type="button"
                    id={`tab-${id}`}
                    aria-selected={bottomTab === id}
                    aria-controls={`panel-${id}`}
                    onClick={() => setBottomTab(id)}
                    className={cn(
                      "-mb-px inline-flex items-center gap-1.5 border-b-2 px-3 text-xs font-medium tracking-wide uppercase",
                      bottomTab === id
                        ? "border-primary text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="size-3.5" aria-hidden /> {label}
                  </button>
                ))}
              </div>
              <div
                role="tabpanel"
                id={`panel-${bottomTab}`}
                aria-labelledby={`tab-${bottomTab}`}
                className="flex min-h-0 flex-1 flex-col overflow-hidden p-3"
              >
                {bottomTab === "result" ? (
                  <ResultPanel state={runState} />
                ) : (
                  <SchemaExplorer key={db} tables={schema} error={schemaError} db={db} />
                )}
              </div>
            </section>
          </div>
        </main>
      </div>

      <StatusBar
        left={
          <>
            <span className="flex items-center gap-1.5">
              <span className={cn("size-1.5 rounded-full", schemaError ? "bg-destructive" : "bg-emerald-500")} aria-hidden />
              {schemaError ? "Datenbank nicht erreichbar" : `MySQL 8 · ${db === "bus" ? "Busunternehmen" : "ByceDB"}`}
            </span>
            <span className="hidden md:inline">nur SELECT · max. 2.000 Zeilen · 3 s</span>
          </>
        }
        right={
          <>
            <ProblemCounter errors={errorCount} warnings={warnCount} onClick={showProblems} />
            <span>
              Zeile {cursor.line}, Spalte {cursor.column}
            </span>
            <span className="hidden sm:inline">
              {theoryLesson ? `${theoryLesson.label ?? `Lektion ${theoryLesson.order}`} · Erklärung` : `${lessonLabelShort} · Aufgabe ${task.order}/${lesson.tasks.length}`}
            </span>
          </>
        }
      />

      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Gesamten Fortschritt löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              Gelöste Aufgaben, Versuche, gespeicherte Abfragen, Hinweise und Bearbeitungszeiten werden in diesem
              Browser gelöscht. Das lässt sich nicht rückgängig machen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                resetAll();
                setDrafts({});
                setModelGeneration((g) => g + 1);
                setRunState({ kind: "idle" });
                setResetOpen(false);
                toast("Fortschritt gelöscht.");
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
