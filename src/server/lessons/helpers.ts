import type { DbKey } from "@/lib/types";
import type { ResultValidation, SortKey, TaskDefinition } from "./types";

/** Der SQL-Editor startet leer – SELECT und FROM schreibt man selbst. */
export const STARTER_SQL = "";

export function sorted(...keys: [string, "asc" | "desc"][]): Partial<ResultValidation> {
  const orderBy: SortKey[] = keys.map(([column, direction]) => ({ column, direction }));
  return { orderMatters: true, orderBy };
}

type TaskInput = Omit<TaskDefinition, "id" | "lessonId" | "starterSql" | "validation" | "database"> & {
  /**
   * Feste Kennung, wenn Aufgaben umsortiert oder ersetzt wurden. Der Fortschritt hängt an der ID –
   * eine neue Aufgabe darf deshalb nie die ID einer gelöschten bekommen.
   */
  id?: string;
  starterSql?: string;
  validation?: Partial<ResultValidation>;
};

export function defineTasks(lessonId: string, tasks: TaskInput[], database: DbKey = "byce"): TaskDefinition[] {
  return tasks.map((t) => ({
    ...t,
    database,
    id: t.id ?? `${lessonId}-task-${t.order}`,
    lessonId,
    starterSql: t.starterSql ?? STARTER_SQL,
    validation: {
      type: "result",
      orderMatters: false,
      columnNamesMatter: true,
      numericTolerance: 0.001,
      ...t.validation,
    },
  }));
}
