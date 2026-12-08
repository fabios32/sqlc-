import { checkCSharp } from "@/server/csharp/checker";
import { getCSharpTask } from "@/server/csharp/lessons";
import { badRequest, readJson } from "@/server/http";

/** Prüft eine C#-Lösung mit der verborgenen Prüfung der Aufgabe. */
export async function POST(req: Request) {
  const body = await readJson(req, 60_000);
  if (!body || typeof body.code !== "string" || typeof body.taskId !== "string") {
    return badRequest("Erwartet wird { taskId: string, code: string }.");
  }
  const task = getCSharpTask(body.taskId);
  if (!task) return badRequest("Unbekannte Aufgabe.", 404);
  try {
    return Response.json(await checkCSharp(task, body.code));
  } catch {
    return Response.json(
      { status: "error", title: "Prüfung fehlgeschlagen", message: "Der C#-Dienst ist nicht verfügbar.", items: [], diagnostics: [] },
      { status: 503 },
    );
  }
}
