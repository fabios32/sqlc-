import { AlertTriangle, ArrowRight, BookMarked, Lightbulb, MessageCircle, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { MathLesson, TheoryBlock } from "@/lib/math/types";
import { Figure } from "./figures";
import { GraphBoard } from "./graph-board";
import { MathText } from "./math-text";
import { Plot } from "./plot";

const boxes = {
  idea: { icon: MessageCircle, label: "Einfach erklärt", className: "border-violet-500/60 bg-violet-500/5" },
  rule: { icon: BookMarked, label: "Merke", className: "border-primary/60 bg-primary/5" },
  example: { icon: Lightbulb, label: "Beispiel", className: "border-emerald-500/60 bg-emerald-500/5" },
  pitfall: { icon: AlertTriangle, label: "Vorsicht", className: "border-amber-500/70 bg-amber-500/5" },
} as const;

function Block({ block }: { block: TheoryBlock }) {
  if (block.kind === "text") return <MathText md={block.md} />;
  if (block.kind === "plot") return <Plot spec={block.plot} />;
  if (block.kind === "figure") return <Figure spec={block.figure} />;
  if (block.kind === "explore")
    return (
      <section className="rounded-md border-l-4 border-sky-500/70 bg-sky-500/5 p-3">
        <h3 className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold">
          <SlidersHorizontal className="size-4" aria-hidden />
          <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">Ausprobieren</span>
          <span>{block.title}</span>
        </h3>
        <MathText md={block.md} />
        <GraphBoard className="mt-2" initialFns={block.fns} params={block.params} initialView={block.view} editable={false} height={280} />
      </section>
    );
  const box = boxes[block.kind];
  const Icon = box.icon;
  return (
    <section className={`rounded-md border-l-4 p-3 ${box.className}`}>
      <h3 className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold">
        <Icon className="size-4" aria-hidden />
        <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">{box.label}</span>
        <span>{block.title}</span>
      </h3>
      <MathText md={block.md} />
    </section>
  );
}

/** Erklärseite einer Lektion: Regeln, Beispiele, typische Fehler und Graphen. */
export function TheoryView({ lesson, onStart, compact = false }: { lesson: MathLesson; onStart?: () => void; compact?: boolean }) {
  const titleId = compact ? "split-theory-title" : "theory-title";
  return (
    <article aria-labelledby={titleId} className="flex flex-col gap-4">
      <header>
        <p className="font-mono text-xs text-muted-foreground">
          {lesson.label} <span aria-hidden>/</span> Erklärung
        </p>
        <h1 id={titleId} className="text-lg font-semibold">
          {lesson.title}
        </h1>
        <p className="text-sm text-muted-foreground">{lesson.subtitle}</p>
      </header>
      {lesson.theory.map((b, i) => (
        <Block key={i} block={b} />
      ))}
      {onStart && (
        <div className="flex items-center gap-3 border-t pt-4">
          <Button onClick={onStart}>
            Zu den Aufgaben <ArrowRight aria-hidden />
          </Button>
          <span className="text-xs text-muted-foreground">{lesson.tasks.length} Aufgaben in dieser Lektion</span>
        </div>
      )}
    </article>
  );
}
