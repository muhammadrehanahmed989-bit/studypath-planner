import { addDays, differenceInCalendarDays, format, parseISO, startOfWeek } from "date-fns";
import type { AppData, PlanItem, Subject } from "./types";
import { ymd } from "./sample";

export function minutesOf(i: Pick<PlanItem, "start" | "end">): number {
  if (!/^\d{2}:\d{2}$/.test(i.start) || !/^\d{2}:\d{2}$/.test(i.end)) return 0;
  const [a = 0, b = 0] = i.start.split(":").map(Number), [c = 0, d = 0] = i.end.split(":").map(Number);
  if (a > 23 || c > 23 || b > 59 || d > 59) return 0;
  return Math.max(0, c * 60 + d - (a * 60 + b));
}
export const studyMinutes = (items: PlanItem[]) => items.filter((i) => i.kind === "session" && i.done).reduce((s, i) => s + minutesOf(i), 0);
export const subjectProgress = (s: Subject) => (s.topics.length ? Math.round((s.topics.filter((t) => t.done).length / s.topics.length) * 100) : 0);
export function overallProgress(subjects: Subject[]) {
  const all = subjects.flatMap((s) => s.topics);
  return all.length ? Math.round((all.filter((t) => t.done).length / all.length) * 100) : 0;
}
export const fmtHours = (m: number) => (m < 60 ? `${m}m` : `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}`);

/** Set of yyyy-MM-dd days with any completed activity (session or task). */
export function activeDays(items: PlanItem[]) {
  return new Set(items.filter((i) => i.done).map((i) => i.completedAt ?? i.date));
}
export function weeklyConsistency(items: PlanItem[], today = new Date()) {
  const days = activeDays(items);
  let n = 0;
  for (let k = 0; k < 7; k++) if (days.has(ymd(addDays(today, -k)))) n++;
  return Math.round((n / 7) * 100);
}
export function currentStreak(items: PlanItem[], today = new Date()) {
  const days = activeDays(items);
  let k = days.has(ymd(today)) ? 0 : 1, n = 0;
  while (days.has(ymd(addDays(today, -k)))) { n++; k++; }
  return n;
}
export function longestStreak(items: PlanItem[]) {
  const days = [...activeDays(items)].sort();
  let best = 0, run = 0, prev: string | null = null;
  for (const d of days) {
    run = prev && differenceInCalendarDays(parseISO(d), parseISO(prev)) === 1 ? run + 1 : 1;
    best = Math.max(best, run); prev = d;
  }
  return best;
}
/** Study minutes per day for the week containing `ref`. */
export function weekActivity(items: PlanItem[], ref = new Date(), weekStartsOn: 0 | 1 = 1) {
  const start = startOfWeek(ref, { weekStartsOn });
  return Array.from({ length: 7 }, (_, k) => {
    const day = ymd(addDays(start, k));
    const dayItems = items.filter((i) => i.date === day);
    return { day: format(addDays(start, k), "EEE"), date: day, minutes: studyMinutes(dayItems), tasks: dayItems.filter((i) => i.kind === "task" && i.done).length };
  });
}
/** Total completed study hours for each of the last `n` weeks. */
export function weeklyTrend(items: PlanItem[], n = 8, today = new Date(), weekStartsOn: 0 | 1 = 1) {
  const cur = startOfWeek(today, { weekStartsOn });
  return Array.from({ length: n }, (_, k) => {
    const s = addDays(cur, -7 * (n - 1 - k)), e = addDays(s, 7);
    const inWeek = items.filter((i) => { const d = parseISO(i.date); return d >= s && d < e; });
    return { week: format(s, "MMM d"), hours: +(studyMinutes(inWeek) / 60).toFixed(1), tasks: inWeek.filter((i) => i.kind === "task" && i.done).length };
  });
}
export function minutesBySubject(data: AppData) {
  return data.subjects.map((s) => ({ name: s.name, color: s.color, minutes: studyMinutes(data.items.filter((i) => i.subjectId === s.id)) }));
}

export interface Achievement { id: string; title: string; description: string; earned: boolean; progress: number; target: number }
export function achievements(data: AppData): Achievement[] {
  const tasks = data.items.filter((i) => i.kind === "task" && i.done).length;
  const hours = studyMinutes(data.items) / 60;
  const sessions = data.items.filter((i) => i.kind === "session" && i.done).length;
  const topics = data.subjects.flatMap((s) => s.topics).filter((t) => t.done).length;
  const mastered = data.subjects.filter((s) => s.topics.length > 0 && subjectProgress(s) === 100).length;
  const streak = longestStreak(data.items);
  const goalsDone = data.goals.filter((g) => g.progress >= 100).length;
  const mk = (id: string, title: string, description: string, value: number, target: number): Achievement =>
    ({ id, title, description, earned: value >= target, progress: Math.min(value, target), target });
  return [
    mk("first-session", "First Step", "Complete your first study session", sessions, 1),
    mk("tasks-10", "Task Finisher", "Complete 10 tasks", tasks, 10),
    mk("hours-5", "Focused Five", "Log 5 hours of study", Math.floor(hours), 5),
    mk("hours-25", "Deep Worker", "Log 25 hours of study", Math.floor(hours), 25),
    mk("streak-3", "On a Roll", "Study 3 days in a row", streak, 3),
    mk("streak-7", "Consistency", "Study 7 days in a row", streak, 7),
    mk("topics-10", "Topic Explorer", "Complete 10 topics", topics, 10),
    mk("mastery", "Subject Mastery", "Complete every topic in a subject", mastered, 1),
    mk("goal", "Goal Getter", "Reach 100% on a goal", goalsDone, 1),
  ];
}
