import { getCSharpTask } from "@/server/csharp/lessons";
import { badRequest, readJson } from "@/server/http";

/** Musterlösung – nur per POST mit ausdrücklicher Bestätigung ({ confirm: true }). */
export async function POST(req: Request, ctx: RouteContext<"/api/csharp/tasks/[taskId]/solution">) {
  const { taskId } = await ctx.params;
  const task = getCSharpTask(taskId);
  if (!task) return badRequest("Unbekannte Aufgabe.", 404);
  const body = await readJson(req);
  if (body?.confirm !== true) return badRequest("Die Musterlösung muss ausdrücklich angefordert werden.");
  return Response.json({ ok: true, solutionCode: task.solutionCode });
}
