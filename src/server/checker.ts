import type { CheckResponse, DbKey, FeedbackItem, QueryResponse } from "@/lib/types";
import { runSelect } from "./db";
import { toSqlErrorInfo } from "./errors";
import type { TaskDefinition } from "./lessons/types";
import { type GuardCode, guardSql } from "./sqlGuard";
import { compareResults } from "./validator";

const GUARD_CODES = new Set<string>([
  "EMPTY",
  "TOO_LONG",
  "UNTERMINATED",
  "EXECUTABLE_COMMENT",
  "MULTIPLE_STATEMENTS",
  "NOT_SELECT",
  "WRITE_COMMAND",
  "FORBIDDEN",
] satisfies GuardCode[]);

/** Führt eine Abfrage der Lernenden auf den sichtbaren Beispieldaten aus. */
export async function executeUserQuery(sql: string, db: DbKey = "byce"): Promise<QueryResponse> {
  const guard = guardSql(sql);
  if (!guard.ok) return { ok: false, error: { code: guard.code, message: guard.message } };
  try {
    return { ok: true, result: await runSelect(guard.sql, "main", [], db) };
  } catch (e) {
    return { ok: false, error: toSqlErrorInfo(e) };
  }
}

/**
 * Prüft eine Einreichung:
 * 1. Ausführen auf den sichtbaren Beispieldaten und Vergleich mit der Musterlösung.
 * 2. Ist das korrekt, zusätzlich Ausführen auf der verborgenen Prüfdatenbank. So werden Abfragen erkannt,
 *    die nur zufällig mit den Beispieldaten übereinstimmen (z. B. fest eingetragene Nummern).
 */
export async function checkSubmission(task: TaskDefinition, sql: string): Promise<CheckResponse> {
  const db = task.database;
  const run = await executeUserQuery(sql, db);
  if (!run.ok) {
    const blocked = GUARD_CODES.has(run.error.code);
    return {
      status: "error",
      feedback: [
        {
          code: blocked ? "BLOCKED" : "SQL_ERROR",
          title: blocked ? "Abfrage nicht zulässig" : "SQL-Fehler",
          message: run.error.detail ? `${run.error.message}\n\nMySQL: ${run.error.detail}` : run.error.message,
        },
      ],
    };
  }

  const userMain = run.result;
  const expectedMain = await runSelect(task.solutionSql, "main", [], db);
  const main = compareResults(expectedMain, userMain, task.validation);
  if (!main.correct) return { status: "incorrect", feedback: main.feedback, result: userMain };

  // Verborgene Prüfdaten
  const guard = guardSql(sql);
  if (!guard.ok) throw new Error("unreachable");
  let userCheck;
  try {
    userCheck = await runSelect(guard.sql, "check", [], db);
  } catch (e) {
    const info = toSqlErrorInfo(e);
    return {
      status: "incorrect",
      feedback: [hiddenDataItem(), { code: "SQL_ERROR", title: "Fehler bei den Prüfdaten", message: info.message }],
      result: userMain,
    };
  }
  const expectedCheck = await runSelect(task.solutionSql, "check", [], db);
  const hidden = compareResults(expectedCheck, userCheck, task.validation);
  if (!hidden.correct) {
    return { status: "incorrect", feedback: [hiddenDataItem(), ...hidden.feedback], result: userMain };
  }
  return { status: "correct", feedback: main.feedback, result: userMain };
}

function hiddenDataItem(): FeedbackItem {
  return {
    code: "HIDDEN_DATA",
    title: "Nur mit den Beispieldaten korrekt",
    message:
      "Mit den sichtbaren Beispieldaten stimmt Ihr Ergebnis – mit einem zweiten, verborgenen Prüfdatensatz aber nicht. " +
      "Ihre Abfrage ist also nicht allgemein richtig. Typische Ursachen: fest eingetragene Werte (z. B. Nummern) statt der geforderten Bedingung, " +
      "eine fehlende oder zusätzliche Bedingung oder falsch behandelte NULL-Werte. Details zur Abweichung:",
  };
}
