import type { CodeDiagnostic, CSharpCheckResponse, CSharpRunResponse } from "./csharp-types";
import type { CheckResponse, DbKey, QueryResponse, SchemaTable, SqlErrorInfo, TablePage } from "./types";

/** Schlanke Client-Funktionen für die API-Routen. */

export class ApiError extends Error {
  constructor(public info: SqlErrorInfo) {
    super(info.message);
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  } catch (e) {
    if (init?.signal?.aborted) throw e;
    throw new ApiError({ code: "NETWORK", message: "Der Server ist nicht erreichbar. Läuft „npm run dev“?" });
  }
  const data = (await res.json().catch(() => null)) as (T & { ok?: boolean; error?: SqlErrorInfo }) | null;
  if (!data) throw new ApiError({ code: "BAD_RESPONSE", message: `Unerwartete Antwort vom Server (${res.status}).` });
  if (!res.ok && data.error) throw new ApiError(data.error);
  return data;
}

export const api = {
  runQuery(sql: string, db: DbKey = "byce"): Promise<QueryResponse> {
    return request<QueryResponse>("/api/query", { method: "POST", body: JSON.stringify({ sql, db }) });
  },
  checkTask(taskId: string, sql: string): Promise<CheckResponse> {
    return request<CheckResponse>("/api/check", { method: "POST", body: JSON.stringify({ taskId, sql }) });
  },
  async schema(db: DbKey = "byce"): Promise<SchemaTable[]> {
    return (await request<{ tables: SchemaTable[] }>(`/api/schema?db=${db}`)).tables;
  },
  async tablePage(
    table: string,
    params: { page: number; pageSize: number; sort?: string; dir?: "asc" | "desc"; q?: string; column?: string; db?: DbKey },
  ): Promise<TablePage> {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") sp.set(k, String(v));
    return (await request<{ page: TablePage }>(`/api/tables/${encodeURIComponent(table)}?${sp}`)).page;
  },
  async hint(taskId: string, level: number): Promise<string> {
    return (await request<{ text: string }>(`/api/tasks/${encodeURIComponent(taskId)}/hint?level=${level}`)).text;
  },
  async solution(taskId: string): Promise<string> {
    return (
      await request<{ solutionSql: string }>(`/api/tasks/${encodeURIComponent(taskId)}/solution`, {
        method: "POST",
        body: JSON.stringify({ confirm: true }),
      })
    ).solutionSql;
  },
  /** Live-Diagnosen für die Unterstreichungen im SQL-Editor. */
  async lintSql(sql: string, signal?: AbortSignal, db: DbKey = "byce"): Promise<CodeDiagnostic[]> {
    return (
      await request<{ diagnostics: CodeDiagnostic[] }>("/api/sql/lint", { method: "POST", body: JSON.stringify({ sql, db }), signal })
    ).diagnostics;
  },
};

/** Client-Funktionen für den C#-Bereich. */
export const csharpApi = {
  async diagnose(code: string, signal?: AbortSignal): Promise<CodeDiagnostic[]> {
    return (
      await request<{ diagnostics: CodeDiagnostic[] }>("/api/csharp/diagnose", {
        method: "POST",
        body: JSON.stringify({ code }),
        signal,
      })
    ).diagnostics;
  },
  run(code: string): Promise<CSharpRunResponse> {
    return request<CSharpRunResponse>("/api/csharp/run", { method: "POST", body: JSON.stringify({ code }) });
  },
  check(taskId: string, code: string): Promise<CSharpCheckResponse> {
    return request<CSharpCheckResponse>("/api/csharp/check", { method: "POST", body: JSON.stringify({ taskId, code }) });
  },
  async hint(taskId: string, level: number): Promise<string> {
    return (await request<{ text: string }>(`/api/csharp/tasks/${encodeURIComponent(taskId)}/hint?level=${level}`)).text;
  },
  async solution(taskId: string): Promise<string> {
    return (
      await request<{ solutionCode: string }>(`/api/csharp/tasks/${encodeURIComponent(taskId)}/solution`, {
        method: "POST",
        body: JSON.stringify({ confirm: true }),
      })
    ).solutionCode;
  },
};
