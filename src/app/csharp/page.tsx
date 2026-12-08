import type { Metadata } from "next";
import { CSharpTrainerApp } from "@/components/csharp/csharp-trainer-app";
import { getPublicCSharpLessons } from "@/server/csharp/lessons";

export const metadata: Metadata = {
  title: "C#-Trainer · OOP",
  description: "C#-Übungen zur objektorientierten Programmierung: Klassen, Eigenschaften, Konstruktoren und Methoden.",
};

/** Lädt nur die öffentliche Sicht der C#-Aufgaben (ohne Musterlösung, Prüfung und Hinweistexte). */
export default function CSharpPage() {
  return <CSharpTrainerApp lessons={getPublicCSharpLessons()} />;
}
