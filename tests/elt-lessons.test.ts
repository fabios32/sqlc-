import { describe, expect, test } from "vitest";
import { allEltTasks, eltLessons } from "@/lib/elt/lessons";
import { lsBereich, thermalT1, thermalT2, zone, zoneAbstand } from "@/lib/elt/physics";
import { describeLessons } from "./lesson-suite";

describeLessons("ELT-Lektionen", eltLessons);

const task = (id: string) => {
  const t = allEltTasks.find((x) => x.id === id);
  if (!t) throw new Error(id);
  return t;
};
/** Index der richtigen Antwort einer Auswahl-Teilaufgabe. */
const choice = (id: string, part: number) => {
  const p = task(id).parts[part];
  if (p.kind !== "choice") throw new Error(`${id}/${part} ist keine Auswahl`);
  return p.answer;
};

describe("Körperstrom-Zonen passen zum Diagramm", () => {
  // [Aufgabe, Teil, mA, ms] – Zone 1 bis 4 entspricht Antwort 0 bis 3
  const faelle: [string, number, number, number][] = [
    ["e6-task-1", 2, (230 / 850) * 1000, 1000],
    ["e6-task-1", 3, (230 / 850) * 1000, 30],
    ["e6-task-2", 2, 150, 800],
    ["e6-task-3", 1, 115, 200],
    ["e7-task-5", 1, 200, 1000],
    ["e7-task-5", 2, 200, 40],
  ];
  for (const [id, part, mA, ms] of faelle) {
    test(`${id} Teil ${part}: ${mA.toFixed(0)} mA, ${ms} ms`, () => {
      expect(choice(id, part) + 1).toBe(zone(mA, ms));
      // Der Punkt soll eindeutig ablesbar sein, nicht auf einer Grenzlinie liegen
      expect(zoneAbstand(mA, ms)).toBeGreaterThanOrEqual(1.2);
    });
  }

  test("Beispiel aus der Lernseite: 230 mA ohne RCD Zone 4, mit RCD Zone 3", () => {
    expect(zone(230, 1000)).toBe(4);
    expect(zone(230, 40)).toBe(3);
    expect(zone(0.3, 5000)).toBe(1);
    expect(zone(3, 5000)).toBe(2);
  });
});

describe("LS-Kennlinie passt zu den Aufgaben", () => {
  const BEREICH = ["keine", "thermisch", "uebergang", "magnetisch"];
  test("e4-task-3: 24 A, 72 A, 100 A am B16", () => {
    expect(BEREICH[choice("e4-task-3", 1)]).toBe(lsBereich(24, 16, "B"));
    expect(BEREICH[choice("e4-task-3", 3)]).toBe(lsBereich(72, 16, "B"));
    expect(BEREICH[choice("e4-task-3", 5)]).toBe(lsBereich(100, 16, "B"));
  });

  test("Einschaltströme", () => {
    expect(lsBereich(69, 16, "B")).toBe("uebergang"); // e4-task-5: B16 kann auslösen
    expect(lsBereich(69, 16, "C")).toBe("thermisch"); // C16 hält
    expect(lsBereich(50.4, 16, "B")).toBe("uebergang"); // e4-task-6
    expect(lsBereich(42, 16, "B")).toBe("thermisch"); // Erklärung e4-task-6: fünf Konsolen
    expect(lsBereich(36, 16, "B")).toBe("thermisch"); // e7-task-3
    expect(lsBereich(200, 16, "B")).toBe("magnetisch"); // e6-task-6
  });

  test("Ablesebeispiel C10 mit 18 A: t1 ≈ 40 s, t2 ≈ 215 s", () => {
    expect(thermalT1(1.8)).toBeCloseTo(40, 0);
    expect(thermalT2(1.8)).toBeCloseTo(215, -1);
  });

  test("e4-task-4: bei 2 · In etwa 30 s bis gut 2 min", () => {
    expect(thermalT1(2)).toBeGreaterThan(20);
    expect(thermalT1(2)).toBeLessThan(40);
    expect(thermalT2(2)).toBeGreaterThan(100);
    expect(thermalT2(2)).toBeLessThan(160);
  });

  test("Normwerte: 1,13 · In nie, 2,55 · In zwischen 1 s und 60 s", () => {
    expect(thermalT1(1.13)).toBe(Infinity);
    expect(thermalT1(2.55)).toBeGreaterThanOrEqual(1);
    expect(thermalT2(2.55)).toBeLessThanOrEqual(60);
  });
});

describe("ELT-Aufbau", () => {
  test("sieben Lektionen E1 bis E7, jede mit Erklärung und Aufgaben", () => {
    expect(eltLessons.map((l) => l.label)).toEqual(["E1", "E2", "E3", "E4", "E5", "E6", "E7"]);
    for (const l of eltLessons) {
      expect(l.theory[0].kind, l.id).toBe("idea");
      expect(l.tasks.length, l.id).toBeGreaterThanOrEqual(5);
      for (const t of l.tasks) expect(t.hints, t.id).toHaveLength(3);
    }
  });
});
