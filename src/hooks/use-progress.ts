"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { emptyProgress, type ProgressState, progressActions } from "@/lib/progress/model";
import { LocalStorageProgressStore, type ProgressStore } from "@/lib/progress/store";

type Actions = typeof progressActions;
type BoundActions = {
  [K in keyof Actions]: Actions[K] extends (state: ProgressState, ...args: infer A) => ProgressState
    ? (...args: A) => void
    : never;
};

/**
 * Fortschritt als React-State, persistiert über einen ProgressStore (Standard: Local Storage).
 * Der Store wird erst nach dem Mounten gelesen, damit Server- und Client-Rendering übereinstimmen.
 */
export function useProgress(store?: ProgressStore, storageKey?: string) {
  const storeRef = useRef<ProgressStore | null>(store ?? null);
  const [state, setState] = useState<ProgressState>(emptyProgress);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    storeRef.current ??= new LocalStorageProgressStore(undefined, storageKey);
    // Einmaliges Laden aus dem Local Storage nach dem ersten Rendern (Hydration-sicher)
    setState(storeRef.current.load());
    setLoaded(true);
  }, [storageKey]);

  useEffect(() => {
    if (loaded) storeRef.current?.save(state);
  }, [state, loaded]);

  const dispatch = useCallback(
    <K extends keyof Actions>(name: K, ...args: unknown[]) =>
      setState((s) => (progressActions[name] as (st: ProgressState, ...a: unknown[]) => ProgressState)(s, ...args)),
    [],
  );

  const [actions] = useState(
    () =>
      Object.fromEntries(
        (Object.keys(progressActions) as (keyof Actions)[]).map((name) => [
          name,
          (...args: unknown[]) => dispatch(name, ...args),
        ]),
      ) as BoundActions,
  );

  const resetAll = useCallback(() => {
    storeRef.current?.clear();
    setState(emptyProgress());
  }, []);

  return { progress: state, loaded, actions, resetAll };
}
