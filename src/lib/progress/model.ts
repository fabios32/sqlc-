/**
 * Fortschrittsmodell – unabhängig vom Speicherort.
 * Alle Funktionen sind rein (geben neue Objekte zurück) und damit leicht testbar.
 * Für die erste Version wird im Local Storage gespeichert (siehe store.ts);
 * später kann ein Server-Speicher mit Benutzerkonten dasselbe Interface implementieren.
 */

export type TaskStatus = "unsolved" | "in_progress" | "solved";

export interface TaskProgress {
  status: TaskStatus;
  /** Anzahl der Prüfversuche („Lösung prüfen“). */
  attempts: number;
  /** Anzahl der Ausführungen („Ausführen“). */
  runs: number;
  lastSql: string | null;
  /** Bereits aufgedeckte Hinweise (Stufe 1..n), Texte zum erneuten Anzeigen. */
  hints: string[];
  solutionViewed: boolean;
  /** Bearbeitungszeit in Millisekunden (nur während die Aufgabe geöffnet und das Fenster sichtbar ist). */
  timeSpentMs: number;
  solvedAt: string | null;
  updatedAt: string | null;
}

export interface ProgressState {
  version: 1;
  tasks: Record<string, TaskProgress>;
  lastTaskId: string | null;
}

export const emptyTaskProgress = (): TaskProgress => ({
  status: "unsolved",
  attempts: 0,
  runs: 0,
  lastSql: null,
  hints: [],
  solutionViewed: false,
  timeSpentMs: 0,
  solvedAt: null,
  updatedAt: null,
});

export const emptyProgress = (): ProgressState => ({ version: 1, tasks: {}, lastTaskId: null });

export function getTaskProgress(state: ProgressState, taskId: string): TaskProgress {
  return state.tasks[taskId] ?? emptyTaskProgress();
}

function update(
  state: ProgressState,
  taskId: string,
  fn: (t: TaskProgress) => Partial<TaskProgress>,
  now: Date,
): ProgressState {
  const current = getTaskProgress(state, taskId);
  const next: TaskProgress = { ...current, ...fn(current), updatedAt: now.toISOString() };
  return { ...state, tasks: { ...state.tasks, [taskId]: next } };
}

/** Gelöste Aufgaben bleiben gelöst; sonst wird eine bearbeitete Aufgabe „in Bearbeitung“. */
const touched = (t: TaskProgress): TaskStatus => (t.status === "solved" ? "solved" : "in_progress");

export const progressActions = {
  saveSql(state: ProgressState, taskId: string, sql: string, now = new Date()): ProgressState {
    const current = getTaskProgress(state, taskId);
    if (current.lastSql === sql) return state;
    return update(state, taskId, (t) => ({ lastSql: sql, status: touched(t) }), now);
  },

  recordRun(state: ProgressState, taskId: string, sql: string, now = new Date()): ProgressState {
    return update(state, taskId, (t) => ({ runs: t.runs + 1, lastSql: sql, status: touched(t) }), now);
  },

  recordAttempt(state: ProgressState, taskId: string, sql: string, correct: boolean, now = new Date()): ProgressState {
    return update(
      state,
      taskId,
      (t) => ({
        attempts: t.attempts + 1,
        lastSql: sql,
        status: correct ? "solved" : touched(t),
        solvedAt: correct ? (t.solvedAt ?? now.toISOString()) : t.solvedAt,
      }),
      now,
    );
  },

  revealHint(state: ProgressState, taskId: string, level: number, text: string, now = new Date()): ProgressState {
    return update(
      state,
      taskId,
      (t) => {
        const hints = [...t.hints];
        hints[level - 1] = text;
        return { hints, status: touched(t) };
      },
      now,
    );
  },

  viewSolution(state: ProgressState, taskId: string, now = new Date()): ProgressState {
    return update(state, taskId, (t) => ({ solutionViewed: true, status: touched(t) }), now);
  },

  addTime(state: ProgressState, taskId: string, ms: number, now = new Date()): ProgressState {
    if (!(ms > 0)) return state;
    // Ausreißer (z. B. Rechner im Ruhezustand) begrenzen
    const capped = Math.min(ms, 5 * 60_000);
    return update(state, taskId, (t) => ({ timeSpentMs: t.timeSpentMs + capped }), now);
  },

  setLastTask(state: ProgressState, taskId: string): ProgressState {
    return state.lastTaskId === taskId ? state : { ...state, lastTaskId: taskId };
  },

  resetTask(state: ProgressState, taskId: string): ProgressState {
    const tasks = { ...state.tasks };
    delete tasks[taskId];
    return { ...state, tasks };
  },
};

export interface LessonStats {
  total: number;
  solved: number;
  inProgress: number;
  percent: number;
}

export function lessonStats(state: ProgressState, taskIds: string[]): LessonStats {
  let solved = 0;
  let inProgress = 0;
  for (const id of taskIds) {
    const s = getTaskProgress(state, id).status;
    if (s === "solved") solved++;
    else if (s === "in_progress") inProgress++;
  }
  const total = taskIds.length;
  return { total, solved, inProgress, percent: total ? Math.round((solved / total) * 100) : 0 };
}

/** Prüft und repariert geladene Daten (z. B. aus einer älteren Version oder manipuliert). */
export function sanitizeProgress(raw: unknown): ProgressState {
  if (!raw || typeof raw !== "object") return emptyProgress();
  const r = raw as Partial<ProgressState>;
  if (r.version !== 1 || !r.tasks || typeof r.tasks !== "object") return emptyProgress();
  const tasks: Record<string, TaskProgress> = {};
  for (const [id, t] of Object.entries(r.tasks)) {
    if (!t || typeof t !== "object") continue;
    const base = emptyTaskProgress();
    const v = t as Partial<TaskProgress>;
    tasks[id] = {
      status: v.status === "solved" || v.status === "in_progress" ? v.status : "unsolved",
      attempts: Number.isFinite(v.attempts) ? Number(v.attempts) : base.attempts,
      runs: Number.isFinite(v.runs) ? Number(v.runs) : base.runs,
      lastSql: typeof v.lastSql === "string" ? v.lastSql : null,
      hints: Array.isArray(v.hints) ? v.hints.filter((h): h is string => typeof h === "string") : [],
      solutionViewed: v.solutionViewed === true,
      timeSpentMs: Number.isFinite(v.timeSpentMs) ? Number(v.timeSpentMs) : 0,
      solvedAt: typeof v.solvedAt === "string" ? v.solvedAt : null,
      updatedAt: typeof v.updatedAt === "string" ? v.updatedAt : null,
    };
  }
  return { version: 1, tasks, lastTaskId: typeof r.lastTaskId === "string" ? r.lastTaskId : null };
}
