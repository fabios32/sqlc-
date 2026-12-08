import { runCSharp } from "@/server/csharp/checker";
import { badRequest, readJson } from "@/server/http";

/** Übersetzt und startet das Programm (Main) der Lernenden in einer abgeschotteten Umgebung. */
export async function POST(req: Request) {
  const body = await readJson(req, 60_000);
  if (!body || typeof body.code !== "string") return badRequest("Erwartet wird { code: string }.");
  try {
    return Response.json(await runCSharp(body.code));
  } catch {
    return Response.json(
      { status: "unavailable", message: "Der C#-Dienst ist nicht verfügbar.", diagnostics: [] },
      { status: 503 },
    );
  }
}
