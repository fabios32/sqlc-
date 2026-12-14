import type { NextRequest } from "next/server";
import { parseDbKey } from "@/server/db";
import { serverError } from "@/server/http";
import { getSchema } from "@/server/schema";

export async function GET(req: NextRequest) {
  try {
    return Response.json({ ok: true, tables: await getSchema(parseDbKey(req.nextUrl.searchParams.get("db"))) });
  } catch (e) {
    return serverError(e);
  }
}
