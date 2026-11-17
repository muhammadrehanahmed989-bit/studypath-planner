import { addDays, differenceInCalendarDays, parseISO } from "date-fns";
import { ymd } from "./sample";

export interface PlanRequest { subjects: string[]; hoursPerWeek: number; goal: string; deadline: string; notes: string }
export interface SuggestedSession { title: string; subject: string; date: string; start: string; end: string; notes: string }

/** A deterministic schedule, not AI output. Never exceeds the weekly time budget. */
export function makeOfflinePlan(input: PlanRequest, today = new Date()): SuggestedSession[] {
  const daysLeft = differenceInCalendarDays(parseISO(input.deadline), today) + 1;
  if (daysLeft < 1 || !input.subjects.length || !Number.isFinite(input.hoursPerWeek) || input.hoursPerWeek < 1 || input.hoursPerWeek > 80) return [];
  const days = Math.min(7, daysLeft);
  const budget = Math.floor(input.hoursPerWeek * 60 * days / 7);
  const blocks = Math.min(days * 2, Math.max(1, Math.ceil(budget / 60)));
  const duration = Math.floor(budget / blocks);
  return Array.from({ length: blocks }, (_, n) => {
    const subject = input.subjects[n % input.subjects.length] ?? "Study";
    const hour = n < days ? 9 : 15;
    const endMinutes = hour * 60 + duration;
    return { title: `${subject} · ${n < input.subjects.length ? "Focused review" : "Practice & recall"}`, subject, date: ymd(addDays(today, n % days)), start: `${hour.toString().padStart(2, "0")}:00`, end: `${Math.floor(endMinutes / 60).toString().padStart(2, "0")}:${(endMinutes % 60).toString().padStart(2, "0")}`, notes: `Goal: ${input.goal}\nReview, practice without notes, then check your understanding.${input.notes ? `\n${input.notes}` : ""}` };
  });
}