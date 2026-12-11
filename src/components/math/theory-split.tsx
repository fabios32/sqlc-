"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { MathLesson } from "@/lib/math/types";
import { TheoryView } from "./theory-view";

/**
 * Erklärung als zweites Fenster neben der Aufgabe (Splitscreen). Zeigt zuerst die Lektion der
 * aktuellen Aufgabe; über die Auswahl lässt sich jede andere Erklärung danebenlegen.
 */
export function TheorySplitPanel({ lessons, lessonId, onClose }: { lessons: MathLesson[]; lessonId: string; onClose: () => void }) {
  const [shownId, setShownId] = useState(lessonId);
  const [prevLessonId, setPrevLessonId] = useState(lessonId);
  if (prevLessonId !== lessonId) {
    // Neue Aufgabe aus einer anderen Lektion: deren Erklärung zeigen
    setPrevLessonId(lessonId);
    setShownId(lessonId);
  }
  const lesson = lessons.find((l) => l.id === shownId) ?? lessons[0];
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [shownId]);

  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <div className="flex shrink-0 items-center gap-2 border-b bg-chrome px-2 py-1.5">
        <BookOpen className="ml-1 size-4 shrink-0 text-muted-foreground" aria-hidden />
        <label className="sr-only" htmlFor="split-lesson">
          Erklärung auswählen
        </label>
        <select
          id="split-lesson"
          value={lesson.id}
          onChange={(e) => setShownId(e.target.value)}
          className="h-7 min-w-0 flex-1 truncate rounded-md border bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          {lessons.map((l) => (
            <option key={l.id} value={l.id}>
              {l.label} · {l.title}
            </option>
          ))}
        </select>
        <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Erklärung schließen" title="Erklärung schließen">
          <X aria-hidden />
        </Button>
      </div>
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto p-4">
        <TheoryView lesson={lesson} compact />
      </div>
    </div>
  );
}

const MIN_W = 320;
const MIN_MAIN = 360;

/** Ziehbare Trennlinie zwischen Aufgabe und Erklärung (nur ab Tablet-Breite). */
export function SplitHandle({ width, onWidth }: { width: number; onWidth: (w: number) => void }) {
  const drag = useRef<{ x: number; w: number; max: number } | null>(null);
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Breite der Erklärung ändern"
      aria-valuenow={Math.round(width)}
      tabIndex={0}
      className="group relative hidden w-1.5 shrink-0 cursor-col-resize touch-none bg-border/60 outline-none hover:bg-primary/40 focus-visible:bg-primary/60 md:block"
      onPointerDown={(e) => {
        // Von der tatsächlich angezeigten Breite ausgehen (CSS begrenzt sie auf kleinen Bildschirmen)
        const parent = e.currentTarget.parentElement;
        const panel = e.currentTarget.nextElementSibling as HTMLElement | null;
        drag.current = { x: e.clientX, w: panel?.offsetWidth ?? width, max: (parent?.clientWidth ?? 1200) - MIN_MAIN };
        e.preventDefault(); // kein Markieren von Text beim Ziehen
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        onWidth(Math.max(MIN_W, Math.min(d.max, d.w - (e.clientX - d.x))));
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") onWidth(width + 40);
        if (e.key === "ArrowRight") onWidth(Math.max(MIN_W, width - 40));
      }}
    >
      <span className="absolute top-1/2 left-1/2 h-8 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-muted-foreground/50 group-hover:bg-primary" aria-hidden />
    </div>
  );
}
