import type { MathLesson } from "@/lib/math/types";
import { e1 } from "./e1-leistungsarten";
import { e2 } from "./e2-leistung-berechnen";
import { e3 } from "./e3-plan-schutzorgane";
import { e4 } from "./e4-ls-kennlinie";
import { e5 } from "./e5-rcd";
import { e6 } from "./e6-gefahren";
import { e7 } from "./e7-klausur";

/**
 * ELT-Lektionen (Energieversorgung NEXUS) in Reihenfolge – nach den sechs Themen des Lernpfads
 * „Fit für die Klausur“, dazu E7 mit den kurzen Aufgaben des Lernpfads.
 */
export const eltLessons: MathLesson[] = [e1, e2, e3, e4, e5, e6, e7];

export const allEltTasks = eltLessons.flatMap((l) => l.tasks);
