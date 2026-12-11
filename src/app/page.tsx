import { StartScreen } from "@/components/start/start-screen";
import { getPublicCSharpLessons } from "@/server/csharp/lessons";
import { getPublicLessons } from "@/server/lessons";
import { eltLessons } from "@/lib/elt/lessons";
import { rstLessons } from "@/lib/rst/lessons";
import { mathLessons } from "@/lib/math/lessons";

/** Startseite: Auswahl zwischen SQL, C#, Mathe, ELT und RST. */
export default function Home() {
  const sql = getPublicLessons().map((l) => ({
    label: `Lektion ${l.order}`,
    title: l.title,
    taskIds: l.tasks.map((t) => t.id),
  }));
  const csharp = getPublicCSharpLessons().map((l) => ({
    label: l.label,
    title: l.title,
    taskIds: l.tasks.map((t) => t.id),
  }));
  const mathe = mathLessons.map((l) => ({ label: l.label, title: l.title, taskIds: l.tasks.map((t) => t.id) }));
  const elt = eltLessons.map((l) => ({ label: l.label, title: l.title, taskIds: l.tasks.map((t) => t.id) }));
  const rst = rstLessons.map((l) => ({ label: l.label, title: l.title, taskIds: l.tasks.map((t) => t.id) }));
  return <StartScreen sql={sql} csharp={csharp} mathe={mathe} elt={elt} rst={rst} />;
}
