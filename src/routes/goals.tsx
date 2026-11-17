import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, EmptyState, Bar, SampleTag } from "@/components/app/ui-bits";
import { Check, LockKeyhole, Pencil, Plus, Target, Trash2, Trophy } from "lucide-react";
import { useState } from "react";
import { format, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Confirm } from "@/components/app/Confirm";
import { GoalDialog } from "@/components/app/GoalDialog";
import { useStore } from "@/lib/store";
import { achievements } from "@/lib/metrics";
import { ymd } from "@/lib/sample";
import type { Goal } from "@/lib/types";

export const Route = createFileRoute("/goals")({
  head: () => ({ meta: [
    { title: "Goals · StudyPath" }, { name: "description", content: "StudyPath goals page." },
    { property: "og:title", content: "Goals · StudyPath" }, { property: "og:description", content: "StudyPath goals page." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Goals,
});

function Goals() {
  const { data, saveGoal, deleteGoal } = useStore();
  const [dialog, setDialog] = useState<{ initial: Goal | null } | null>(null);
  const [filter, setFilter] = useState("all");
  const badges = achievements(data);
  const goals = data.goals.filter((g) => filter === "all" || (filter === "complete" ? g.progress === 100 : g.progress < 100));
  return <div className="space-y-8"><div><PageHeader title="Goals & Achievements" actions={<Button variant="hero" onClick={() => setDialog({ initial: null })}><Plus />New goal</Button>} />
    <Tabs className="mb-5" value={filter} onValueChange={setFilter}><TabsList><TabsTrigger value="all">All goals</TabsTrigger><TabsTrigger value="active">Active</TabsTrigger><TabsTrigger value="complete">Completed</TabsTrigger></TabsList></Tabs>
    {goals.length ? <div className="grid gap-4 md:grid-cols-2">{goals.map((g) => <section className="surface p-5" key={g.id}><div className="flex items-start gap-2"><Target className="mt-1 size-5 shrink-0 text-gold" /><h2 className="min-w-0 flex-1 break-words font-semibold">{g.title}</h2><Button size="icon" variant="ghost" title="Edit goal" aria-label={`Edit ${g.title}`} onClick={() => setDialog({ initial: g })}><Pencil /></Button><Confirm title="Delete goal?" description={g.title} onConfirm={() => deleteGoal(g.id)} trigger={<Button size="icon" variant="ghost" title="Delete goal" aria-label={`Delete ${g.title}`}><Trash2 /></Button>} /></div>
      <p className={`my-2 text-xs ${g.progress < 100 && g.targetDate < ymd(new Date()) ? "text-destructive" : "text-muted-foreground"}`}>{g.targetDate ? `Target ${format(parseISO(g.targetDate), "MMM d, yyyy")}` : "No target date"}{g.progress < 100 && g.targetDate < ymd(new Date()) ? " · Overdue" : ""}</p>{g.sample && <SampleTag />}
      {g.notes && <p className="my-3 break-words text-sm text-muted-foreground">{g.notes}</p>}<div className="mb-2 mt-4 flex justify-between text-sm"><span>{g.progress === 100 ? "Completed" : "In progress"}</span><span>{g.progress}%</span></div><Bar value={g.progress} color={g.progress === 100 ? "var(--success)" : "var(--gold)"} />
      <Button className="mt-4" variant="ghost" size="sm" onClick={() => saveGoal({ ...g, progress: g.progress === 100 ? 0 : 100 })}><Check />{g.progress === 100 ? "Reopen goal" : "Mark complete"}</Button>
    </section>)}</div> : <EmptyState icon={Target} title="No goals here yet" />}</div>
    <section><div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-semibold">Achievements</h2><span className="text-sm text-gold">{badges.filter((b) => b.earned).length} / {badges.length} earned</span></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{badges.map((b) => <div key={b.id} className={`surface p-5 ${b.earned ? "border-gold/40" : ""}`}><div className="mb-3 flex items-center gap-3">{b.earned ? <Trophy className="size-6 text-gold" /> : <LockKeyhole className="size-5 text-muted-foreground" />}<h3 className="font-semibold">{b.title}</h3></div><p className="mb-4 text-sm text-muted-foreground">{b.description}</p><Bar value={Math.round(b.progress / b.target * 100)} color={b.earned ? "var(--gold)" : undefined} /><p className="mt-2 text-xs text-muted-foreground">{b.earned ? "Earned" : `${b.progress} / ${b.target}`}</p></div>)}</div></section>
    {dialog && <GoalDialog initial={dialog.initial} onClose={() => setDialog(null)} />}
  </div>;
}
