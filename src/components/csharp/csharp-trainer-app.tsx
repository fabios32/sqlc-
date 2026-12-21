"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import type { Monaco } from "@monaco-editor/react";
import type { editor } from "monaco-editor";
import { AlertTriangle, BookOpen, CheckCheck, ListChecks, Play, RotateCcw, Terminal } from "lucide-react";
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
import { LessonSidebar } from "@/components/trainer/lesson-sidebar";
import { csharpHintTitles, TaskPanel } from "@/components/trainer/task-panel";
import { useProgress } from "@/hooks/use-progress";
import { useThemeMode } from "@/hooks/use-theme-mode";
import { ApiError, csharpApi } from "@/lib/api";
import { type CsFile, fileNameError, isUntouchedTemplate, MAIN_FILE, MAX_FILES, newFileTemplate, parseFiles, serializeFiles } from "@/lib/csharp-files";
import { CSHARP_TEMPLATE, CSHARP_TEMPLATE_CURSOR, type CodeDiagnostic, type PublicCSharpLesson } from "@/lib/csharp-types";
import { getTaskProgress, lessonStats } from "@/lib/progress/model";
import { CSHARP_STORAGE_KEY } from "@/lib/progress/store";
import { CSHARP_THEORY } from "@/lib/theory/csharp";
import { lessonIdOfTheory, theoryIdOf } from "@/lib/theory/types";
import { cn } from "@/lib/utils";
import { CSharpEditor } from "./csharp-editor";
import { CSharpOutput, type CSharpRunState, ProblemList } from "./csharp-output";
import { FileTabs } from "./file-tabs";
import { GivenCode } from "./given-code";
import { RichText } from "./rich-text";
import { ExamPanel } from "./exam-panel";
import { SprintPanel } from "./sprint-panel";
import { RowResizer, useStoredHeight } from "@/components/layout/row-resizer";

export function CSharpTrainerApp({ lessons }: { lessons: PublicCSharpLesson[] }) {
  const allTasks = useMemo(() => lessons.flatMap((l) => l.tasks), [lessons]);
  const { progress, loaded, actions, resetAll } = useProgress(undefined, CSHARP_STORAGE_KEY);
  const { dark } = useThemeMode();
  const [cursor, setCursor] = useState({ line: 1, column: 1 });

  const [activeId, setActiveId] = useState(allTasks[0].id);
  /** Lektion, deren Erklärseite gerade offen ist (statt einer Aufgabe). */
  const [theoryLessonId, setTheoryLessonId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [runState, setRunState] = useState<CSharpRunState>({ kind: "idle" });
  const [bottomTab, setBottomTab] = useState<"output" | "problems">("output");
  const [diagnostics, setDiagnostics] = useState<CodeDiagnostic[]>([]);
  const [navOpen, setNavOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [editorHeight, setEditorHeight] = useStoredHeight("sql-trainer:csharp-editor-height", 416);
  const [modelGeneration, setModelGeneration] = useState(0);
  /** Offene Datei je Aufgabe (bei Aufgaben mit mehreren Dateien). */
  const [activeFiles, setActiveFiles] = useState<Record<string, string>>({});
  /** Diagnosen aller Dateien (der Editor zeigt nur die der offenen Datei). */
  const allDiagsRef = useRef<CodeDiagnostic[]>([]);
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<Monaco | null>(null);

  const task = allTasks.find((t) => t.id === activeId) ?? allTasks[0];
  const lesson = lessons.find((l) => l.id === task.lessonId)!;
  const taskProgress = getTaskProgress(progress, task.id);
  const isSprint = lesson.mode === "sprint" && !!task.sprint;
  const isExam = lesson.mode === "exam" && !!lesson.exam;
  /**
   * Startinhalt ohne eigenen Entwurf: das Grundgerüst (using System; Program; Main). Im Sprint stattdessen
   * der vorgegebene Code (Fehlersuche) oder der eigene Code eines früheren Levels.
   */
  const startCode = (() => {
    const sp = task.sprint;
    if (sp?.startWithGiven && task.givenCode) return task.givenCode;
    if (sp?.continues) {
      const from = lesson.tasks.find((t) => t.order === (sp.continueFrom ?? task.order - 1));
      const prev = from && (drafts[from.id] ?? getTaskProgress(progress, from.id).lastSql);
      if (prev && prev.trim()) return prev;
    }
    return CSHARP_TEMPLATE;
  })();
  const saved = drafts[task.id] ?? taskProgress.lastSql;
  const code = saved && saved.trim() ? saved : startCode;
  const files = useMemo(() => parseFiles(code), [code]);
  const activeFile = files.some((f) => f.name === activeFiles[task.id])
    ? activeFiles[task.id]
    : (files.find((f) => f.name === MAIN_FILE) ?? files[0]).name;
  const activeCode = files.find((f) => f.name === activeFile)?.code ?? "";
  const filesRef = useRef(files);
  const activeFileRef = useRef(activeFile);
  useEffect(() => {
    filesRef.current = files;
    activeFileRef.current = activeFile;
  });
  const busy = runState.kind === "loading";

  useEffect(() => {
    if (!loaded || mounted) return;
    const last = progress.lastTaskId;
    const lastTheory = last ? lessonIdOfTheory(last) : null;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (last && allTasks.some((t) => t.id === last)) setActiveId(last);
    // Beim ersten Besuch (oder wenn zuletzt eine Erklärung offen war) mit der Erklärung beginnen
    else if (lastTheory && CSHARP_THEORY[lastTheory]) setTheoryLessonId(lastTheory);
    else if (!last) setTheoryLessonId(lessons[0].id);
    setMounted(true);
  }, [loaded, mounted, progress.lastTaskId, allTasks, lessons]);

  // Bearbeitungszeit messen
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

  // Entwurf verzögert speichern
  useEffect(() => {
    const draft = drafts[task.id];
    if (draft === undefined) return;
    const id = setTimeout(() => actions.saveSql(task.id, draft), 600);
    return () => clearTimeout(id);
  }, [drafts, task.id, actions]);

  const clearRuntimeMarker = useCallback(() => {
    const model = editorRef.current?.getModel();
    if (model && monacoRef.current) monacoRef.current.editor.setModelMarkers(model, "csharp-runtime", []);
  }, []);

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
      clearRuntimeMarker();
      setActiveId(id);
      setRunState({ kind: "idle" });
      setDiagnostics([]);
    },
    [actions, clearRuntimeMarker],
  );

  const setEditorText = useCallback(
    (text: string) => {
      const next = parseFiles(text);
      const ed = editorRef.current;
      const model = ed?.getModel();
      const sameSingleFile = next.length === 1 && filesRef.current.length === 1 && next[0].name === activeFileRef.current;
      if (!sameSingleFile) {
        // Mehrere Dateien: alle Dateien neu aufbauen (neue Editor-Modelle)
        filesRef.current = next;
        setDrafts((d) => ({ ...d, [task.id]: text }));
        setActiveFiles((a) => ({ ...a, [task.id]: (next.find((f) => f.name === MAIN_FILE) ?? next[0]).name }));
        setModelGeneration((g) => g + 1);
        return;
      }
      if (ed && model) {
        ed.pushUndoStop();
        ed.executeEdits("trainer", [{ range: model.getFullModelRange(), text }]);
        ed.pushUndoStop();
        if (text === CSHARP_TEMPLATE) ed.setPosition(CSHARP_TEMPLATE_CURSOR);
        ed.focus();
      }
      setDrafts((d) => ({ ...d, [task.id]: text }));
    },
    [task.id],
  );

  /** Zuerst die richtige Datei öffnen, dann etwas im Editor tun. */
  const inFile = useCallback(
    (file: string | undefined, action: () => void) => {
      if (file && file !== activeFileRef.current && filesRef.current.some((f) => f.name === file)) {
        setActiveFiles((a) => ({ ...a, [task.id]: file }));
        setTimeout(action, 80);
      } else action();
    },
    [task.id],
  );

  const jumpTo = useCallback(
    (d: CodeDiagnostic) =>
      inFile(d.file, () => {
        const ed = editorRef.current;
        if (!ed) return;
        ed.revealLineInCenter(d.startLine);
        ed.setPosition({ lineNumber: d.startLine, column: d.startColumn });
        ed.focus();
      }),
    [inFile],
  );

  /** Alle Dateien als ein Text (Bündel), mit dem aktuellen Inhalt der offenen Datei. */
  const currentCode = useCallback(() => {
    const value = editorRef.current?.getValue();
    const name = activeFileRef.current;
    return serializeFiles(filesRef.current.map((f) => (f.name === name && value !== undefined ? { ...f, code: value } : f)));
  }, []);

  const updateActiveFile = useCallback(
    (value: string) => {
      const name = activeFileRef.current;
      const next = filesRef.current.map((f) => (f.name === name ? { ...f, code: value } : f));
      filesRef.current = next;
      setDrafts((d) => ({ ...d, [task.id]: serializeFiles(next) }));
    },
    [task.id],
  );

  /** Live-Diagnosen: alle Dateien prüfen, im Editor nur die der offenen Datei zeigen. */
  const lintFiles = useCallback(async (value: string, signal: AbortSignal) => {
    const name = activeFileRef.current;
    const all = filesRef.current.map((f) => (f.name === name ? { ...f, code: value } : f));
    const diags = await csharpApi.diagnose(serializeFiles(all), signal);
    allDiagsRef.current = diags;
    return diags.filter((d) => (d.file ?? MAIN_FILE) === name);
  }, []);

  const disposeModel = useCallback(
    (name: string) => {
      const path = `${modelGeneration}/${task.id}/${name}`;
      setTimeout(() => {
        const monaco = monacoRef.current;
        const model = monaco?.editor.getModel(monaco.Uri.parse(path));
        if (model && editorRef.current?.getModel() !== model) model.dispose();
      }, 150);
    },
    [modelGeneration, task.id],
  );

  const writeFiles = useCallback(
    (next: CsFile[], open: string) => {
      filesRef.current = next;
      clearRuntimeMarker();
      setDrafts((d) => ({ ...d, [task.id]: serializeFiles(next) }));
      setActiveFiles((a) => ({ ...a, [task.id]: open }));
    },
    [task.id, clearRuntimeMarker],
  );

  const addFile = (name: string): string | null => {
    const current = filesRef.current;
    if (current.length >= MAX_FILES) return `Höchstens ${MAX_FILES} Dateien.`;
    const err = fileNameError(name, current.map((f) => f.name));
    if (err) return err;
    writeFiles([...current, { name, code: newFileTemplate(name) }], name);
    return null;
  };

  const renameFile = (from: string, to: string): string | null => {
    if (from === MAIN_FILE) return "Program.cs enthält Main und bleibt so heißen.";
    const current = filesRef.current;
    const err = fileNameError(to, current.filter((f) => f.name !== from).map((f) => f.name));
    if (err) return err;
    // Noch leere Vorlage: Klassenname wandert mit dem Dateinamen mit
    writeFiles(current.map((f) => (f.name === from ? { name: to, code: isUntouchedTemplate(f.code) ? newFileTemplate(to) : f.code } : f)), to);
    disposeModel(from);
    return null;
  };

  const deleteFile = (name: string) => {
    const f = filesRef.current.find((x) => x.name === name);
    if (!f || name === MAIN_FILE) return;
    if (!isUntouchedTemplate(f.code) && !window.confirm(`${name} löschen? Der Code in dieser Datei geht verloren.`)) return;
    writeFiles(filesRef.current.filter((x) => x.name !== name), MAIN_FILE);
    disposeModel(name);
  };

  /** Laufzeitfehler als rote Markierung in der betroffenen Zeile. */
  const markRuntimeErrorHere = useCallback((line: number | null | undefined, message: string) => {
    const model = editorRef.current?.getModel();
    const monaco = monacoRef.current;
    if (!model || !monaco || !line || line > model.getLineCount()) return;
    monaco.editor.setModelMarkers(model, "csharp-runtime", [
      {
        severity: monaco.MarkerSeverity.Error,
        message: `Laufzeitfehler: ${message}`,
        startLineNumber: line,
        startColumn: model.getLineFirstNonWhitespaceColumn(line) || 1,
        endLineNumber: line,
        endColumn: model.getLineMaxColumn(line),
      },
    ]);
  }, []);

  const markRuntimeError = useCallback(
    (line: number | null | undefined, message: string, file?: string) => inFile(file, () => markRuntimeErrorHere(line, message)),
    [inFile, markRuntimeErrorHere],
  );

  const run = useCallback(async () => {
    if (busy) return;
    const current = currentCode();
    clearRuntimeMarker();
    setBottomTab("output");
    setRunState({ kind: "loading", action: "run" });
    actions.recordRun(task.id, current);
    try {
      const res = await csharpApi.run(current);
      setRunState({ kind: "run", result: res });
      if (res.status === "runtime_error" && res.error)
        markRuntimeError(res.error.line, `${res.error.type}: ${res.error.message}`, res.error.file);
    } catch (e) {
      setRunState({ kind: "error", message: e instanceof ApiError ? e.message : String(e) });
    }
  }, [busy, currentCode, clearRuntimeMarker, actions, task.id, markRuntimeError]);

  const check = useCallback(async () => {
    if (busy) return;
    const current = currentCode();
    clearRuntimeMarker();
    setBottomTab("output");
    setRunState({ kind: "loading", action: "check" });
    try {
      const res = await csharpApi.check(task.id, current);
      const correct = res.status === "correct";
      actions.recordAttempt(task.id, current, correct);
      setRunState({ kind: "check", check: res });
      if (correct) toast.success(`${lesson.label}, Aufgabe ${task.order} gelöst!`);
    } catch (e) {
      setRunState({ kind: "error", message: e instanceof ApiError ? e.message : String(e) });
    }
  }, [busy, currentCode, clearRuntimeMarker, task.id, task.order, lesson.label, actions]);

  const totalStats = lessonStats(
    progress,
    allTasks.map((t) => t.id),
  );
  const lessonLabelShort = lesson.label;
  const showProblems = () => setBottomTab("problems");
  const nextTask = allTasks[allTasks.findIndex((t) => t.id === task.id) + 1];
  const errorCount = diagnostics.filter((d) => d.severity === "error").length;
  const fileErrors: Record<string, number> = {};
  for (const d of diagnostics) if (d.severity === "error") fileErrors[d.file ?? MAIN_FILE] = (fileErrors[d.file ?? MAIN_FILE] ?? 0) + 1;
  const warnCount = diagnostics.length - errorCount;

  const sidebarLessons = lessons.map((l) => ({ ...l, theoryId: CSHARP_THEORY[l.id] ? theoryIdOf(l.id) : undefined }));
  const theoryLesson = theoryLessonId ? lessons.find((l) => l.id === theoryLessonId) : undefined;
  const sidebar = (
    <LessonSidebar
      lessons={sidebarLessons}
      progress={progress}
      activeTaskId={theoryLesson ? theoryIdOf(theoryLesson.id) : task.id}
      onSelect={selectTask}
    />
  );

  const taskPanelEl = (
    <TaskPanel
      key={task.id}
      lessonLabel={isSprint ? "Prüfungs-Sprint" : `${lesson.label} · ${lesson.title}`}
      lessonTaskCount={lesson.tasks.length}
      task={task}
      taskProgress={taskProgress}
      hintTitles={csharpHintTitles}
      fetchHint={csharpApi.hint}
      fetchSolution={csharpApi.solution}
      solutionNote="Andere Lösungswege sind ebenfalls richtig, solange alle Prüfungen bestanden werden."
      onHint={(level, text) => actions.revealHint(task.id, level, text)}
      onSolutionViewed={() => actions.viewSolution(task.id)}
      onInsertSolution={setEditorText}
    >
      <RichText text={task.description} />
      {task.givenCode && !task.sprint?.startWithGiven && <GivenCode code={task.givenCode} onInsert={setEditorText} />}
      <div className="rounded-lg border bg-muted/30 p-3 text-sm">
        <p className="flex items-center gap-1.5 font-medium">
          <ListChecks className="size-4" aria-hidden /> Das wird geprüft
        </p>
        <ul className="mt-1.5 ml-5 list-disc space-y-0.5">
          {task.requirements.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted-foreground">
          Die Prüfung verwendet eigene Testwerte. Namen von Klassen, Eigenschaften und Methoden müssen genau wie in
          der Aufgabe geschrieben sein.
        </p>
      </div>
    </TaskPanel>
  );

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <a
        href="#editor"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-background focus:p-2"
      >
        Zum C#-Editor springen
      </a>
      <AppHeader
        area="csharp"
        solved={totalStats.solved}
        total={totalStats.total}
        navOpen={navOpen}
        onToggleNav={() => setNavOpen((o) => !o)}
        onReset={() => setResetOpen(true)}
        resetLabel="C#-Fortschritt zurücksetzen"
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
              label={theoryLesson.label}
              title={theoryLesson.title}
              subtitle={theoryLesson.subtitle}
              blocks={CSHARP_THEORY[theoryLesson.id] ?? []}
              taskCount={theoryLesson.tasks.length}
              onStart={() => selectTask(theoryLesson.tasks[0].id)}
            />
          </main>
        )}
        {/* Der Aufgabenbereich bleibt eingehängt (nur versteckt), damit der Editor seinen Zustand behält. */}
        <main
          className={cn(
            "flex min-w-0 flex-1 flex-col overflow-y-auto xl:grid xl:grid-cols-[minmax(360px,440px)_minmax(0,1fr)] xl:overflow-hidden",
            theoryLesson && "hidden xl:hidden",
          )}
        >
          <div className="border-b p-4 xl:overflow-y-auto xl:border-r xl:border-b-0">
            {isExam ? (
              <ExamPanel
                lesson={lesson}
                task={task}
                progress={progress}
                onSelect={selectTask}
                onOpenTheory={() => selectTask(theoryIdOf(lesson.id))}
                taskPanel={taskPanelEl}
              />
            ) : isSprint ? (
              <SprintPanel
                lesson={lesson}
                task={task}
                progress={progress}
                onSelect={selectTask}
                onOpenTheory={() => selectTask(theoryIdOf(lesson.id))}
                fetchSolution={csharpApi.solution}
                onInsert={setEditorText}
                taskPanel={taskPanelEl}
              />
            ) : (
              <>
                {CSHARP_THEORY[lesson.id] && (
                  <Button variant="ghost" size="sm" className="-mt-1 mb-2 -ml-2" onClick={() => selectTask(theoryIdOf(lesson.id))}>
                    <BookOpen aria-hidden /> Erklärung zu {lesson.label}
                  </Button>
                )}
                {taskPanelEl}
                {taskProgress.status === "solved" && nextTask && (
                  <Button className="mt-4" variant="outline" size="sm" onClick={() => selectTask(nextTask.id)}>
                    Weiter zur nächsten Aufgabe: {nextTask.title}
                  </Button>
                )}
              </>
            )}
          </div>

          <div className="flex min-h-0 flex-col">
            <section id="editor" aria-label="C#-Editor" className="flex shrink-0 flex-col">
              <div className="flex flex-wrap items-center gap-1.5 border-b bg-chrome px-2 py-1">
                <Button size="sm" onClick={run} disabled={busy} title="Programm ausführen (Strg+Enter)">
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
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    if (files.length > 1 && !window.confirm("Alle Dateien löschen und mit dem Grundgerüst neu beginnen?")) return;
                    setEditorText(isSprint ? startCode : CSHARP_TEMPLATE);
                  }}
                  disabled={busy}
                  title={
                    isSprint
                      ? "Editor auf den Startstand dieses Levels zurücksetzen (rückgängig mit Strg+Z)"
                      : "Editor auf das Grundgerüst zurücksetzen (rückgängig mit Strg+Z)"
                  }
                >
                  <RotateCcw aria-hidden /> Zurücksetzen
                </Button>
                <span className="ml-auto hidden text-xs text-muted-foreground md:inline">
                  <kbd className="rounded border px-1">Strg</kbd>+<kbd className="rounded border px-1">Enter</kbd> ausführen ·{" "}
                  <kbd className="rounded border px-1">Strg</kbd>+<kbd className="rounded border px-1">⇧</kbd>+
                  <kbd className="rounded border px-1">Enter</kbd> prüfen
                </span>
              </div>
              {mounted && (
                <FileTabs
                  files={files.map((f) => f.name)}
                  active={activeFile}
                  errors={fileErrors}
                  missing={(task.files ?? []).filter((n) => !files.some((f) => f.name === n))}
                  onSelect={(name) => {
                    clearRuntimeMarker();
                    setActiveFiles((a) => ({ ...a, [task.id]: name }));
                  }}
                  onAdd={addFile}
                  onRename={renameFile}
                  onDelete={deleteFile}
                />
              )}
              <div style={{ height: editorHeight }}>
                {mounted && (
                  <CSharpEditor
                    path={`${modelGeneration}/${task.id}/${activeFile}`}
                    defaultValue={activeCode}
                    onChange={(v) => {
                      clearRuntimeMarker();
                      updateActiveFile(v);
                    }}
                    onRun={run}
                    onCheck={check}
                    dark={dark}
                    lint={lintFiles}
                    onDiagnostics={() => setDiagnostics(allDiagsRef.current)}
                    onMountEditor={(ed, monaco) => {
                      editorRef.current = ed;
                      monacoRef.current = monaco;
                      ed.onDidChangeCursorPosition((e) => setCursor({ line: e.position.lineNumber, column: e.position.column }));
                    }}
                  />
                )}
              </div>
            </section>
            <RowResizer height={editorHeight} onHeight={setEditorHeight} reset={416} label="Höhe des C#-Editors ändern" />

            <section aria-label="Ausgabe" className="flex min-h-[20rem] flex-1 flex-col xl:min-h-0">
              <div role="tablist" aria-label="Ausgabebereich" className="flex h-8 shrink-0 items-stretch border-b bg-chrome px-1">
                {(
                  [
                    ["output", "Ausgabe", Terminal],
                    ["problems", "Probleme", AlertTriangle],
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
                    {id === "problems" && diagnostics.length > 0 && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 text-[0.7rem] font-semibold tabular-nums",
                          errorCount ? "bg-destructive text-white" : "bg-amber-500 text-white",
                        )}
                        aria-label={`${errorCount} Fehler, ${warnCount} Warnungen`}
                      >
                        {errorCount || warnCount}
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <div
                role="tabpanel"
                id={`panel-${bottomTab}`}
                aria-labelledby={`tab-${bottomTab}`}
                className="flex min-h-0 flex-1 flex-col overflow-y-auto p-3"
              >
                {bottomTab === "output" ? (
                  <CSharpOutput state={runState} onJump={jumpTo} />
                ) : (
                  <ProblemList diags={diagnostics} onJump={jumpTo} />
                )}
              </div>
            </section>
          </div>
        </main>
      </div>

      <StatusBar
        left={
          <>
            <span>.NET 10 · C#</span>
            <span className="hidden md:inline">Konsolenprogramm · Zeitlimit 5 s</span>
          </>
        }
        right={
          <>
            <ProblemCounter errors={errorCount} warnings={warnCount} onClick={showProblems} />
            {files.length > 1 && !theoryLesson && <span className="hidden sm:inline">{activeFile}</span>}
            <span>
              Zeile {cursor.line}, Spalte {cursor.column}
            </span>
            <span className="hidden sm:inline">
              {theoryLesson
                ? `${theoryLesson.label} · Erklärung`
                : `${lessonLabelShort} · ${isSprint ? "Level" : "Aufgabe"} ${task.order}/${lesson.tasks.length}`}
            </span>
          </>
        }
      />

      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>C#-Fortschritt löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              Gelöste C#-Aufgaben, Versuche, gespeicherter Code, Hinweise und Bearbeitungszeiten werden in diesem Browser
              gelöscht. Der SQL-Fortschritt bleibt erhalten. Das lässt sich nicht rückgängig machen.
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
                toast("C#-Fortschritt gelöscht.");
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
