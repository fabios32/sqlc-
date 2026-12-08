import type { NextRequest } from "next/server";
import { getCSharpTask } from "@/server/csharp/lessons";
import { badRequest } from "@/server/http";

/** Liefert einen einzelnen Hinweis (Stufe 1–3). Die Musterlösung gibt es nur über /solution. */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/csharp/tasks/[taskId]/hint">) {
  const { taskId } = await ctx.params;
  const task = getCSharpTask(taskId);
  if (!task) return badRequest("Unbekannte Aufgabe.", 404);
  const level = Number(req.nextUrl.searchParams.get("level"));
  if (!Number.isInteger(level) || level < 1 || level > task.hints.length) {
    return badRequest(`Hinweisstufe muss zwischen 1 und ${task.hints.length} liegen.`);
  }
  return Response.json({ ok: true, level, text: task.hints[level - 1] });
}
