import { checkSubmission } from "@/server/checker";
import { badRequest, readJson, serverError } from "@/server/http";
import { getTask } from "@/server/lessons";

/** Prüft eine Lösung anhand des Ergebnisses (sichtbare und verborgene Prüfdaten). */
export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body || typeof body.sql !== "string" || typeof body.taskId !== "string") {
    return badRequest("Erwartet wird { taskId: string, sql: string }.");
  }
  const task = getTask(body.taskId);
  if (!task) return badRequest("Unbekannte Aufgabe.", 404);
  try {
    return Response.json(await checkSubmission(task, body.sql));
  } catch (e) {
    return serverError(e);
  }
}
