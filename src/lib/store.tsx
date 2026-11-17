import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { emptyData, makeSampleData, uid, ymd } from "./sample";
import { parseData, STORAGE_KEY } from "./storage";
import type { AppData, Goal, PlanItem, Settings, Subject, Topic } from "./types";

interface Store {
  data: AppData; ready: boolean; storageError: string | null;
  addSubject(s: Omit<Subject, "id" | "createdAt" | "topics">): void;
  updateSubject(id: string, patch: Partial<Subject>): void;
  deleteSubject(id: string): void;
  addTopic(subjectId: string, title: string): void;
  updateTopic(subjectId: string, topicId: string, patch: Partial<Topic>): void;
  deleteTopic(subjectId: string, topicId: string): void;
  saveItem(item: Omit<PlanItem, "id"> & { id?: string }): void;
  toggleItem(id: string): void;
  deleteItem(id: string): void;
  saveGoal(g: Omit<Goal, "id"> & { id?: string }): void;
  deleteGoal(id: string): void;
  updateSettings(p: Partial<Settings>): void;
  clearSample(): void; loadSample(): void; resetAll(): void; importData(data: AppData): void;
}
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(emptyData);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    let raw: string | null = null;
    try { raw = localStorage.getItem(STORAGE_KEY); } catch { setStorageError("Browser storage is unavailable; changes won't be saved."); }
    const parsed = parseData(raw);
    if (raw && !parsed) setStorageError("Saved data was unreadable and has been reset.");
    setData(parsed ?? makeSampleData());
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { setStorageError("Couldn't save to browser storage."); }
  }, [data, ready]);

  const mut = useCallback((f: (d: AppData) => AppData) => setData((d) => f(d)), []);
  const mapSub = (id: string, f: (s: Subject) => Subject) => mut((d) => ({ ...d, subjects: d.subjects.map((s) => (s.id === id ? f(s) : s)) }));

  const store = useMemo<Store>(() => ({
    data, ready, storageError,
    addSubject: (s) => mut((d) => ({ ...d, subjects: [...d.subjects, { ...s, id: uid(), createdAt: ymd(new Date()), topics: [] }] })),
    updateSubject: (id, p) => mapSub(id, (s) => ({ ...s, ...p, sample: false })),
    deleteSubject: (id) => mut((d) => ({ ...d, subjects: d.subjects.filter((s) => s.id !== id), items: d.items.map((i) => (i.subjectId === id ? { ...i, subjectId: null } : i)) })),
    addTopic: (sid, title) => mapSub(sid, (s) => ({ ...s, topics: [...s.topics, { id: uid(), title, done: false }] })),
    updateTopic: (sid, tid, p) => mapSub(sid, (s) => ({ ...s, topics: s.topics.map((t) => (t.id === tid ? { ...t, ...p } : t)) })),
    deleteTopic: (sid, tid) => mapSub(sid, (s) => ({ ...s, topics: s.topics.filter((t) => t.id !== tid) })),
    saveItem: (item) => mut((d) => {
      const completedAt = item.done ? item.completedAt ?? ymd(new Date()) : undefined;
      if (item.id) return { ...d, items: d.items.map((i) => (i.id === item.id ? { ...(item as PlanItem), completedAt, sample: false } : i)) };
      const added: PlanItem = { ...item, completedAt, id: uid(), sample: false };
      return { ...d, items: [...d.items, added] };
    }),
    toggleItem: (id) => mut((d) => ({ ...d, items: d.items.map((i) => (i.id === id ? { ...i, done: !i.done, completedAt: !i.done ? ymd(new Date()) : undefined } : i)) })),
    deleteItem: (id) => mut((d) => ({ ...d, items: d.items.filter((i) => i.id !== id) })),
    saveGoal: (g) => mut((d) => {
      const goal: Goal = { ...g, id: g.id ?? uid(), sample: false };
      return { ...d, goals: g.id ? d.goals.map((x) => x.id === g.id ? goal : x) : [...d.goals, goal] };
    }),
    deleteGoal: (id) => mut((d) => ({ ...d, goals: d.goals.filter((g) => g.id !== id) })),
    updateSettings: (p) => mut((d) => ({ ...d, settings: { ...d.settings, ...p } })),
    clearSample: () => mut((d) => {
      const subjects = d.subjects.filter((s) => !s.sample);
      const ids = new Set(subjects.map((s) => s.id));
      return { ...d, subjects, goals: d.goals.filter((g) => !g.sample),
        items: d.items.filter((i) => !i.sample).map((i) => (i.subjectId && !ids.has(i.subjectId) ? { ...i, subjectId: null } : i)) };
    }),
    loadSample: () => mut((d) => { const s = makeSampleData(d.settings); return { ...d, subjects: [...d.subjects, ...s.subjects], items: [...d.items, ...s.items], goals: [...d.goals, ...s.goals] }; }),
    resetAll: () => setData(emptyData()),
    importData: (imported) => setData(imported),
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [data, ready, storageError, mut]);
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}
export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}
export const hasSample = (d: AppData) => d.subjects.some((s) => s.sample) || d.items.some((i) => i.sample) || d.goals.some((g) => g.sample);
