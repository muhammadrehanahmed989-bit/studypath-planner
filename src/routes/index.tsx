import { createFileRoute, Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { BookOpen, CalendarPlus, CheckCircle2, Clock, Flame, ListPlus, Plus, Sparkles, Target } from "lucide-react";
import { useMemo, useState } from "react";
import { Bar as RBar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { blankItem, ItemDialog } from "@/components/app/ItemDialog";
import { ItemRow } from "@/components/app/ItemRow";
import { colorVar } from "@/components/app/subject-visuals";
import { Bar, Card, EmptyState, StatCard } from "@/components/app/ui-bits";
import { currentStreak, fmtHours, overallProgress, studyMinutes, subjectProgress, weekActivity, weeklyConsistency } from "@/lib/metrics";
import { ymd } from "@/lib/sample";
import { hasSample, useStore } from "@/lib/store";
import type { PlanItem } from "@/lib/types";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Dashboard · StudyPath" },
    { name: "description", content: "Your study overview: time studied, tasks, subjects and weekly consistency." },
    { property: "og:title", content: "Dashboard · StudyPath" },
    { property: "og:description", content: "Your study overview at a glance." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Dashboard,
});

export const chartTooltip = { contentStyle: { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 10, color: "var(--foreground)", fontSize: 12 }, cursor: { fill: "var(--accent)" } };

function greeting() { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"; }

function Dashboard() {
  const { data } = useStore();
  const [dlg, setDlg] = useState<(Omit<PlanItem, "id"> & { id?: string }) | null>(null);
  const today = ymd(new Date());
  const week = useMemo(() => weekActivity(data.items, new Date(), data.settings.weekStartsOn), [data]);
  const weekMin = week.reduce((s, d) => s + d.minutes, 0);
  const tasks = data.items.filter((i) => i.kind === "task");
  const done = tasks.filter((t) => t.done).length;
  const upcoming = data.items.filter((i) => !i.done && i.date >= today).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start)).slice(0, 5);
  const overdue = data.items.filter((i) => !i.done && i.kind === "task" && (i.dueDate || i.date) < today).length;
  const goalPct = Math.min(100, Math.round((weekMin / 60 / data.settings.weeklyGoalHours) * 100));

  return (
    <div className="space-y-6">
      <section className="hero-surface relative overflow-hidden p-6 sm:p-8 animate-in-up">
        <p className="text-sm text-muted-foreground">{format(new Date(), "EEEE, MMMM d, yyyy")}</p>
        <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">{greeting()}, {data.settings.displayName.split(" ")[0]}.</h1>
        <p className="mt-2 max-w-xl text-muted-foreground">
          {upcoming.length ? <>You have <span className="text-foreground">{upcoming.filter((u) => u.date === today).length} items today</span>{overdue > 0 && <> and <span className="text-destructive">{overdue} overdue</span></>}. Keep the momentum going.</> : "Your schedule is clear. Plan your next study session."}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button variant="hero" onClick={() => setDlg(blankItem("session"))}><CalendarPlus /> Plan session</Button>
          <Button variant="secondary" onClick={() => setDlg(blankItem("task"))}><ListPlus /> Add task</Button>
          <Button variant="ghost" asChild><Link to="/subjects"><BookOpen /> Subjects</Link></Button>
          <Button variant="ghost" asChild><Link to="/assistant"><Sparkles /> AI plan</Link></Button>
        </div>
        {hasSample(data) && <p className="mt-4 text-xs text-gold">Showing sample data. <Link to="/settings" className="underline underline-offset-2">Clear it in Settings</Link>.</p>}
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Clock} label="Study time (total)" value={fmtHours(studyMinutes(data.items))} hint={`${fmtHours(weekMin)} this week`} />
        <StatCard icon={CheckCircle2} label="Tasks completed" value={`${done}/${tasks.length}`} hint={overdue ? `${overdue} overdue` : "Nothing overdue"} tone="success" />
        <StatCard icon={BookOpen} label="Active subjects" value={String(data.subjects.length)} hint={`${data.subjects.reduce((s, x) => s + x.topics.length, 0)} topics tracked`} tone="gold" />
        <StatCard icon={Flame} label="Weekly consistency" value={`${weeklyConsistency(data.items)}%`} hint={`${currentStreak(data.items)}-day streak`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="This week's study activity" action={<span className="text-xs text-muted-foreground">minutes per day</span>}>
          {weekMin === 0 ? <EmptyState icon={Clock} title="No completed study time this week" description="Complete a study session to see it here." /> : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={week}><CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} width={32} />
                  <Tooltip {...chartTooltip} formatter={(v: number) => [fmtHours(v), "Studied"]} />
                  <RBar dataKey="minutes" fill="var(--primary)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
        <Card title="Overall progress">
          <div className="flex items-end gap-2"><span className="font-display text-4xl font-semibold">{overallProgress(data.subjects)}%</span><span className="mb-1 text-sm text-muted-foreground">topics complete</span></div>
          <div className="mt-3"><Bar value={overallProgress(data.subjects)} /></div>
          <div className="mt-5 space-y-3">
            {data.subjects.slice(0, 4).map((s) => (
              <div key={s.id}><div className="mb-1 flex justify-between text-xs"><span>{s.name}</span><span className="text-muted-foreground">{subjectProgress(s)}%</span></div><Bar value={subjectProgress(s)} color={colorVar(s.color)} /></div>
            ))}
            {!data.subjects.length && <p className="text-sm text-muted-foreground">Add subjects to track progress.</p>}
          </div>
          <div className="mt-5 rounded-lg border border-border p-3">
            <div className="flex items-center justify-between text-xs"><span className="flex items-center gap-1.5"><Target className="size-3.5 text-gold" />Weekly goal</span><span className="text-muted-foreground">{fmtHours(weekMin)} / {data.settings.weeklyGoalHours}h</span></div>
            <div className="mt-2"><Bar value={goalPct} color="var(--gold)" /></div>
          </div>
        </Card>
      </div>

      <Card title="Upcoming" action={<Button size="sm" variant="ghost" asChild><Link to="/planner">Open planner</Link></Button>}>
        {upcoming.length ? <ul className="grid gap-2 md:grid-cols-2">{upcoming.map((i) => <ItemRow key={i.id} item={i} showDate onEdit={setDlg} />)}</ul>
          : <EmptyState icon={CalendarPlus} title="Nothing scheduled" description="Plan a session or add a task to fill your week." action={<Button variant="hero" size="sm" onClick={() => setDlg(blankItem("session"))}><Plus /> Plan session</Button>} />}
      </Card>
      <ItemDialog open={!!dlg} onOpenChange={(o) => !o && setDlg(null)} initial={dlg} />
    </div>
  );
}
