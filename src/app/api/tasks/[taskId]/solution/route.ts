import { badRequest, readJson } from "@/server/http";
import { getTask } from "@/server/lessons";

/**
 * Musterlösung – nur per POST mit ausdrücklicher Bestätigung ({ confirm: true }),
 * damit sie nie versehentlich (z. B. durch Prefetching) geladen wird.
 */
export async function POST(req: Request, ctx: RouteContext<"/api/tasks/[taskId]/solution">) {
  const { taskId } = await ctx.params;
  const task = getTask(taskId);
  if (!task) return badRequest("Unbekannte Aufgabe.", 404);
  const body = await readJson(req);
  if (body?.confirm !== true) return badRequest("Die Musterlösung muss ausdrücklich angefordert werden.");
  return Response.json({ ok: true, solutionSql: task.solutionSql });
}
