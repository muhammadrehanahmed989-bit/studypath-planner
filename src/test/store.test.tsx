import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { StoreProvider, useStore } from "@/lib/store";
import { emptyData } from "@/lib/sample";
import { STORAGE_KEY } from "@/lib/storage";

describe("Shared learning persistence", () => {
  beforeEach(() => localStorage.clear());

  async function setup() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(emptyData()));
    const hook = renderHook(() => useStore(), { wrapper: StoreProvider });
    await waitFor(() => expect(hook.result.current.ready).toBe(true));
    return hook;
  }

  it("keeps sessions without a subject when that subject is deleted", async () => {
    const { result } = await setup();
    act(() => result.current.addSubject({ name: "Music", description: "", color: "gold", icon: "music" }));
    const subject = result.current.data.subjects[0];
    if (!subject) throw new Error("Subject was not saved");
    act(() => result.current.saveItem({ kind: "session", title: "Practice", subjectId: subject.id, date: "2026-11-18", start: "09:00", end: "10:00", dueDate: "", priority: "medium", notes: "", done: false }));
    act(() => result.current.deleteSubject(subject.id));
    expect(result.current.data.subjects).toHaveLength(0);
    expect(result.current.data.items).toHaveLength(1);
    expect(result.current.data.items[0]?.subjectId).toBeNull();
  });

  it("persists topic changes across provider remounts", async () => {
    const first = await setup();
    act(() => first.result.current.addSubject({ name: "Music", description: "", color: "gold", icon: "music" }));
    const subject = first.result.current.data.subjects[0];
    if (!subject) throw new Error("Subject was not saved");
    act(() => first.result.current.addTopic(subject.id, "Scales"));
    const topic = first.result.current.data.subjects[0]?.topics[0];
    if (!topic) throw new Error("Topic was not saved");
    act(() => first.result.current.updateTopic(subject.id, topic.id, { done: true }));
    first.unmount();
    const second = renderHook(() => useStore(), { wrapper: StoreProvider });
    await waitFor(() => expect(second.result.current.ready).toBe(true));
    expect(second.result.current.data.subjects[0]?.topics[0]?.done).toBe(true);
  });

  it("clears samples without removing personal goals", async () => {
    const { result } = await setup();
    act(() => result.current.saveGoal({ title: "Practice", targetDate: "2026-11-30", progress: 50, notes: "" }));
    act(() => result.current.loadSample());
    expect(result.current.data.subjects.length).toBeGreaterThan(0);
    act(() => result.current.clearSample());
    expect(result.current.data.subjects).toHaveLength(0);
    expect(result.current.data.items).toHaveLength(0);
    expect(result.current.data.goals.map((g) => g.title)).toEqual(["Practice"]);
  });

  it("restores a backup after resetting data and preferences", async () => {
    const { result } = await setup();
    act(() => result.current.updateSettings({ displayName: "Learner", weeklyGoalHours: 12, weekStartsOn: 0 }));
    act(() => result.current.saveGoal({ title: "Practice", targetDate: "2026-11-30", progress: 100, notes: "" }));
    const backup = result.current.data;
    act(() => result.current.resetAll());
    expect(result.current.data).toEqual(emptyData());
    act(() => result.current.importData(backup));
    expect(result.current.data).toEqual(backup);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")).toEqual(backup);
  });
});