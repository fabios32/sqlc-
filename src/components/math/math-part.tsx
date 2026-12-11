"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, ChevronRight, CircleAlert, XCircle } from "lucide-react";
import type { PartResult } from "@/lib/math/check";
import { parse, ParseError, toTex } from "@/lib/math/expr";
import { type MathPart, PART_LETTERS } from "@/lib/math/types";
import { cn } from "@/lib/utils";
import { GraphBoard } from "./graph-board";
import { MathText, Tex } from "./math-text";

const placeholders: Record<"number" | "set" | "expr", string> = {
  number: "Zahl oder Rechnung, z. B. 1/8, 230/0,8 oder ln(5)/ln(2)",
  set: "Lösungen mit Semikolon trennen, z. B. 1; 2 – oder: keine",
  expr: "Funktionsterm, z. B. 2*3^x",
};

/** Zeigt, wie die Eingabe verstanden wird (als Formel), bzw. was daran nicht stimmt. */
function Preview({ value, kind }: { value: string; kind: "number" | "set" | "expr" }) {
  const preview = useMemo(() => {
    if (!value.trim()) return null;
    try {
      if (kind === "set") {
        if (/^\s*(keine|\{\s*\}|∅)/i.test(value)) return { tex: "\\text{keine Lösung}" };
        const items = value.replace(/^\s*L\s*=\s*/i, "").replace(/^\{(.*)\}$/, "$1").split(/;|\bund\b|\boder\b/i).filter((s) => s.trim());
        return { tex: `\\{\\, ${items.map((i) => toTex(parse(i))).join(";\\ ")} \\,\\}` };
      }
      return { tex: toTex(parse(value)) };
    } catch (e) {
      return { error: e instanceof ParseError ? e.message : "Eingabe nicht lesbar." };
    }
  }, [value, kind]);
  if (!preview) return null;
  return (
    <div className="flex min-h-6 items-center gap-2 text-xs text-muted-foreground" aria-live="polite">
      {"tex" in preview ? (
        <>
          <span className="font-mono">Vorschau:</span>
          <Tex tex={preview.tex!} className="text-sm text-foreground" />
        </>
      ) : (
        <span>{preview.error}</span>
      )}
    </div>
  );
}

interface Props {
  part: MathPart;
  index: number;
  value: string | number | undefined;
  onChange: (value: string | number) => void;
  /** Rückmeldung der letzten Prüfung (nur wenn die Eingabe seither unverändert ist). */
  result: PartResult | null;
  onFocusInput: (el: HTMLInputElement) => void;
  onSubmit: () => void;
  /** Erklärung immer zeigen (z. B. nach Ansicht der Musterlösung). */
  revealExplain: boolean;
}

export function MathPartCard({ part, index, value, onChange, result, onFocusInput, onSubmit, revealExplain }: Props) {
  const [explainOpen, setExplainOpen] = useState(false);
  const letter = `${PART_LETTERS[index]})`;
  const inputId = `part-${index}`;
  const ok = result?.status === "correct";
  const bad = result && (result.status === "wrong" || result.status === "invalid");
  const canExplain = ok || revealExplain;

  return (
    <li
      className={cn(
        "rounded-md border bg-card p-3 transition-colors",
        ok && "border-emerald-500/60 bg-emerald-500/5",
        bad && "border-destructive/50",
      )}
    >
      <div className="flex gap-2">
        <span className="mt-0.5 font-mono text-sm font-semibold text-muted-foreground">{letter}</span>
        <div className="min-w-0 flex-1">
          <MathText md={part.prompt} />
          <div className="mt-2">
            {part.kind === "points" ? (
              <PointsInput part={part} value={value} onChange={onChange} solved={ok} />
            ) : part.kind === "slider" ? (
              <SliderInput part={part} value={value} onChange={onChange} />
            ) : part.kind === "choice" ? (
              <fieldset className="flex flex-wrap gap-2">
                <legend className="sr-only">Antwort {letter}</legend>
                {part.options.map((opt, i) => (
                  <label
                    key={i}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded border bg-background px-2.5 py-1.5 text-sm hover:bg-muted has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                    )}
                  >
                    <input type="radio" name={`choice-${index}`} className="accent-[var(--primary)]" checked={value === i} onChange={() => onChange(i)} />
                    <MathText md={opt} className="text-sm" />
                  </label>
                ))}
              </fieldset>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <label htmlFor={inputId} className="sr-only">
                    Antwort {letter}
                  </label>
                  <input
                    id={inputId}
                    type="text"
                    inputMode="text"
                    autoComplete="off"
                    spellCheck={false}
                    value={typeof value === "string" ? value : ""}
                    onChange={(e) => onChange(e.target.value)}
                    onFocus={(e) => onFocusInput(e.currentTarget)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        onSubmit();
                      }
                    }}
                    placeholder={placeholders[part.kind]}
                    aria-invalid={bad ? true : undefined}
                    className="h-9 w-full min-w-0 rounded-md border bg-background px-2.5 font-mono text-sm shadow-xs outline-none placeholder:font-sans placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 aria-invalid:border-destructive"
                  />
                  {part.kind === "number" && part.unit && <span className="shrink-0 text-sm text-muted-foreground">{part.unit}</span>}
                </div>
                <Preview value={typeof value === "string" ? value : ""} kind={part.kind} />
              </>
            )}
          </div>

          {result && result.status !== "empty" && (
            <p
              role="status"
              className={cn(
                "mt-2 flex items-start gap-1.5 text-sm",
                ok ? "text-emerald-700 dark:text-emerald-400" : result.status === "invalid" ? "text-amber-700 dark:text-amber-400" : "text-destructive",
              )}
            >
              {ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden /> : result.status === "invalid" ? <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> : <XCircle className="mt-0.5 size-4 shrink-0" aria-hidden />}
              <span>{ok ? "Richtig!" : result.message}</span>
            </p>
          )}

          {revealExplain && (
            <div className="mt-2">
              <p className="text-xs font-medium text-primary">So wird gerechnet</p>
              <MathText md={part.explain} className="mt-1.5 rounded bg-muted/50 p-2.5" />
            </div>
          )}
          {canExplain && !revealExplain && (
            <div className="mt-2">
              <button
                type="button"
                onClick={() => setExplainOpen((o) => !o)}
                aria-expanded={explainOpen}
                className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <ChevronRight className={cn("size-3.5 transition-transform", explainOpen && "rotate-90")} aria-hidden />
                So wird gerechnet
              </button>
              {explainOpen && <MathText md={part.explain} className="mt-1.5 rounded bg-muted/50 p-2.5" />}
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

function readJson<T>(value: string | number | undefined, fallback: T): T {
  if (typeof value !== "string" || !value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

/** Zeichenaufgabe: Punkte an den gestrichelten Stellen setzen; nach dem Lösen erscheint der echte Graph. */
function PointsInput({
  part,
  value,
  onChange,
  solved,
}: {
  part: Extract<MathPart, { kind: "points" }>;
  value: string | number | undefined;
  onChange: (v: string) => void;
  solved: boolean;
}) {
  const points = readJson<[number, number][]>(value, []);
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-xs text-muted-foreground">
        Setzen Sie die Punkte auf den gestrichelten Linien (x = {part.xs.map((x) => String(x).replace(".", ",")).join("; ")}). Die Punkte rasten im Abstand{" "}
        {String(part.snap[1]).replace(".", ",")} ein. Einen Punkt anklicken entfernt ihn, Ziehen verschiebt ihn.
      </p>
      <GraphBoard
        key={solved ? "solved" : "open"}
        editable={false}
        initialView={part.view}
        initialFns={solved ? [{ expr: part.fn, color: 2, locked: true, label: "Graph" }] : []}
        pointsMode={{ xs: part.xs, snap: part.snap, points, onChange: (p) => onChange(JSON.stringify(p)), connect: true }}
        height={300}
        ariaLabel="Koordinatensystem zum Zeichnen"
      />
      {points.length > 0 && (
        <button type="button" onClick={() => onChange("[]")} className="self-start text-xs text-muted-foreground underline-offset-2 hover:underline">
          Alle Punkte löschen
        </button>
      )}
    </div>
  );
}

/** Schieberegler-Aufgabe: eigener Graph (durchgezogen) soll auf dem Zielgraphen (gestrichelt) liegen. */
function SliderInput({
  part,
  value,
  onChange,
}: {
  part: Extract<MathPart, { kind: "slider" }>;
  value: string | number | undefined;
  onChange: (v: string) => void;
}) {
  const current = readJson<Record<string, number>>(value, {});
  const params = Object.fromEntries(Object.entries(part.params).map(([k, v]) => [k, { ...v, value: current[k] ?? v.value }]));
  const targetExpr = Object.entries(part.target).reduce((e, [k, v]) => e.replace(new RegExp(`(?<![a-z])${k}(?![a-z])`, "gi"), `(${v})`), part.template);
  return (
    <GraphBoard
      editable={false}
      initialView={part.view}
      initialFns={[
        { expr: targetExpr, color: 1, locked: true, dashed: true, label: "Ziel" },
        { expr: part.template, color: 0, locked: true, label: "Ihr Graph" },
      ]}
      params={params}
      onParamsChange={(v) => onChange(JSON.stringify(v))}
      height={300}
      ariaLabel="Koordinatensystem mit Zielgraph"
    />
  );
}
