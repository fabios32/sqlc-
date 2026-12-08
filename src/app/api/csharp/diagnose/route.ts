import { diagnoseCSharp } from "@/server/csharp/checker";
import { RunnerUnavailableError } from "@/server/csharp/runner";
import { badRequest, readJson } from "@/server/http";

/** Compiler-Diagnosen für den C#-Editor (rote/gelbe Unterstreichungen). Führt nichts aus. */
export async function POST(req: Request) {
  const body = await readJson(req, 60_000);
  if (!body || typeof body.code !== "string") return badRequest("Erwartet wird { code: string }.");
  try {
    return Response.json({ ok: true, diagnostics: await diagnoseCSharp(body.code) });
  } catch (e) {
    const message = e instanceof RunnerUnavailableError ? e.message : "Der C#-Dienst ist nicht verfügbar.";
    return Response.json({ ok: false, error: { code: "CSHARP_UNAVAILABLE", message } }, { status: 503 });
  }
}
