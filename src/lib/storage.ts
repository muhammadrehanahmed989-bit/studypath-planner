import { defaultSettings, emptyData } from "./sample";
import type { AppData, Goal, PlanItem, Subject } from "./types";

export const STORAGE_KEY = "studypath:data:v1";
const arr = <T,>(v: unknown, f: (x: any) => T | null): T[] => (Array.isArray(v) ? v.map(f).filter((x): x is T => x !== null) : []);
const str = (v: unknown, d = "") => (typeof v === "string" ? v : d);

/** Parse persisted data defensively; any malformed record is dropped rather than crashing the app. */
export function parseData(raw: string | null): AppData | null {
  if (!raw) return null;
  let j: any;
  try { j = JSON.parse(raw); } catch { return null; }
  if (!j || typeof j !== "object") return null;
  const base = emptyData();
  const subjects = arr<Subject>(j.subjects, (s) => s && typeof s.id === "string" && typeof s.name === "string" ? {
    id: s.id, name: s.name, description: str(s.description), color: str(s.color, "blue") as Subject["color"], icon: str(s.icon, "book") as Subject["icon"],
    createdAt: str(s.createdAt), sample: !!s.sample,
    topics: arr(s.topics, (t: any) => t && typeof t.id === "string" ? { id: t.id, title: str(t.title), done: !!t.done } : null),
  } : null);
  const items = arr<PlanItem>(j.items, (i) => i && typeof i.id === "string" && typeof i.date === "string" ? {
    id: i.id, kind: i.kind === "task" ? "task" : "session", title: str(i.title), subjectId: typeof i.subjectId === "string" ? i.subjectId : null,
    date: i.date, start: str(i.start), end: str(i.end), dueDate: str(i.dueDate), priority: ["low", "medium", "high"].includes(i.priority) ? i.priority : "medium",
    notes: str(i.notes), done: !!i.done, completedAt: typeof i.completedAt === "string" ? i.completedAt : undefined, sample: !!i.sample,
  } : null);
  const goals = arr<Goal>(j.goals, (g) => g && typeof g.id === "string" ? {
    id: g.id, title: str(g.title), targetDate: str(g.targetDate), notes: str(g.notes),
    progress: Math.max(0, Math.min(100, Number(g.progress) || 0)), sample: !!g.sample,
  } : null);
  const st = j.settings ?? {};
  return { ...base, subjects, items, goals, settings: {
    displayName: str(st.displayName, defaultSettings.displayName) || defaultSettings.displayName,
    weeklyGoalHours: Math.max(1, Math.min(80, Number(st.weeklyGoalHours) || defaultSettings.weeklyGoalHours)),
    weekStartsOn: st.weekStartsOn === 0 ? 0 : 1,
  } };
}
