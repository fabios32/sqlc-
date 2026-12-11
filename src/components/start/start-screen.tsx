"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Code2, Cpu, Database, Moon, Sigma, Sun, Zap } from "lucide-react";
import { Brand, StatusBar } from "@/components/layout/app-chrome";
import { Button } from "@/components/ui/button";
import { useThemeMode } from "@/hooks/use-theme-mode";
import { emptyProgress, lessonStats, type ProgressState } from "@/lib/progress/model";
import { CSHARP_STORAGE_KEY, ELT_STORAGE_KEY, LocalStorageProgressStore, MATH_STORAGE_KEY, RST_STORAGE_KEY, STORAGE_KEY } from "@/lib/progress/store";
import { cn } from "@/lib/utils";

interface LessonSummary {
  label: string;
  title: string;
  taskIds: string[];
}

interface Track {
  href: string;
  icon: typeof Database;
  name: string;
  context: string;
  description: string;
  lessons: LessonSummary[];
  progress: ProgressState;
}

function TrackRow({ track }: { track: Track }) {
  const all = track.lessons.flatMap((l) => l.taskIds);
  const total = lessonStats(track.progress, all);
  const Icon = track.icon;
  return (
    <li>
      <Link
        href={track.href}
        className="group grid gap-4 p-5 transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_auto] sm:items-start"
      >
        <div className="flex gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded border bg-background text-primary">
            <Icon className="size-4.5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-semibold">{track.name}</h2>
            <p className="font-mono text-xs text-muted-foreground">{track.context}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{track.description}</p>
          </div>
        </div>

        <ul className="flex flex-col font-mono text-xs" aria-label={`Lektionen ${track.name}`}>
          {track.lessons.map((l) => {
            const s = lessonStats(track.progress, l.taskIds);
            const done = s.total > 0 && s.solved === s.total;
            return (
              <li key={l.label} className="flex items-center gap-2 border-b border-dashed py-1 last:border-b-0">
                <span className="w-[4.5rem] shrink-0 text-muted-foreground">{l.label}</span>
                <span className="min-w-0 flex-1 truncate font-sans text-[13px] text-foreground">{l.title}</span>
                <span className={cn("tabular-nums", done ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground")}>
                  {s.solved}/{s.total}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-2">
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {total.solved}/{total.total} gelöst
          </span>
          <span className="h-1 w-24 overflow-hidden rounded-full bg-muted" aria-hidden>
            <span className="block h-full bg-emerald-600" style={{ width: `${total.percent}%` }} />
          </span>
          <span className="ml-auto inline-flex items-center gap-0.5 text-sm font-medium text-primary sm:ml-0">
            Öffnen <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </div>
      </Link>
    </li>
  );
}

export function StartScreen({ sql, csharp, mathe, elt, rst }: { sql: LessonSummary[]; csharp: LessonSummary[]; mathe: LessonSummary[]; elt: LessonSummary[]; rst: LessonSummary[] }) {
  const { dark, toggle } = useThemeMode();
  const [progress, setProgress] = useState({ sql: emptyProgress(), csharp: emptyProgress(), mathe: emptyProgress(), elt: emptyProgress(), rst: emptyProgress() });

  useEffect(() => {
    // Fortschritt erst nach dem Mounten lesen (Hydration-sicher)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProgress({
      sql: new LocalStorageProgressStore(undefined, STORAGE_KEY).load(),
      csharp: new LocalStorageProgressStore(undefined, CSHARP_STORAGE_KEY).load(),
      mathe: new LocalStorageProgressStore(undefined, MATH_STORAGE_KEY).load(),
      elt: new LocalStorageProgressStore(undefined, ELT_STORAGE_KEY).load(),
      rst: new LocalStorageProgressStore(undefined, RST_STORAGE_KEY).load(),
    });
  }, []);

  const tracks: Track[] = [
    {
      href: "/sql",
      icon: Database,
      name: "SQL",
      context: "Datenbanken · MySQL 8 · ByceDB",
      description: "SELECT-Abfragen schreiben und auf der Beispieldatenbank ausführen – vom Filtern bis zu Joins und Gruppierungen.",
      lessons: sql,
      progress: progress.sql,
    },
    {
      href: "/csharp",
      icon: Code2,
      name: "C#",
      context: "Softwareentwicklung · OOP · .NET 10",
      description: "Klassen, Eigenschaften, Konstruktoren und Methoden programmieren. Der Code wird übersetzt, ausgeführt und automatisch getestet.",
      lessons: csharp,
      progress: progress.csharp,
    },
    {
      href: "/mathe",
      icon: Sigma,
      name: "Mathe",
      context: "Exponentialfunktionen · Logarithmen",
      description: "Jede Lektion beginnt mit einer Erklärung mit Beispielen. Danach folgen Aufgaben mit sofortiger Rückmeldung, Hinweisen und Rechenweg.",
      lessons: mathe,
      progress: progress.mathe,
    },
    {
      href: "/elt",
      icon: Zap,
      name: "ELT",
      context: "Elektrotechnik · Energieversorgung NEXUS",
      description: "Leistungsarten, Leistung berechnen, Schutzorgane, LS-Kennlinie, RCD und Gefahren des Stroms – mit Erklärungen, Diagrammen und Rechenaufgaben für die Klausur.",
      lessons: elt,
      progress: progress.elt,
    },
    {
      href: "/rst",
      icon: Cpu,
      name: "RST",
      context: "Rechner- und Systemtechnik · Grundlagen PC",
      description: "PC-Komponenten und EVA-Prinzip, Kompatibilität prüfen am Fall Hueske, Widerruf und Gewährleistung, Antwortmail und Bedarfsanalyse.",
      lessons: rst,
      progress: progress.rst,
    },
  ];

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-10 shrink-0 items-center border-b bg-chrome px-2">
        <Brand />
        <Button
          variant="ghost"
          size="icon-sm"
          className="ml-auto"
          onClick={toggle}
          aria-label={dark ? "Helles Design" : "Dunkles Design"}
          title={dark ? "Helles Design" : "Dunkles Design"}
        >
          {dark ? <Sun /> : <Moon />}
        </Button>
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-10 sm:py-16">
        <div>
          <p className="font-mono text-xs text-muted-foreground">Start</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Was möchten Sie üben?</h1>
        </div>
        <ul className="divide-y overflow-hidden rounded-md border bg-card">
          {tracks.map((t) => (
            <TrackRow key={t.href} track={t} />
          ))}
        </ul>
        <p className="text-xs text-muted-foreground">
          Der Fortschritt wird für jeden Bereich getrennt in diesem Browser gespeichert.
        </p>
      </main>
      <StatusBar left={<span>bereit</span>} right={<span>SQL · C# · Mathe · ELT · RST</span>} />
    </div>
  );
}
