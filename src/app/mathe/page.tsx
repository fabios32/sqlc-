import type { Metadata } from "next";
import { MathTrainerApp } from "@/components/math/math-trainer-app";

export const metadata: Metadata = {
  title: "Mathe-Trainer · Exponentialfunktionen",
  description: "Mathe-Übungen mit Erklärungen: Potenzen, exponentielles Wachstum, e-Funktion, Logarithmen und Exponentialgleichungen.",
};

/** Mathe-Aufgaben werden vollständig im Browser geprüft (keine Datenbank, kein Server nötig). */
export default function MathePage() {
  return <MathTrainerApp />;
}
