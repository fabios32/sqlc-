import { emptyProgress, type ProgressState, sanitizeProgress } from "./model";

/**
 * Speicher-Schnittstelle für den Fortschritt. Die erste Version nutzt den Local Storage.
 * Für Benutzerkonten genügt später eine weitere Implementierung (z. B. per API),
 * ohne dass sich Komponenten ändern müssen.
 */
export interface ProgressStore {
  load(): ProgressState;
  save(state: ProgressState): void;
  clear(): void;
}

/** Minimales Storage-Interface (kompatibel mit window.localStorage) – erleichtert Tests. */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const STORAGE_KEY = "sql-trainer:progress:v1";
/** Eigener Speicher für den C#-Bereich (getrennter Fortschritt). */
export const CSHARP_STORAGE_KEY = "sql-trainer:csharp-progress:v1";
/** Eigener Speicher für den Mathe-Bereich. */
export const MATH_STORAGE_KEY = "sql-trainer:math-progress:v1";
/** Eigener Speicher für den Bereich Elektrotechnik. */
export const ELT_STORAGE_KEY = "sql-trainer:elt-progress:v1";
/** Fortschritt in RST (Rechner- und Systemtechnik). */
export const RST_STORAGE_KEY = "sql-trainer:rst-progress:v1";

export class LocalStorageProgressStore implements ProgressStore {
  constructor(
    private readonly storage: KeyValueStorage | undefined = typeof window !== "undefined"
      ? window.localStorage
      : undefined,
    private readonly key = STORAGE_KEY,
  ) {}

  load(): ProgressState {
    if (!this.storage) return emptyProgress();
    try {
      const raw = this.storage.getItem(this.key);
      return raw ? sanitizeProgress(JSON.parse(raw)) : emptyProgress();
    } catch {
      return emptyProgress();
    }
  }

  save(state: ProgressState): void {
    try {
      this.storage?.setItem(this.key, JSON.stringify(state));
    } catch {
      // Speicher voll oder deaktiviert – Fortschritt bleibt dann nur für diese Sitzung erhalten.
    }
  }

  clear(): void {
    this.storage?.removeItem(this.key);
  }
}
