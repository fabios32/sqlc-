import type { MathLesson } from "../types";
import { m1 } from "./m1-potenzen";
import { m2 } from "./m2-wachstum";
import { m3 } from "./m3-exponentialfunktion";
import { m4 } from "./m4-efunktion";
import { m5 } from "./m5-logarithmus";
import { m6 } from "./m6-gleichungen";
import { m7 } from "./m7-anwendungen";

/** Mathe-Lektionen in Reihenfolge. Neue Lektion: Datei anlegen und hier eintragen. */
export const mathLessons: MathLesson[] = [m1, m2, m3, m4, m5, m6, m7];

export const allMathTasks = mathLessons.flatMap((l) => l.tasks);

/** Sidebar-Kennung der Erklärung einer Lektion. */
export const theoryId = (lessonId: string) => `${lessonId}-theorie`;
