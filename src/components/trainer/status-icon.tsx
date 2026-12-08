import { CheckCircle2, Circle, CircleDashed } from "lucide-react";
import type { TaskStatus } from "@/lib/progress/model";
import { cn } from "@/lib/utils";

export const statusLabel: Record<TaskStatus, string> = {
  unsolved: "ungelöst",
  in_progress: "in Bearbeitung",
  solved: "gelöst",
};

export function StatusIcon({ status, className }: { status: TaskStatus; className?: string }) {
  const common = cn("size-4 shrink-0", className);
  if (status === "solved")
    return <CheckCircle2 className={cn(common, "text-emerald-600 dark:text-emerald-400")} aria-label="gelöst" />;
  if (status === "in_progress")
    return <CircleDashed className={cn(common, "text-amber-600 dark:text-amber-400")} aria-label="in Bearbeitung" />;
  return <Circle className={cn(common, "text-muted-foreground/60")} aria-label="ungelöst" />;
}
