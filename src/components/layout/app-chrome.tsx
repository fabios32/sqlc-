"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Code2, Cpu, Database, Menu, Moon, Sigma, Sun, Trash2, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useThemeMode } from "@/hooks/use-theme-mode";
import { cn } from "@/lib/utils";

export type Area = "sql" | "csharp" | "mathe" | "elt" | "rst";

const areas: { id: Area; href: string; label: string; icon: typeof Database }[] = [
  { id: "sql", href: "/sql", label: "SQL", icon: Database },
  { id: "csharp", href: "/csharp", label: "C#", icon: Code2 },
  { id: "mathe", href: "/mathe", label: "Mathe", icon: Sigma },
  { id: "elt", href: "/elt", label: "ELT", icon: Zap },
  { id: "rst", href: "/rst", label: "RST", icon: Cpu },
];

/** Kleines Logo: Eingabeaufforderung als Wortmarke, keine Bildmarke. */
export function Brand({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link
      href="/"
      className={cn(
        "flex items-center gap-1.5 rounded px-1.5 py-0.5 font-mono text-sm font-semibold tracking-tight hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        className,
      )}
      aria-label="Zur Startseite"
      title="Zur Startseite"
    >
      <span className="text-primary" aria-hidden>
        &gt;_
      </span>
      <span className={cn(compact && "hidden sm:inline")}>übungen</span>
    </Link>
  );
}

interface HeaderProps {
  area: Area;
  solved: number;
  total: number;
  navOpen: boolean;
  onToggleNav: () => void;
  onReset: () => void;
  resetLabel: string;
  /** Zusätzliche Knöpfe oben rechts, z. B. der Taschenrechner. */
  actions?: ReactNode;
}

/** Obere Leiste: Startseite, Bereichsreiter, Fortschritt, Design, Zurücksetzen. */
export function AppHeader({ area, solved, total, navOpen, onToggleNav, onReset, resetLabel, actions }: HeaderProps) {
  const { dark, toggle } = useThemeMode();
  return (
    <header className="flex h-10 shrink-0 items-stretch border-b bg-chrome pr-2 pl-1">
      <Button
        variant="ghost"
        size="icon-sm"
        className="self-center lg:hidden"
        onClick={onToggleNav}
        aria-expanded={navOpen}
        aria-controls="mobile-nav"
        aria-label={navOpen ? "Aufgabenliste schließen" : "Aufgabenliste öffnen"}
      >
        {navOpen ? <X /> : <Menu />}
      </Button>
      <Brand className="mr-1 self-center sm:mr-3" compact />
      <nav aria-label="Bereich" className="flex items-stretch">
        {areas.map((a) => {
          const active = a.id === area;
          const Icon = a.icon;
          return (
            <Link
              key={a.id}
              href={a.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex items-center gap-1.5 border-x border-transparent px-2 text-sm sm:px-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset",
                active
                  ? "border-border bg-background font-medium text-foreground after:absolute after:inset-x-0 after:top-0 after:h-0.5 after:bg-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="hidden size-3.5 min-[420px]:block" aria-hidden />
              {a.label}
            </Link>
          );
        })}
      </nav>
      <div className="ml-auto flex items-center gap-1">
        <span className="mr-2 hidden font-mono text-xs text-muted-foreground tabular-nums sm:inline" title="Gelöste Aufgaben in diesem Bereich">
          {solved}/{total} gelöst
        </span>
        {actions}
        <Button variant="ghost" size="icon-sm" onClick={toggle} aria-label={dark ? "Helles Design" : "Dunkles Design"} title={dark ? "Helles Design" : "Dunkles Design"}>
          {dark ? <Sun /> : <Moon />}
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={onReset} aria-label={resetLabel} title={resetLabel}>
          <Trash2 />
        </Button>
      </div>
    </header>
  );
}

/** Untere Statusleiste wie in einer Entwicklungsumgebung. */
export function StatusBar({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <footer
      className="flex h-6 shrink-0 items-center gap-4 border-t bg-chrome px-3 font-mono text-[11px] text-muted-foreground"
      aria-label="Statusleiste"
    >
      <div className="flex min-w-0 items-center gap-4 truncate">{left}</div>
      <div className="ml-auto flex items-center gap-4 whitespace-nowrap">{right}</div>
    </footer>
  );
}

/** Fehler-/Warnungszähler für die Statusleiste. */
export function ProblemCounter({ errors, warnings, onClick }: { errors: number; warnings: number; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2 rounded px-1 hover:bg-muted hover:text-foreground"
      title="Probleme im Code"
      aria-label={`${errors} Fehler, ${warnings} Warnungen`}
    >
      <span className={cn(errors > 0 && "text-destructive")}>✕ {errors}</span>
      <span className={cn(warnings > 0 && "text-amber-600 dark:text-amber-400")}>⚠ {warnings}</span>
    </button>
  );
}
