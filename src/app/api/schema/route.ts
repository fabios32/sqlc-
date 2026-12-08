import { serverError } from "@/server/http";
import { getSchema } from "@/server/schema";

export async function GET() {
  try {
    return Response.json({ ok: true, tables: await getSchema() });
  } catch (e) {
    return serverError(e);
  }
}
