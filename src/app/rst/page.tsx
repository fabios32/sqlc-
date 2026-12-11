import type { Metadata } from "next";
import { MathTrainerApp } from "@/components/math/math-trainer-app";
import { RST_SUBJECT } from "@/lib/rst/subject";

export const metadata: Metadata = {
  title: "RST-Trainer · Grundlagen PC",
  description: "Rechner- und Systemtechnik: PC-Komponenten, EVA-Prinzip, Kompatibilität prüfen, Widerruf und Gewährleistung, Antwortmail und Bedarfsanalyse.",
};

/** RST-Aufgaben werden wie Mathe und ELT vollständig im Browser geprüft. */
export default function RstPage() {
  return <MathTrainerApp subject={RST_SUBJECT} />;
}
