"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { CellValue, ResultColumn } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface SortState {
  column: string;
  dir: "asc" | "desc";
}

interface Props {
  columns: ResultColumn[];
  rows: CellValue[][];
  /** Nummer der ersten Zeile (für die Zeilennummern-Spalte). */
  firstRowNumber?: number;
  /** Wenn gesetzt, sind Spaltenköpfe sortierbar. */
  sort?: SortState | null;
  onSort?: (column: string) => void;
  caption?: string;
  className?: string;
}

export function CellContent({ value, kind }: { value: CellValue; kind: ResultColumn["kind"] }) {
  if (value === null) {
    return (
      <span className="rounded bg-muted px-1 py-px font-mono text-[0.7rem] font-semibold text-muted-foreground">
        NULL
      </span>
    );
  }
  if (value === "") return <span className="text-muted-foreground italic">(leer)</span>;
  return <span className={cn(kind === "number" && "tabular-nums")}>{String(value)}</span>;
}

/** Ergebnistabelle mit fixierter Kopfzeile, NULL-Kennzeichnung und optionaler Sortierung. */
export function ResultTable({ columns, rows, firstRowNumber = 1, sort, onSort, caption, className }: Props) {
  return (
    <div className={cn("relative overflow-auto rounded-lg border", className)}>
      <table className="w-full border-collapse text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="sticky top-0 z-10 bg-muted/95 backdrop-blur">
          <tr>
            <th scope="col" className="w-10 border-b px-2 py-1.5 text-right text-xs font-medium text-muted-foreground">
              <span className="sr-only">Zeile</span>#
            </th>
            {columns.map((c, i) => {
              const active = sort?.column === c.name;
              const ariaSort = active ? (sort!.dir === "asc" ? "ascending" : "descending") : undefined;
              return (
                <th
                  key={`${c.name}-${i}`}
                  scope="col"
                  aria-sort={onSort ? (ariaSort ?? "none") : undefined}
                  className={cn(
                    "border-b px-3 py-1.5 text-left font-semibold whitespace-nowrap",
                    c.kind === "number" && "text-right",
                  )}
                >
                  {onSort ? (
                    <button
                      type="button"
                      onClick={() => onSort(c.name)}
                      className="inline-flex items-center gap-1 rounded hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      title={`Nach ${c.name} sortieren`}
                    >
                      {c.name}
                      {active ? (
                        sort!.dir === "asc" ? (
                          <ArrowUp className="size-3.5" aria-hidden />
                        ) : (
                          <ArrowDown className="size-3.5" aria-hidden />
                        )
                      ) : (
                        <ArrowUpDown className="size-3.5 opacity-40" aria-hidden />
                      )}
                    </button>
                  ) : (
                    <span title={c.typeName}>{c.name}</span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="font-mono text-[0.8rem]">
          {rows.map((r, ri) => (
            <tr key={ri} className="odd:bg-background even:bg-muted/30 hover:bg-primary/5">
              <td className="border-b px-2 py-1 text-right text-xs text-muted-foreground tabular-nums">
                {firstRowNumber + ri}
              </td>
              {r.map((v, ci) => (
                <td
                  key={ci}
                  className={cn(
                    "border-b px-3 py-1 whitespace-nowrap",
                    columns[ci]?.kind === "number" && "text-right",
                  )}
                >
                  <CellContent value={v} kind={columns[ci]?.kind ?? "other"} />
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length + 1} className="px-3 py-6 text-center font-sans text-muted-foreground">
                Keine Zeilen – das Ergebnis ist leer.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
