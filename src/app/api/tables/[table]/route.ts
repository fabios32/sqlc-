import type { NextRequest } from "next/server";
import { parseDbKey } from "@/server/db";
import { badRequest, serverError } from "@/server/http";
import { getTablePage, NotFoundError } from "@/server/schema";

/** Blättern, Sortieren und Filtern in einer Tabelle der Beispieldatenbank. */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/tables/[table]">) {
  const { table } = await ctx.params;
  const p = req.nextUrl.searchParams;
  const dir = p.get("dir");
  try {
    const page = await getTablePage({
      table,
      page: Number(p.get("page") ?? 1),
      pageSize: Number(p.get("pageSize") ?? 25),
      sort: p.get("sort") ?? undefined,
      dir: dir === "desc" ? "desc" : "asc",
      filter: p.get("q") ?? undefined,
      filterColumn: p.get("column") ?? undefined,
    }, parseDbKey(p.get("db")));
    return Response.json({ ok: true, page });
  } catch (e) {
    if (e instanceof NotFoundError) return badRequest(e.message, 404);
    return serverError(e);
  }
}
