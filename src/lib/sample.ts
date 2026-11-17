import { addDays, format } from "date-fns";
import type { AppData, PlanItem, Settings } from "./types";

export const uid = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2));
export const ymd = (d: Date) => format(d, "yyyy-MM-dd");
export const defaultSettings: Settings = { displayName: "Student", weeklyGoalHours: 10, weekStartsOn: 1 };
export const emptyData = (): AppData => ({ version: 1, subjects: [], items: [], goals: [], settings: { ...defaultSettings } });

export function makeSampleData(settings: Settings = defaultSettings): AppData {
  const t = new Date();
  const d = (n: number) => ymd(addDays(t, n));
  const s1 = uid(), s2 = uid(), s3 = uid();
  const topic = (title: string, done: boolean) => ({ id: uid(), title, done });
  const sess = (title: string, subjectId: string, day: number, start: string, end: string, done: boolean): PlanItem => ({
    id: uid(), kind: "session" as const, title, subjectId, date: d(day), start, end, dueDate: "", priority: "medium" as const,
    notes: "", done, completedAt: done ? d(day) : undefined, sample: true,
  });
  const task = (title: string, subjectId: string, day: number, priority: "low" | "medium" | "high", done: boolean): PlanItem => ({
    id: uid(), kind: "task" as const, title, subjectId, date: d(day), start: "", end: "", dueDate: d(day), priority,
    notes: "", done, completedAt: done ? d(day) : undefined, sample: true,
  });
  return {
    version: 1, settings: { ...settings },
    subjects: [
      { id: s1, name: "Mathematics", description: "Algebra, functions and problem solving.", color: "blue", icon: "calculator", createdAt: d(-14), sample: true,
        topics: [topic("Linear equations", true), topic("Quadratics", true), topic("Functions", false), topic("Probability", false)] },
      { id: s2, name: "Biology", description: "Cells, genetics and ecosystems.", color: "teal", icon: "flask", createdAt: d(-14), sample: true,
        topics: [topic("Cell structure", true), topic("DNA & genetics", false), topic("Ecosystems", false)] },
      { id: s3, name: "Literature", description: "Close reading and essay writing.", color: "gold", icon: "book", createdAt: d(-10), sample: true,
        topics: [topic("Poetry analysis", true), topic("Essay structure", true), topic("Novel study", false)] },
    ],
    items: [
      sess("Quadratics practice", s1, -6, "16:00", "17:30", true),
      sess("Cell structure review", s2, -5, "17:00", "18:00", true),
      sess("Poetry close reading", s3, -4, "15:30", "16:30", true),
      sess("Functions intro", s1, -2, "16:00", "17:00", true),
      sess("Genetics flashcards", s2, -1, "18:00", "18:45", true),
      sess("Functions problem set", s1, 0, "16:00", "17:30", false),
      sess("DNA replication notes", s2, 1, "17:00", "18:00", false),
      task("Submit essay outline", s3, -3, "high", true),
      task("Biology worksheet", s2, 2, "medium", false),
      task("Math quiz revision", s1, 3, "high", false),
      task("Read chapters 4–5", s3, 5, "low", false),
    ],
    goals: [
      { id: uid(), title: "Finish the functions unit", targetDate: d(14), progress: 40, notes: "", sample: true },
      { id: uid(), title: "Write two practice essays", targetDate: d(21), progress: 50, notes: "", sample: true },
    ],
  };
}
