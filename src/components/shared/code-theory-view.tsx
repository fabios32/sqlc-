import { AlertTriangle, ArrowRight, BookMarked, Lightbulb, MessageCircle } from "lucide-react";
import { RichText } from "@/components/csharp/rich-text";
import { Button } from "@/components/ui/button";
import type { CodeTheoryBlock } from "@/lib/theory/types";

const boxes = {
  idea: { icon: MessageCircle, label: "Einfach erklärt", className: "border-violet-500/60 bg-violet-500/5" },
  rule: { icon: BookMarked, label: "Merke", className: "border-primary/60 bg-primary/5" },
  example: { icon: Lightbulb, label: "Beispiel", className: "border-emerald-500/60 bg-emerald-500/5" },
  pitfall: { icon: AlertTriangle, label: "Vorsicht", className: "border-amber-500/70 bg-amber-500/5" },
} as const;

function Block({ block }: { block: CodeTheoryBlock }) {
  if (block.kind === "text")
    return (
      <div className="text-sm">
        <RichText text={block.md} />
      </div>
    );
  const box = boxes[block.kind];
  const Icon = box.icon;
  return (
    <section className={`rounded-md border-l-4 p-3 text-sm ${box.className}`}>
      <h3 className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold">
        <Icon className="size-4 shrink-0" aria-hidden />
        <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">{box.label}</span>
        <span>{block.title}</span>
      </h3>
      <RichText text={block.md} />
    </section>
  );
}

interface Props {
  label: string;
  title: string;
  subtitle: string;
  blocks: CodeTheoryBlock[];
  taskCount: number;
  onStart: () => void;
}

/** Erklärseite einer SQL- oder C#-Lektion: einfach erklärt, Regeln, Beispiele, typische Fehler. */
export function CodeTheoryView({ label, title, subtitle, blocks, taskCount, onStart }: Props) {
  return (
    <article aria-labelledby="theory-title" className="mx-auto flex max-w-3xl flex-col gap-4 p-4 sm:p-6">
      <header>
        <p className="font-mono text-xs text-muted-foreground">
          {label} <span aria-hidden>/</span> Erklärung
        </p>
        <h1 id="theory-title" className="text-lg font-semibold">
          {title}
        </h1>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </header>
      {blocks.map((b, i) => (
        <Block key={i} block={b} />
      ))}
      <div className="flex items-center gap-3 border-t pt-4">
        <Button onClick={onStart}>
          Zu den Aufgaben <ArrowRight aria-hidden />
        </Button>
        <span className="text-xs text-muted-foreground">{taskCount} Aufgaben in dieser Lektion</span>
      </div>
    </article>
  );
}
