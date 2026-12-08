import "server-only";
import { toSqlErrorInfo } from "./errors";

/** Liest einen JSON-Body sicher ein (begrenzte Größe, Objektprüfung). */
export async function readJson(req: Request, maxBytes = 50_000): Promise<Record<string, unknown> | null> {
  const text = await req.text();
  if (text.length > maxBytes) return null;
  try {
    const data: unknown = JSON.parse(text);
    return data && typeof data === "object" && !Array.isArray(data) ? (data as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function badRequest(message: string, status = 400) {
  return Response.json({ ok: false, error: { code: "BAD_REQUEST", message } }, { status });
}

export function serverError(e: unknown) {
  const info = toSqlErrorInfo(e);
  const status = info.code === "DB_UNAVAILABLE" || info.code === "DB_CONFIG" ? 503 : 500;
  return Response.json({ ok: false, error: info }, { status });
}
