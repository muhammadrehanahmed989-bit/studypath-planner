import { describe, expect, it } from "vitest";
import { emptyData } from "@/lib/sample";
import { achievements, minutesOf, overallProgress, studyMinutes, subjectProgress } from "@/lib/metrics";
import { makeOfflinePlan } from "@/lib/offline-plan";
import { parseData } from "@/lib/storage";
import type { PlanItem, Subject } from "@/lib/types";

const subject: Subject = { id: "s", name: "Music", description: "", color: "gold", icon: "music", createdAt: "2026-11-17", topics: [{ id: "t", title: "Scales", done: true }, { id: "u", title: "Rhythm", done: false }] };
const session: PlanItem = { id: "i", kind: "session", title: "Practice", subjectId: "s", date: "2026-11-17", start: "09:00", end: "10:30", dueDate: "", priority: "medium", notes: "", done: true };
describe("Learning calculations", () => {
  it("computes progress from completed topics", () => { expect(subjectProgress(subject)).toBe(50); expect(overallProgress([subject])).toBe(50); expect(overallProgress([])).toBe(0); });
  it("counts completed sessions, not tasks or pending sessions", () => { expect(studyMinutes([session, { ...session, done: false }, { ...session, kind: "task" }])).toBe(90); });
  it("rejects invalid times", () => { expect(minutesOf({ start: "29:00", end: "30:00" })).toBe(0); });
  it("derives earned achievements from actual entries", () => { const data = emptyData(); data.items = [session]; expect(achievements(data).find((a) => a.id === "first-session")?.earned).toBe(true); expect(achievements(data).find((a) => a.id === "tasks-10")?.earned).toBe(false); });
  it("round-trips existing saved data", () => { const data = emptyData(); data.subjects = [subject]; data.items = [session]; expect(parseData(JSON.stringify(data))?.items[0]?.title).toBe("Practice"); });
  it("keeps offline sessions inside the requested weekly budget and deadline", () => { const plan = makeOfflinePlan({ subjects: ["Music", "History"], hoursPerWeek: 10, goal: "Practice", deadline: "2026-11-23", notes: "" }, new Date(2026, 10, 17)); expect(plan.length).toBeGreaterThan(0); expect(plan.reduce((n, s) => n + minutesOf(s), 0)).toBeLessThanOrEqual(600); expect(plan.every((s) => s.date <= "2026-11-23")).toBe(true); });
  it("rejects past deadlines and out-of-range weekly hours", () => { const input = { subjects: ["Music"], hoursPerWeek: 81, goal: "Practice", deadline: "2026-11-23", notes: "" }; expect(makeOfflinePlan(input, new Date(2026, 10, 17))).toEqual([]); expect(makeOfflinePlan({ ...input, hoursPerWeek: 10, deadline: "2026-11-16" }, new Date(2026, 10, 17))).toEqual([]); });
});