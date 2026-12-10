import { AlertTriangle, ArrowRight, BookMarked, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { MathLesson, TheoryBlock } from "@/lib/math/types";
import { MathText } from "./math-text";
import { Plot } from "./plot";

const boxes = {
  rule: { icon: BookMarked, label: "Merke", className: "border-primary/60 bg-primary/5" },
  example: { icon: Lightbulb, label: "Beispiel", className: "border-emerald-500/60 bg-emerald-500/5" },
  pitfall: { icon: AlertTriangle, label: "Vorsicht", className: "border-amber-500/70 bg-amber-500/5" },
} as const;

function Block({ block }: { block: TheoryBlock }) {
  if (block.kind === "text") return <MathText md={block.md} />;
  if (block.kind === "plot") return <Plot spec={block.plot} />;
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
export function TheoryView({ lesson, onStart }: { lesson: MathLesson; onStart: () => void }) {
  return (
    <article aria-labelledby="theory-title" className="flex flex-col gap-4">
      <header>
        <p className="font-mono text-xs text-muted-foreground">
          {lesson.label} <span aria-hidden>/</span> Erklärung
        </p>
        <h1 id="theory-title" className="text-lg font-semibold">
          {lesson.title}
        </h1>
        <p className="text-sm text-muted-foreground">{lesson.subtitle}</p>
      </header>
      {lesson.theory.map((b, i) => (
        <Block key={i} block={b} />
      ))}
      <div className="flex items-center gap-3 border-t pt-4">
        <Button onClick={onStart}>
          Zu den Aufgaben <ArrowRight aria-hidden />
        </Button>
        <span className="text-xs text-muted-foreground">{lesson.tasks.length} Aufgaben in dieser Lektion</span>
      </div>
    </article>
  );
}
