import type { TrainerSubject } from "@/lib/math/subject";
import { RST_STORAGE_KEY } from "@/lib/progress/store";
import { rstLessons } from "./lessons";

/** Rechner- und Systemtechnik: gleicher Trainer wie Mathe und ELT, eigene Lektionen. */
export const RST_SUBJECT: TrainerSubject = {
  area: "rst",
  name: "RST",
  lessons: rstLessons,
  storageKey: RST_STORAGE_KEY,
  statusLabel: "RST · Grundlagen PC und Kundenservice",
  solutionNote: "Bei Geldbeträgen dürfen Sie auch die Rechnung eintippen, z. B. 659-285.",
  keys: [
    ["( )", "()", "Klammern"],
    ["−", "-", "minus"],
    ["+", "+", "plus"],
  ],
};
