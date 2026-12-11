import type { Metadata } from "next";
import { MathTrainerApp } from "@/components/math/math-trainer-app";
import { ELT_SUBJECT } from "@/lib/elt/subject";

export const metadata: Metadata = {
  title: "ELT-Trainer · Energieversorgung",
  description:
    "Elektrotechnik für die Klausur: Wirk-, Blind- und Scheinleistung, Leistung berechnen, Schutzorgane, Leitungsschutzschalter und Kennlinie, RCD und Gefahren des Stroms.",
};

/** ELT-Aufgaben werden wie Mathe vollständig im Browser geprüft. */
export default function EltPage() {
  return <MathTrainerApp subject={ELT_SUBJECT} />;
}
