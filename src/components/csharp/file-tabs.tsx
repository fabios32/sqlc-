"use client";

import { useState } from "react";
import { FileCode2, FilePlus2, Pencil, X } from "lucide-react";
import { MAIN_FILE, MAX_FILES } from "@/lib/csharp-files";
import { cn } from "@/lib/utils";

interface Props {
  files: string[];
  active: string;
  /** Fehler je Datei (für das rote Zählerchen am Reiter). */
  errors: Record<string, number>;
  /** Dateien, die die Aufgabe verlangt und die noch fehlen. */
  missing: string[];
  onSelect: (name: string) => void;
  /** Liefert eine Fehlermeldung oder null, wenn die Datei angelegt wurde. */
  onAdd: (name: string) => string | null;
  onRename: (from: string, to: string) => string | null;
  onDelete: (name: string) => void;
}

/** Eingabefeld für einen Dateinamen (neue Datei oder Umbenennen). */
function NameInput({ initial, onSubmit, onCancel }: { initial: string; onSubmit: (name: string) => string | null; onCancel: () => void }) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const submit = () => {
    let name = value.trim();
    if (!name) return onCancel();
    if (!/\.cs$/i.test(name)) name += ".cs";
    const err = onSubmit(name);
    if (err) setError(err);
  };
  return (
    <span className="relative flex items-center px-1">
      <input
        autoFocus
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setError(null);
        }}
        onFocus={(e) => e.currentTarget.setSelectionRange(0, e.currentTarget.value.replace(/\.cs$/, "").length)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            submit();
          }
          if (e.key === "Escape") onCancel();
        }}
        onBlur={() => (value.trim() && value.trim() !== initial ? submit() : onCancel())}
        aria-label="Dateiname"
        aria-invalid={!!error}
        placeholder="Name.cs"
        className="h-6 w-36 rounded border bg-background px-1.5 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/40 aria-invalid:border-destructive"
      />
      {error && (
        <span role="alert" className="absolute top-full left-1 z-20 mt-1 rounded border border-destructive/40 bg-background px-2 py-1 text-[11px] whitespace-nowrap text-destructive shadow">
          {error}
        </span>
      )}
    </span>
  );
}

/** Reiter über dem C#-Editor: eine Datei pro Reiter, neue Dateien mit „+“. */
export function FileTabs({ files, active, errors, missing, onSelect, onAdd, onRename, onDelete }: Props) {
  const [adding, setAdding] = useState(false);
  const [renaming, setRenaming] = useState<string | null>(null);
  const full = files.length >= MAX_FILES;

  return (
    <div className="flex min-h-8 shrink-0 items-stretch overflow-x-auto border-b bg-chrome/60 text-xs" role="tablist" aria-label="Dateien">
      {files.map((name) =>
        renaming === name ? (
          <NameInput
            key={name}
            initial={name}
            onSubmit={(to) => {
              if (to === name) {
                setRenaming(null);
                return null;
              }
              const err = onRename(name, to);
              if (!err) setRenaming(null);
              return err;
            }}
            onCancel={() => setRenaming(null)}
          />
        ) : (
          <div
            key={name}
            className={cn(
              "group flex items-center border-r",
              name === active ? "bg-background text-foreground shadow-[inset_0_2px_0_var(--color-primary)]" : "text-muted-foreground hover:bg-muted/60",
            )}
          >
            <button
              type="button"
              role="tab"
              aria-selected={name === active}
              onClick={() => onSelect(name)}
              onDoubleClick={() => name !== MAIN_FILE && setRenaming(name)}
              title={name === MAIN_FILE ? "Hauptprogramm mit Main" : "Doppelklick zum Umbenennen"}
              className="flex h-full items-center gap-1.5 py-1 pr-1.5 pl-2.5 font-mono"
            >
              <FileCode2 className="size-3.5 text-violet-500" aria-hidden />
              {name}
              {errors[name] > 0 && (
                <span className="rounded-full bg-destructive px-1.5 text-[10px] font-semibold text-white tabular-nums" aria-label={`${errors[name]} Fehler`}>
                  {errors[name]}
                </span>
              )}
            </button>
            {name !== MAIN_FILE && (
              <>
                <button
                  type="button"
                  onClick={() => setRenaming(name)}
                  className={cn("rounded p-0.5 hover:bg-muted", name === active ? "opacity-70" : "opacity-0 group-hover:opacity-70 focus-visible:opacity-100")}
                  aria-label={`${name} umbenennen`}
                  title="Umbenennen"
                >
                  <Pencil className="size-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(name)}
                  className={cn("mr-1 rounded p-0.5 hover:bg-muted hover:text-destructive", name === active ? "opacity-70" : "opacity-0 group-hover:opacity-70 focus-visible:opacity-100")}
                  aria-label={`${name} löschen`}
                  title="Datei löschen"
                >
                  <X className="size-3.5" />
                </button>
              </>
            )}
          </div>
        ),
      )}

      {!adding &&
        !full &&
        missing.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => onAdd(name)}
            className="m-1 flex items-center gap-1 rounded border border-dashed px-2 font-mono text-muted-foreground hover:border-primary hover:text-foreground"
            title={`Die Aufgabe verlangt ${name} – jetzt anlegen`}
          >
            <FilePlus2 className="size-3.5" aria-hidden /> {name}
          </button>
        ))}

      {adding ? (
        <NameInput
          initial=""
          onSubmit={(name) => {
            const err = onAdd(name);
            if (!err) setAdding(false);
            return err;
          }}
          onCancel={() => setAdding(false)}
        />
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          disabled={full}
          className="flex items-center gap-1 px-2.5 text-muted-foreground hover:bg-muted/60 hover:text-foreground disabled:opacity-40"
          title={full ? `Höchstens ${MAX_FILES} Dateien` : "Neue Datei anlegen (z. B. eine Klasse in Konto.cs)"}
          aria-label="Neue Datei"
        >
          <FilePlus2 className="size-3.5" aria-hidden /> <span className="hidden sm:inline">Neue Datei</span>
        </button>
      )}
    </div>
  );
}
