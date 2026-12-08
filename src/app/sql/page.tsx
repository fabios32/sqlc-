import type { Metadata } from "next";
import { TrainerApp } from "@/components/trainer/trainer-app";
import { getPublicLessons } from "@/server/lessons";

export const metadata: Metadata = {
  title: "SQL-Trainer · ByceDB",
  description: "Interaktive SQL-Übungen zu SELECT, Funktionen, Gruppierung und Joins auf der Beispieldatenbank ByceDB.",
};

/**
 * Server-Komponente: lädt nur die öffentliche Sicht der Lektionen (ohne Musterlösungen,
 * Validierungsregeln und Hinweistexte) und übergibt sie an die Client-Anwendung.
 */
export default function SqlPage() {
  return <TrainerApp lessons={getPublicLessons()} />;
}
