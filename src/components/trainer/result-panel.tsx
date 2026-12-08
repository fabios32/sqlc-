"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, CircleX, Clock, Rows3, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CheckResponse, QueryResult, SqlErrorInfo } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ResultTable } from "./result-table";

const PAGE_SIZE = 100;

export type RunState =
  | { kind: "idle" }
  | { kind: "loading"; action: "run" | "check" }
  | { kind: "result"; result: QueryResult }
  | { kind: "error"; error: SqlErrorInfo }
  | { kind: "check"; check: CheckResponse };

export function FeedbackBox({ check }: { check: CheckResponse }) {
  const correct = check.status === "correct";
  const isError = check.status === "error";
  const Icon = correct ? CheckCircle2 : isError ? ShieldAlert : CircleX;
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "rounded-lg border p-3",
        correct && "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40",
        check.status === "incorrect" && "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30",
        isError && "border-destructive/40 bg-destructive/5",
      )}
    >
      <p className="flex items-center gap-2 font-semibold">
        <Icon
          className={cn(
            "size-5",
            correct && "text-emerald-600",
            check.status === "incorrect" && "text-amber-600",
            isError && "text-destructive",
          )}
          aria-hidden
        />
        {correct ? "Richtig gelöst!" : isError ? "Die Abfrage konnte nicht geprüft werden" : "Noch nicht richtig"}
      </p>
      <ul className="mt-2 flex flex-col gap-2 text-sm">
        {check.feedback.map((f, i) => (
          <li key={i}>
            <span className="font-medium">{f.title}</span>
            <p className="whitespace-pre-line text-muted-foreground">{f.message}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ErrorBox({ error }: { error: SqlErrorInfo }) {
  return (
    <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm">
      <p className="flex items-center gap-2 font-semibold text-destructive">
        <AlertTriangle className="size-4" aria-hidden /> {error.code.startsWith("ER_") ? "SQL-Fehler" : "Hinweis"}
      </p>
      <p className="mt-1">{error.message}</p>
      {error.detail && (
        <p className="mt-2 rounded bg-background/70 p-2 font-mono text-xs break-words text-muted-foreground">
          MySQL: {error.detail}
        </p>
      )}
    </div>
  );
}

export function ResultView({ result }: { result: QueryResult }) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(result.rows.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const rows = result.rows.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Rows3 className="size-3.5" aria-hidden />
          {result.rowCount} {result.rowCount === 1 ? "Zeile" : "Zeilen"}
          {result.truncated && " (abgeschnitten)"}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3.5" aria-hidden /> {result.durationMs.toLocaleString("de-DE")} ms
        </span>
        <span>{result.columns.length} Spalten</span>
        {pages > 1 && (
          <span className="ml-auto inline-flex items-center gap-1">
            <Button size="icon-xs" variant="ghost" onClick={() => setPage(current - 1)} disabled={current === 0} aria-label="Vorherige Seite">
              <ChevronLeft />
            </Button>
            Seite {current + 1} / {pages}
            <Button size="icon-xs" variant="ghost" onClick={() => setPage(current + 1)} disabled={current >= pages - 1} aria-label="Nächste Seite">
              <ChevronRight />
            </Button>
          </span>
        )}
      </div>
      {result.truncated && (
        <p className="text-xs text-amber-700 dark:text-amber-400">
          Das Ergebnis wurde nach {result.rowCount.toLocaleString("de-DE")} Zeilen abgeschnitten. Fehlt eine Bedingung?
        </p>
      )}
      <ResultTable
        columns={result.columns}
        rows={rows}
        firstRowNumber={current * PAGE_SIZE + 1}
        caption="Ergebnis der Abfrage"
        className="min-h-0 flex-1"
      />
    </div>
  );
}

export function ResultPanel({ state }: { state: RunState }) {
  if (state.kind === "idle") {
    return (
      <p className="p-4 text-sm text-muted-foreground">
        Schreiben Sie eine Abfrage und klicken Sie auf <strong>Ausführen</strong> (Strg+Enter) oder{" "}
        <strong>Lösung prüfen</strong> (Strg+Umschalt+Enter).
      </p>
    );
  }
  if (state.kind === "loading") {
    return (
      <p className="p-4 text-sm text-muted-foreground" aria-live="polite">
        {state.action === "check" ? "Lösung wird geprüft …" : "Abfrage wird ausgeführt …"}
      </p>
    );
  }
  if (state.kind === "error") return <ErrorBox error={state.error} />;
  if (state.kind === "result") return <ResultView key={state.result.durationMs} result={state.result} />;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <FeedbackBox check={state.check} />
      {state.check.result && <ResultView result={state.check.result} />}
    </div>
  );
}
