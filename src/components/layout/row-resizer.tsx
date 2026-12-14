"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Höhe in Pixeln, im Browser gespeichert (nach dem Mounten gelesen, Hydration-sicher). */
export function useStoredHeight(key: string, initial: number): [number, (h: number) => void] {
  const [height, setHeight] = useState(initial);
  useEffect(() => {
    const v = Number(localStorage.getItem(key));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (v > 0) setHeight(v);
  }, [key]);
  const update = (h: number) => {
    setHeight(h);
    try {
      localStorage.setItem(key, String(Math.round(h)));
    } catch {
      /* Speicher voll oder gesperrt: Höhe gilt nur für diese Sitzung */
    }
  };
  return [height, update];
}

/** Platz, der unter dem Editor mindestens für die Ausgabe bleibt. */
const MIN_BELOW = 140;

/**
 * Waagerechte, ziehbare Trennlinie zwischen Editor (oben) und Ausgabe (unten).
 * Ziehen mit Maus oder Finger, Pfeiltasten verändern die Höhe in 20-px-Schritten, Doppelklick setzt zurück.
 */
export function RowResizer({
  height,
  onHeight,
  min = 120,
  reset,
  label = "Höhe des Editors ändern",
  className,
}: {
  height: number;
  onHeight: (h: number) => void;
  min?: number;
  reset: number;
  label?: string;
  className?: string;
}) {
  const drag = useRef<{ y: number; h: number; max: number } | null>(null);
  const maxOf = (el: HTMLElement) => {
    const parent = el.parentElement;
    const avail = parent ? parent.clientHeight : 0;
    // Im scrollenden Handy-Layout hat der Elternbereich keine feste Höhe: dann großzügig begrenzen
    return avail > min + MIN_BELOW + 80 ? avail - MIN_BELOW - 80 : Math.max(min, window.innerHeight - MIN_BELOW);
  };
  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      aria-label={label}
      aria-valuenow={Math.round(height)}
      tabIndex={0}
      title="Ziehen, um die Höhe zu ändern (Doppelklick: zurücksetzen)"
      className={cn(
        "relative h-1.5 shrink-0 cursor-row-resize touch-none bg-border/70 outline-none hover:bg-primary/40 focus-visible:bg-primary/60",
        "after:absolute after:inset-x-0 after:-top-1.5 after:-bottom-1.5",
        className,
      )}
      onPointerDown={(e) => {
        drag.current = { y: e.clientY, h: height, max: maxOf(e.currentTarget) };
        e.preventDefault(); // kein Markieren von Text beim Ziehen
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const body = d.h + (e.clientY - d.y);
        onHeight(Math.min(d.max, Math.max(min, body)));
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      onDoubleClick={() => onHeight(reset)}
      onKeyDown={(e) => {
        if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
        e.preventDefault();
        const max = maxOf(e.currentTarget);
        onHeight(Math.min(max, Math.max(min, height + (e.key === "ArrowDown" ? 20 : -20))));
      }}
    />
  );
}
