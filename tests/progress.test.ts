import { describe, expect, test } from "vitest";
import {
  emptyProgress,
  getTaskProgress,
  lessonStats,
  progressActions as a,
  sanitizeProgress,
} from "@/lib/progress/model";
import { type KeyValueStorage, LocalStorageProgressStore, STORAGE_KEY } from "@/lib/progress/store";

const now = new Date("2026-12-07T10:00:00Z");
const T = "lesson-1-task-1";

class MemoryStorage implements KeyValueStorage {
  data = new Map<string, string>();
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
}

describe("Fortschrittsmodell", () => {
  test("Startzustand", () => {
    expect(getTaskProgress(emptyProgress(), T).status).toBe("unsolved");
  });

  test("Ausführen und Prüfen zählen und setzen den Status", () => {
    let s = a.recordRun(emptyProgress(), T, "SELECT 1", now);
    expect(getTaskProgress(s, T)).toMatchObject({ status: "in_progress", runs: 1, lastSql: "SELECT 1" });
    s = a.recordAttempt(s, T, "SELECT 2", false, now);
    expect(getTaskProgress(s, T)).toMatchObject({ status: "in_progress", attempts: 1 });
    s = a.recordAttempt(s, T, "SELECT 3", true, now);
    expect(getTaskProgress(s, T)).toMatchObject({ status: "solved", attempts: 2, solvedAt: now.toISOString() });
    // Ein späterer Fehlversuch macht eine gelöste Aufgabe nicht wieder ungelöst
    s = a.recordAttempt(s, T, "SELECT x", false, new Date("2026-12-08T00:00:00Z"));
    expect(getTaskProgress(s, T)).toMatchObject({ status: "solved", attempts: 3, solvedAt: now.toISOString() });
  });

  test("Hinweise, Lösung, Zeit", () => {
    let s = a.revealHint(emptyProgress(), T, 1, "Hinweis 1", now);
    s = a.revealHint(s, T, 2, "Hinweis 2", now);
    s = a.viewSolution(s, T, now);
    s = a.addTime(s, T, 30_000, now);
    s = a.addTime(s, T, 60 * 60_000, now); // wird auf 5 min begrenzt
    s = a.addTime(s, T, -5, now); // ignoriert
    expect(getTaskProgress(s, T)).toMatchObject({
      hints: ["Hinweis 1", "Hinweis 2"],
      solutionViewed: true,
      timeSpentMs: 30_000 + 5 * 60_000,
    });
  });

  test("saveSql ändert nichts bei gleichem Text", () => {
    const s = a.saveSql(emptyProgress(), T, "SELECT 1", now);
    expect(a.saveSql(s, T, "SELECT 1", now)).toBe(s);
  });

  test("Zustände sind unveränderlich", () => {
    const s0 = emptyProgress();
    a.recordRun(s0, T, "SELECT 1", now);
    expect(s0.tasks).toEqual({});
  });

  test("Lektionsstatistik", () => {
    let s = a.recordAttempt(emptyProgress(), "a", "x", true, now);
    s = a.recordRun(s, "b", "x", now);
    expect(lessonStats(s, ["a", "b", "c", "d"])).toEqual({ total: 4, solved: 1, inProgress: 1, percent: 25 });
  });

  test("resetTask und setLastTask", () => {
    let s = a.recordRun(emptyProgress(), T, "x", now);
    s = a.setLastTask(s, T);
    expect(s.lastTaskId).toBe(T);
    s = a.resetTask(s, T);
    expect(s.tasks[T]).toBeUndefined();
  });

  test("sanitizeProgress repariert fehlerhafte Daten", () => {
    expect(sanitizeProgress(null)).toEqual(emptyProgress());
    expect(sanitizeProgress({ version: 99, tasks: {} })).toEqual(emptyProgress());
    const s = sanitizeProgress({
      version: 1,
      lastTaskId: 42,
      tasks: { [T]: { status: "gehackt", attempts: "viele", hints: ["ok", 3], lastSql: 5 } },
    });
    expect(s.lastTaskId).toBeNull();
    expect(getTaskProgress(s, T)).toMatchObject({ status: "unsolved", attempts: 0, hints: ["ok"], lastSql: null });
  });
});

describe("LocalStorageProgressStore", () => {
  test("speichert und lädt", () => {
    const storage = new MemoryStorage();
    const store = new LocalStorageProgressStore(storage);
    const s = a.recordAttempt(emptyProgress(), T, "SELECT 1", true, now);
    store.save(s);
    expect(storage.getItem(STORAGE_KEY)).toContain(T);
    expect(new LocalStorageProgressStore(storage).load()).toEqual(s);
  });

  test("defekter Inhalt ergibt leeren Fortschritt", () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, "{kaputt");
    expect(new LocalStorageProgressStore(storage).load()).toEqual(emptyProgress());
  });

  test("clear löscht", () => {
    const storage = new MemoryStorage();
    const store = new LocalStorageProgressStore(storage);
    store.save(a.recordRun(emptyProgress(), T, "x", now));
    store.clear();
    expect(store.load()).toEqual(emptyProgress());
  });

  test("ohne Storage (Server) kein Fehler", () => {
    const store = new LocalStorageProgressStore(undefined);
    expect(store.load()).toEqual(emptyProgress());
    expect(() => store.save(emptyProgress())).not.toThrow();
  });
});
