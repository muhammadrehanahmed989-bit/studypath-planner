export type Priority = "low" | "medium" | "high";
export type SubjectColor = "blue" | "gold" | "teal" | "rose" | "violet" | "lime" | "orange" | "sky";
export type SubjectIcon = "book" | "flask" | "calculator" | "globe" | "code" | "palette" | "music" | "languages" | "atom" | "landmark";

export interface Topic { id: string; title: string; done: boolean }
export interface Subject {
  id: string; name: string; description: string; color: SubjectColor; icon: SubjectIcon;
  topics: Topic[]; createdAt: string; sample?: boolean;
}
export interface PlanItem {
  id: string; kind: "session" | "task"; title: string; subjectId: string | null;
  date: string; start: string; end: string; dueDate: string; priority: Priority;
  notes: string; done: boolean; completedAt?: string | undefined; sample?: boolean;
}
export interface Goal {
  id: string; title: string; targetDate: string; progress: number; notes: string; sample?: boolean;
}
export interface Settings { displayName: string; weeklyGoalHours: number; weekStartsOn: 0 | 1 }
export interface AppData { version: 1; subjects: Subject[]; items: PlanItem[]; goals: Goal[]; settings: Settings }
