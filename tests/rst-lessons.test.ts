import { describe, expect, test } from "vitest";
import { rstLessons } from "@/lib/rst/lessons";
import { describeLessons } from "./lesson-suite";

describeLessons("RST-Lektionen", rstLessons);

describe("RST-Aufbau", () => {
  test("vier Lektionen R1 bis R4, jede mit Erklärung und 2 bis 4 Aufgaben", () => {
    expect(rstLessons.map((l) => l.label)).toEqual(["R1", "R2", "R3", "R4"]);
    for (const l of rstLessons) {
      expect(l.theory[0].kind, l.id).toBe("idea");
      expect(l.tasks.length, l.id).toBeGreaterThanOrEqual(2);
      expect(l.tasks.length, l.id).toBeLessThanOrEqual(4);
      for (const t of l.tasks) expect(t.hints, t.id).toHaveLength(3);
    }
  });
});
