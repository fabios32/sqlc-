import { parseDbKey } from "@/server/db";
import { badRequest, readJson } from "@/server/http";
import { lintSql } from "@/server/sqlLint";

/** Live-Diagnosen für den SQL-Editor (Unterstreichungen). Führt die Abfrage nicht aus. */
export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body || typeof body.sql !== "string") return badRequest("Erwartet wird { sql: string }.");
  try {
    return Response.json({ ok: true, diagnostics: await lintSql(body.sql, parseDbKey(body.db)) });
  } catch {
    return Response.json({ ok: true, diagnostics: [] });
  }
}
