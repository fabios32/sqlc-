import type { PublicTask } from "@/lib/types";

/** Aufgabentext und erwartete Ausgabespalten einer SQL-Aufgabe. */
export function SqlTaskDetails({ task }: { task: PublicTask }) {
  return (
    <>
      <p className="leading-relaxed">{task.description}</p>

      <div className="rounded-lg border bg-muted/30 p-3 text-sm">
        <p className="font-medium">Erwartete Ausgabespalten</p>
        <ol className="mt-1.5 flex flex-wrap gap-1.5" aria-label="Spalten in dieser Reihenfolge">
          {task.expectedColumns.map((c, i) => (
            <li key={c} className="rounded border bg-background px-1.5 py-0.5 font-mono text-xs">
              <span className="text-muted-foreground">{i + 1}.</span> {c}
            </li>
          ))}
        </ol>
        <p className="mt-2 text-xs text-muted-foreground">
          {task.sortRequired
            ? "Die Reihenfolge der Zeilen wird geprüft (Sortierung laut Aufgabe)."
            : "Die Reihenfolge der Zeilen spielt keine Rolle."}{" "}
          Groß-/Kleinschreibung der Spaltennamen ist egal.
        </p>
      </div>
    </>
  );
}
