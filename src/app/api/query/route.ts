import { executeUserQuery } from "@/server/checker";
import { parseDbKey } from "@/server/db";
import { badRequest, readJson, serverError } from "@/server/http";

/** Führt eine lesende Abfrage auf den sichtbaren Beispieldaten aus. */
export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body || typeof body.sql !== "string") return badRequest("Erwartet wird { sql: string }.");
  try {
    return Response.json(await executeUserQuery(body.sql, parseDbKey(body.db)));
  } catch (e) {
    return serverError(e);
  }
}
