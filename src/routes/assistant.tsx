import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, EmptyState } from "@/components/app/ui-bits";
import { CalendarPlus, Sparkles } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useStore } from "@/lib/store";
import { ymd } from "@/lib/sample";
import { makeOfflinePlan, type SuggestedSession } from "@/lib/offline-plan";
import { toast } from "sonner";

export const Route = createFileRoute("/assistant")({
  head: () => ({ meta: [
    { title: "Assistant · StudyPath" }, { name: "description", content: "StudyPath assistant page." },
    { property: "og:title", content: "Assistant · StudyPath" }, { property: "og:description", content: "StudyPath assistant page." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Assistant,
});

function Assistant() {
  const { data, saveItem } = useStore();
  const [selected, setSelected] = useState(data.subjects.map((s) => s.id));
  const [hours, setHours] = useState(String(data.settings.weeklyGoalHours));
  const [goal, setGoal] = useState("");
  const [deadline, setDeadline] = useState(ymd(new Date()));
  const [notes, setNotes] = useState("");
  const [plan, setPlan] = useState<SuggestedSession[]>([]);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");
  return <div><PageHeader title="AI Study Assistant" /><div className="mb-6 rounded-lg border border-gold/30 bg-gold/10 p-4 text-sm"><span className="font-semibold text-gold">Offline planner · No live AI connected</span><p className="mt-1 text-muted-foreground">Suggestions are generated locally from your subjects and time budget, not by an AI provider.</p></div>
    <div className="grid items-start gap-8 xl:grid-cols-2"><form className="space-y-5" onSubmit={(e) => { e.preventDefault(); const subjects = data.subjects.filter((s) => selected.includes(s.id)).map((s) => s.name); if (!subjects.length || !goal.trim() || !deadline || deadline < ymd(new Date()) || !Number.isFinite(Number(hours)) || Number(hours) < 1 || Number(hours) > 80) { setError("Select a subject, enter a goal, choose today or a future deadline, and allow 1–80 hours per week."); return; } setPlan(makeOfflinePlan({ subjects, hoursPerWeek: Number(hours), goal: goal.trim(), deadline, notes })); setAdded(false); setError(""); }}>
      <fieldset><legend className="mb-3 text-sm font-medium">Subjects</legend><div className="flex flex-wrap gap-4">{data.subjects.map((s) => <label key={s.id} className="flex items-center gap-2 text-sm"><Checkbox checked={selected.includes(s.id)} onCheckedChange={(v) => setSelected((ids) => v === true ? [...ids, s.id] : ids.filter((id) => id !== s.id))} />{s.name}</label>)}</div>{!data.subjects.length && <p className="text-sm text-muted-foreground">Add a subject in My Subjects first.</p>}</fieldset>
      <div className="space-y-2"><Label htmlFor="ai-goal">Learning goal</Label><Input id="ai-goal" maxLength={500} value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Prepare for an exam, build a skill…" /></div>
      <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="ai-hours">Hours per week</Label><Input id="ai-hours" type="number" min={1} max={80} step="any" value={hours} onChange={(e) => setHours(e.target.value)} /></div><div className="space-y-2"><Label htmlFor="ai-deadline">Deadline</Label><Input id="ai-deadline" type="date" min={ymd(new Date())} value={deadline} onChange={(e) => setDeadline(e.target.value)} /></div></div>
      <div className="space-y-2"><Label htmlFor="ai-notes">Focus areas or notes</Label><Textarea id="ai-notes" maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} /></div>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button variant="hero" type="submit"><Sparkles />Create offline plan</Button>
    </form><section>{plan.length ? <><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold">Suggested schedule</h2><Button disabled={added} onClick={() => { plan.forEach((s) => saveItem({ kind: "session", title: s.title, subjectId: data.subjects.find((sub) => sub.name === s.subject)?.id ?? null, date: s.date, start: s.start, end: s.end, dueDate: "", priority: "medium", notes: s.notes, done: false })); setAdded(true); toast.success("Sessions added to your planner"); }}><CalendarPlus />{added ? "Added to planner" : "Add to planner"}</Button></div><ol className="space-y-3">{plan.map((s, i) => <li className="border-b border-border pb-3" key={i}><h3 className="break-words text-sm font-medium">{s.title}</h3><p className="mt-1 text-xs text-muted-foreground">{s.date} · {s.start}–{s.end}</p></li>)}</ol></> : <EmptyState icon={Sparkles} title="Your next study plan" />}</section></div>
  </div>;
}
