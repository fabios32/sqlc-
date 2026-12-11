import type { MathLesson } from "@/lib/math/types";
import { r1 } from "./r1-komponenten";
import { r2 } from "./r2-kompatibilitaet";
import { r3 } from "./r3-kundenservice";
import { r4 } from "./r4-zusammenbauen";

/** RST-Lektionen (Rechner- und Systemtechnik): Grundlagen PC und PC-Kundenservice. */
export const rstLessons: MathLesson[] = [r1, r2, r3, r4];

export const allRstTasks = rstLessons.flatMap((l) => l.tasks);
