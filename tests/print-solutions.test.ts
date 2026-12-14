import { afterAll, test } from "vitest";
import { allTasks } from "@/server/lessons";
import { closePools, runSelect } from "@/server/db";

afterAll(closePools);

test.skipIf(!process.env.PRINT_SOLUTIONS)("print", async () => {
  for (const t of allTasks()) {
    for (const target of ["main", "check"] as const) {
      const r = await runSelect(t.solutionSql, target, [], t.database);
      console.log(`\n### ${t.id} [${target}] ${t.title}  (${r.rowCount} Zeilen)`);
      console.log(r.columns.map((c) => `${c.name}:${c.kind}`).join(" | "));
      for (const row of r.rows) console.log(row.map((v) => (v === null ? "NULL" : v)).join(" | "));
    }
  }
});
