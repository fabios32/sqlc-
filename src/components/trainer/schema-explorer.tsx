"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight, KeyRound, Link2, Loader2, Search, Table2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ApiError } from "@/lib/api";
import type { DbKey, SchemaTable, TablePage } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ResultTable, type SortState } from "./result-table";

interface Props {
  tables: SchemaTable[];
  error?: string | null;
  /** Datenbank der aktuellen Lektion (für die Datenvorschau). */
  db?: DbKey;
}

function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

/** Schema- und Datenvorschau ähnlich DB-Fiddle: Tabellen, Spalten, Schlüssel und blätterbare Daten. */
export function SchemaExplorer({ tables, error, db = "byce" }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [view, setView] = useState<"structure" | "data">("structure");
  const table = tables.find((t) => t.name === selected) ?? tables[0];

  if (error) return <p role="alert" className="p-3 text-sm text-destructive">{error}</p>;
  if (!table) return <p className="p-3 text-sm text-muted-foreground">Schema wird geladen …</p>;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 md:flex-row">
      <nav aria-label="Tabellen" className="shrink-0 md:min-h-0 md:w-48 md:overflow-y-auto md:pr-1">
        <ul className="flex gap-1 overflow-x-auto pb-1 md:flex-col md:overflow-visible">
          {tables.map((t) => (
            <li key={t.name}>
              <button
                type="button"
                onClick={() => setSelected(t.name)}
                aria-current={t.name === table.name ? "true" : undefined}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-sm whitespace-nowrap hover:bg-muted",
                  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  t.name === table.name && "bg-primary/10 font-medium text-primary",
                )}
              >
                <Table2 className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">{t.name}</span>
                <span className="ml-auto text-xs text-muted-foreground tabular-nums">{t.rowCount}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <section aria-label={`Tabelle ${table.name}`} className="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-mono text-sm font-semibold">{table.name}</h3>
          <div role="tablist" aria-label="Ansicht" className="ml-auto inline-flex rounded-lg bg-muted p-0.5">
            {(["structure", "data"] as const).map((v) => (
              <button
                key={v}
                role="tab"
                type="button"
                aria-selected={view === v}
                onClick={() => setView(v)}
                className={cn(
                  "rounded-md px-2.5 py-0.5 text-xs font-medium",
                  view === v ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {v === "structure" ? "Struktur" : "Daten"}
              </button>
            ))}
          </div>
        </div>
        {view === "structure" ? (
          <StructureView table={table} onJump={(t) => setSelected(t)} />
        ) : (
          <DataView key={table.name} table={table} db={db} />
        )}
      </section>
    </div>
  );
}

function StructureView({ table, onJump }: { table: SchemaTable; onJump: (t: string) => void }) {
  return (
    <div className="overflow-auto rounded-lg border">
      <table className="w-full text-sm">
        <caption className="sr-only">Spalten der Tabelle {table.name}</caption>
        <thead className="bg-muted/60 text-left">
          <tr>
            <th scope="col" className="px-3 py-1.5">Spalte</th>
            <th scope="col" className="px-3 py-1.5">Datentyp</th>
            <th scope="col" className="px-3 py-1.5">NULL</th>
            <th scope="col" className="px-3 py-1.5">Schlüssel</th>
          </tr>
        </thead>
        <tbody>
          {table.columns.map((c) => (
            <tr key={c.name} className="border-t">
              <td className="px-3 py-1.5 font-mono font-medium">{c.name}</td>
              <td className="px-3 py-1.5 font-mono text-xs text-muted-foreground">{c.type}</td>
              <td className="px-3 py-1.5 text-xs">{c.nullable ? "ja" : "nein"}</td>
              <td className="px-3 py-1.5">
                <div className="flex flex-wrap gap-1">
                  {c.primaryKey && (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                      <KeyRound className="size-3" aria-hidden /> PK
                    </span>
                  )}
                  {c.foreignKey && (
                    <button
                      type="button"
                      onClick={() => onJump(c.foreignKey!.table)}
                      className="inline-flex items-center gap-1 rounded bg-sky-500/15 px-1.5 py-0.5 text-xs font-medium text-sky-800 hover:underline dark:text-sky-300"
                      title={`Zur Tabelle ${c.foreignKey.table}`}
                    >
                      <Link2 className="size-3" aria-hidden /> FK → {c.foreignKey.table}.{c.foreignKey.column}
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DataView({ table, db }: { table: SchemaTable; db: DbKey }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [sort, setSort] = useState<SortState | null>(null);
  const [query, setQuery] = useState("");
  const [column, setColumn] = useState("");
  const q = useDebounced(query, 300);
  const [data, setData] = useState<TablePage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const params = useMemo(
    () => ({ page, pageSize, sort: sort?.column, dir: sort?.dir, q, column, db }),
    [page, pageSize, sort, q, column, db],
  );

  useEffect(() => {
    let cancelled = false;
    // Ladezustand für die neue Anfrage setzen
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    api
      .tablePage(table.name, params)
      .then((d) => {
        if (!cancelled) {
          setData(d);
          setError(null);
        }
      })
      .catch((e) => !cancelled && setError(e instanceof ApiError ? e.message : "Daten konnten nicht geladen werden."))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [table.name, params]);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const from = data && data.total ? (data.page - 1) * data.pageSize + 1 : 0;
  const to = data ? Math.min(data.total, data.page * data.pageSize) : 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-40 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Datensätze durchsuchen …"
            aria-label={`In ${table.name} suchen`}
            className="h-7 pl-7 text-sm"
          />
        </div>
        <select
          value={column}
          onChange={(e) => {
            setColumn(e.target.value);
            setPage(1);
          }}
          aria-label="Suchen in Spalte"
          className="h-7 rounded-md border bg-background px-2 text-sm"
        >
          <option value="">alle Spalten</option>
          {table.columns.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={pageSize}
          onChange={(e) => {
            setPageSize(Number(e.target.value));
            setPage(1);
          }}
          aria-label="Zeilen pro Seite"
          className="h-7 rounded-md border bg-background px-2 text-sm"
        >
          {[10, 25, 50, 100].map((n) => (
            <option key={n} value={n}>
              {n} / Seite
            </option>
          ))}
        </select>
        {loading && <Loader2 className="size-4 animate-spin text-muted-foreground" aria-label="lädt" />}
      </div>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      {data && (
        <ResultTable
          columns={data.columns}
          rows={data.rows}
          firstRowNumber={from || 1}
          caption={`Daten der Tabelle ${table.name}`}
          className="min-h-0 flex-1"
          sort={sort}
          onSort={(c) => {
            setSort((s) => (s?.column === c ? (s.dir === "asc" ? { column: c, dir: "desc" } : null) : { column: c, dir: "asc" }));
            setPage(1);
          }}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span aria-live="polite">
          {data ? `Zeilen ${from}–${to} von ${data.total}${q ? " (gefiltert)" : ""}` : ""}
        </span>
        <span className="inline-flex items-center gap-1">
          <Button size="icon-xs" variant="ghost" onClick={() => setPage(1)} disabled={page <= 1} aria-label="Erste Seite">
            <ChevronFirst />
          </Button>
          <Button size="icon-xs" variant="ghost" onClick={() => setPage((p) => p - 1)} disabled={page <= 1} aria-label="Vorherige Seite">
            <ChevronLeft />
          </Button>
          Seite {Math.min(page, totalPages)} / {totalPages}
          <Button size="icon-xs" variant="ghost" onClick={() => setPage((p) => p + 1)} disabled={page >= totalPages} aria-label="Nächste Seite">
            <ChevronRight />
          </Button>
          <Button size="icon-xs" variant="ghost" onClick={() => setPage(totalPages)} disabled={page >= totalPages} aria-label="Letzte Seite">
            <ChevronLast />
          </Button>
        </span>
      </div>
    </div>
  );
}
