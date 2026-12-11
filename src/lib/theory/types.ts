/**
 * Erklärseiten für SQL und C#: dieselben Kästen wie in Mathe, aber mit Code statt Formeln.
 * Texte: Absätze, „- “-Listen, **fett**, `Code` und ```Codeblöcke``` (siehe RichText).
 */
export type CodeTheoryBlock =
  | { kind: "text"; md: string }
  /** Alltagsnahe Erklärung in einfachen Worten. */
  | { kind: "idea"; title: string; md: string }
  /** Merkkasten mit der Regel bzw. Syntax. */
  | { kind: "rule"; title: string; md: string }
  /** Durchgerechnetes Beispiel mit Code und Ergebnis. */
  | { kind: "example"; title: string; md: string }
  /** Typischer Fehler. */
  | { kind: "pitfall"; title: string; md: string };

/** Erklärung je Lektion, Schlüssel ist die Lektions-ID (z. B. „lesson-1“, „oop-3“). */
export type LessonTheories = Record<string, CodeTheoryBlock[]>;

/** Kennung des Eintrags „Erklärung“ in der Seitenleiste. */
export const theoryIdOf = (lessonId: string) => `${lessonId}-theory`;
export const lessonIdOfTheory = (id: string) => (id.endsWith("-theory") ? id.slice(0, -"-theory".length) : null);
