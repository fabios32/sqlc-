"use client";

import { AlertTriangle, CheckCircle2, CircleX, Clock, Info, Loader2, ShieldAlert, Terminal, XCircle } from "lucide-react";
import type { CodeDiagnostic, CSharpCheckResponse, CSharpRunResponse } from "@/lib/csharp-types";
import { cn } from "@/lib/utils";

export type CSharpRunState =
  | { kind: "idle" }
  | { kind: "loading"; action: "run" | "check" }
  | { kind: "run"; result: CSharpRunResponse }
  | { kind: "check"; check: CSharpCheckResponse }
  | { kind: "error"; message: string };

function Console({ text: raw, truncated }: { text: string; truncated?: boolean }) {
  const text = raw.replace(/\r\n/g, "\n");
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <pre
        aria-label="Konsolenausgabe"
        className="min-h-16 flex-1 overflow-auto rounded-lg border bg-zinc-950 p-3 font-mono text-[13px] leading-relaxed whitespace-pre-wrap text-zinc-100"
      >
        {text === "" ? <span className="text-zinc-500 italic">(keine Ausgabe)</span> : text}
      </pre>
      {truncated && <p className="mt-1 text-xs text-muted-foreground">Die Ausgabe wurde gekürzt.</p>}
    </div>
  );
}

/** Deutsche Erklärung häufiger Laufzeitfehler (die .NET-Meldungen selbst sind englisch). */
const runtimeExplanations: Record<string, string> = {
  NullReferenceException:
    "Es wurde auf ein Objekt zugegriffen, das null ist – meist wurde vergessen, es mit new zu erzeugen.",
  IndexOutOfRangeException: "Der Index liegt außerhalb des Arrays (gültig sind 0 bis Länge − 1).",
  ArgumentOutOfRangeException: "Ein Wert liegt außerhalb des erlaubten Bereichs (z. B. ein Listenindex oder eine Prüfung im set-Block).",
  ArgumentException: "Ein übergebener Wert ist ungültig.",
  DivideByZeroException: "Es wurde durch 0 geteilt (bei ganzen Zahlen nicht erlaubt).",
  InvalidCastException: "Eine Typumwandlung ist nicht möglich.",
  FormatException: "Ein Text hat nicht das erwartete Format (z. B. bei int.Parse).",
  OverflowException: "Das Ergebnis passt nicht in den Datentyp.",
  InvalidOperationException: "Dieser Vorgang ist im aktuellen Zustand nicht möglich.",
  KeyNotFoundException: "Der Schlüssel ist nicht vorhanden.",
};

function DiagnosticLines({ diags, onJump }: { diags: CodeDiagnostic[]; onJump: (d: CodeDiagnostic) => void }) {
  const errors = diags.filter((d) => d.severity === "error");
  if (!errors.length) return null;
  return (
    <ul className="mt-2 flex flex-col gap-1 text-sm">
      {errors.slice(0, 8).map((d, i) => (
        <li key={i}>
          <button type="button" className="text-left hover:underline" onClick={() => onJump(d)}>
            <span className="font-mono text-xs text-muted-foreground">
              {d.file ? `${d.file}, ` : ""}Zeile {d.startLine}:
            </span>{" "}
            {d.message}
          </button>
        </li>
      ))}
    </ul>
  );
}

function Box({
  tone,
  icon: Icon,
  title,
  children,
}: {
  tone: "ok" | "warn" | "error" | "neutral";
  icon: typeof CheckCircle2;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "rounded-lg border p-3",
        tone === "ok" && "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40",
        tone === "warn" && "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30",
        tone === "error" && "border-destructive/40 bg-destructive/5",
      )}
    >
      <p className="flex items-center gap-2 font-semibold">
        <Icon
          className={cn(
            "size-5 shrink-0",
            tone === "ok" && "text-emerald-600",
            tone === "warn" && "text-amber-600",
            tone === "error" && "text-destructive",
          )}
          aria-hidden
        />
        {title}
      </p>
      {children}
    </div>
  );
}

export function CSharpOutput({ state, onJump }: { state: CSharpRunState; onJump: (d: CodeDiagnostic) => void }) {
  if (state.kind === "idle")
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
        <Terminal className="size-8" aria-hidden />
        <p>
          <strong>Ausführen</strong> startet Ihr Programm (Main) und zeigt die Konsolenausgabe.
          <br />
          <strong>Lösung prüfen</strong> testet Ihre Klassen mit eigenen Testwerten.
        </p>
      </div>
    );

  if (state.kind === "loading")
    return (
      <div className="flex flex-1 items-center justify-center gap-2 text-sm text-muted-foreground" role="status">
        <Loader2 className="size-4 animate-spin" aria-hidden />
        {state.action === "run" ? "Programm wird übersetzt und ausgeführt …" : "Lösung wird geprüft …"}
      </div>
    );

  if (state.kind === "error")
    return (
      <Box tone="error" icon={ShieldAlert} title="Fehler">
        <p className="mt-1 text-sm whitespace-pre-line">{state.message}</p>
      </Box>
    );

  if (state.kind === "check") {
    const c = state.check;
    const tone = c.status === "correct" ? "ok" : c.status === "incorrect" ? "warn" : "error";
    const icon = c.status === "correct" ? CheckCircle2 : c.status === "incorrect" ? CircleX : ShieldAlert;
    const messageLines = c.message.split("\n\n");
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
        <Box tone={tone} icon={icon} title={c.title}>
          <p className="mt-1 text-sm whitespace-pre-line text-muted-foreground">
            {c.status === "error" && c.diagnostics.some((d) => d.severity === "error") ? messageLines[0] : c.message}
          </p>
          {c.status === "error" && <DiagnosticLines diags={c.diagnostics} onJump={onJump} />}
        </Box>
        {c.items.length > 0 && (
          <ul className="flex flex-col gap-1.5" aria-label="Einzelne Prüfungen">
            {c.items.map((it, i) => (
              <li
                key={i}
                className={cn(
                  "flex gap-2 rounded-md border px-2.5 py-1.5 text-sm",
                  !it.ok && "border-amber-300 bg-amber-50/60 dark:border-amber-800 dark:bg-amber-950/20",
                )}
              >
                {it.ok ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-label="bestanden" />
                ) : (
                  <XCircle className="mt-0.5 size-4 shrink-0 text-amber-600" aria-label="nicht bestanden" />
                )}
                <div className="min-w-0">
                  <p className={cn(!it.ok && "font-medium")}>{it.title}</p>
                  {!it.ok && it.message && <p className="text-muted-foreground whitespace-pre-line">{it.message}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  const r = state.result;
  switch (r.status) {
    case "ok":
      return (
        <div className="flex min-h-0 flex-1 flex-col gap-2">
          <p className="text-xs text-muted-foreground">
            Programm beendet · {Math.max(1, Math.round(r.durationMs)).toLocaleString("de-DE")} ms
          </p>
          <Console text={r.output} truncated={r.truncated} />
        </div>
      );
    case "runtime_error":
      return (
        <div className="flex min-h-0 flex-1 flex-col gap-2">
          <Box tone="error" icon={AlertTriangle} title="Laufzeitfehler – das Programm wurde abgebrochen">
            <p className="mt-1 text-sm">
              {r.error && runtimeExplanations[r.error.type] && (
                <span className="mb-1 block">{runtimeExplanations[r.error.type]}</span>
              )}
              <span className="font-mono text-xs">{r.error?.type}</span>
              <span className="text-xs text-muted-foreground">: {r.error?.message}</span>
              {r.error?.line && (
                <button
                  type="button"
                  className="ml-1 text-primary hover:underline"
                  onClick={() =>
                    onJump({
                      severity: "error",
                      code: "RUNTIME",
                      message: "",
                      startLine: r.error!.line!,
                      startColumn: 1,
                      endLine: r.error!.line!,
                      endColumn: 1,
                      file: r.error!.file,
                    })
                  }
                >
                  ({r.error.file ? `${r.error.file}, ` : ""}Zeile {r.error.line})
                </button>
              )}
            </p>
          </Box>
          <Console text={r.output} truncated={r.truncated} />
        </div>
      );
    case "compile_error":
    case "blocked":
      return (
        <Box
          tone="error"
          icon={XCircle}
          title={
            r.diagnostics.some((d) => d.code === "UEBUNG01")
              ? "Nicht zulässiger Code"
              : "Der Code lässt sich nicht übersetzen"
          }
        >
          <p className="mt-1 text-sm text-muted-foreground">
            Die Fehler sind im Editor rot unterstrichen. Zeigen Sie mit der Maus darauf, um die Meldung zu sehen.
          </p>
          <DiagnosticLines diags={r.diagnostics} onJump={onJump} />
          {r.messages?.map((m, i) => (
            <p key={i} className="mt-1 text-sm">
              {m}
            </p>
          ))}
        </Box>
      );
    case "no_main":
      return (
        <Box tone="neutral" icon={Info} title="Kein Hauptprogramm">
          <p className="mt-1 text-sm text-muted-foreground">
            Ihr Code enthält keine Methode <code className="font-mono">Main</code>, deshalb gibt es nichts auszuführen.
            Mit <strong>Lösung prüfen</strong> werden Ihre Klassen trotzdem getestet.
          </p>
        </Box>
      );
    case "timeout":
    case "crash":
      return (
        <Box tone="error" icon={r.status === "timeout" ? Clock : AlertTriangle} title={r.status === "timeout" ? "Zeitlimit überschritten" : "Programm abgestürzt"}>
          <p className="mt-1 text-sm">{r.message}</p>
        </Box>
      );
    case "unavailable":
      return (
        <Box tone="error" icon={ShieldAlert} title="C#-Umgebung nicht verfügbar">
          <p className="mt-1 text-sm">{r.message}</p>
        </Box>
      );
  }
}

export function ProblemList({ diags, onJump }: { diags: CodeDiagnostic[]; onJump: (d: CodeDiagnostic) => void }) {
  if (!diags.length)
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <CheckCircle2 className="size-4 text-emerald-600" aria-hidden /> Keine Probleme gefunden.
      </p>
    );
  const order = { error: 0, warning: 1, info: 2 } as const;
  const sorted = [...diags].sort((a, b) => order[a.severity] - order[b.severity] || (a.file ?? "").localeCompare(b.file ?? "") || a.startLine - b.startLine);
  return (
    <ul className="flex flex-col gap-1 overflow-y-auto text-sm" aria-label="Probleme im Code">
      {sorted.map((d, i) => (
        <li key={i}>
          <button
            type="button"
            onClick={() => onJump(d)}
            className="flex w-full items-start gap-2 rounded-md px-2 py-1 text-left hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {d.severity === "error" ? (
              <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-label="Fehler" />
            ) : d.severity === "warning" ? (
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-500" aria-label="Warnung" />
            ) : (
              <Info className="mt-0.5 size-4 shrink-0 text-sky-500" aria-label="Hinweis" />
            )}
            <span className="min-w-0">
              {d.message}{" "}
              <span className="font-mono text-xs whitespace-nowrap text-muted-foreground">
                [{d.code}] {d.file ? `${d.file}, ` : ""}Zeile {d.startLine}, Spalte {d.startColumn}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
