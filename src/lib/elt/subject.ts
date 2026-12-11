import type { TrainerSubject } from "@/lib/math/subject";
import { ELT_STORAGE_KEY } from "@/lib/progress/store";
import { eltLessons } from "./lessons";

/** Elektrotechnik: gleicher Trainer wie Mathe, eigene Lektionen und Eingabehilfen. */
export const ELT_SUBJECT: TrainerSubject = {
  area: "elt",
  name: "ELT",
  lessons: eltLessons,
  storageKey: ELT_STORAGE_KEY,
  statusLabel: "ELT · Energieversorgung NEXUS",
  solutionNote:
    "Gerundete Werte zählen als richtig, solange sie nah genug am genauen Ergebnis liegen. Sie dürfen auch die Rechnung eintippen, z. B. 230/0,8.",
  keys: [
    ["√", "sqrt()", "Wurzel: sqrt(x), z. B. sqrt(500^2-400^2)"],
    ["x²", "^2", "Quadrat"],
    ["( )", "()", "Klammern"],
    ["÷", "/", "geteilt durch"],
    ["·", "*", "mal"],
  ],
};
