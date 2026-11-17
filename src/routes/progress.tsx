import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, EmptyState, Bar, Card, StatCard } from "@/components/app/ui-bits";
import { BookOpen, Clock, Flame, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { BarChart, Bar as ChartBar, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useStore } from "@/lib/store";
import { currentStreak, fmtHours, longestStreak, minutesBySubject, overallProgress, studyMinutes, subjectProgress, weeklyTrend } from "@/lib/metrics";
import { SubjectBadge, colorVar } from "@/components/app/subject-visuals";

export const Route = createFileRoute("/progress")({
  head: () => ({ meta: [
    { title: "Progress · StudyPath" }, { name: "description", content: "StudyPath progress page." },
    { property: "og:title", content: "Progress · StudyPath" }, { property: "og:description", content: "StudyPath progress page." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Progress,
});

function Progress() {
  const { data } = useStore();
  const [weeks, setWeeks] = useState("8");
  const trend = weeklyTrend(data.items, Number(weeks), new Date(), data.settings.weekStartsOn);
  const subjectTime = minutesBySubject(data);
  const maxMinutes = Math.max(1, ...subjectTime.map((s) => s.minutes));
  const tasks = data.items.filter((i) => i.kind === "task");
  return <div className="space-y-6"><PageHeader title="Progress Tracker" />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard icon={Clock} label="Completed study time" value={fmtHours(studyMinutes(data.items))} /><StatCard icon={BookOpen} label="Topics complete" value={`${overallProgress(data.subjects)}%`} tone="gold" /><StatCard icon={CheckCircle2} label="Tasks completed" value={`${tasks.filter((t) => t.done).length}/${tasks.length}`} tone="success" /><StatCard icon={Flame} label="Current streak" value={`${currentStreak(data.items)} days`} hint={`Best: ${longestStreak(data.items)} days`} /></div>
    <Card title="Weekly study trend" action={<Tabs value={weeks} onValueChange={setWeeks}><TabsList><TabsTrigger value="4">4 weeks</TabsTrigger><TabsTrigger value="8">8 weeks</TabsTrigger></TabsList></Tabs>}>
      {trend.some((w) => w.hours > 0) ? <div className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={trend}><CartesianGrid vertical={false} stroke="var(--border)" /><XAxis dataKey="week" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} /><YAxis stroke="var(--muted-foreground)" fontSize={12} width={32} tickLine={false} axisLine={false} /><Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", color: "var(--foreground)" }} cursor={{ fill: "var(--accent)" }} formatter={(v: number) => [`${v}h`, "Study time"]} /><ChartBar dataKey="hours" fill="var(--primary)" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div> : <EmptyState icon={Clock} title="No completed sessions in this period" />}
    </Card>
    <div className="grid gap-6 lg:grid-cols-2"><Card title="Time by subject">{subjectTime.length ? <div className="space-y-5">{subjectTime.map((s) => <div key={s.name}><div className="mb-2 flex justify-between gap-3 text-sm"><span className="break-words">{s.name}</span><span className="shrink-0 text-muted-foreground">{fmtHours(s.minutes)}</span></div><Bar value={Math.round(s.minutes / maxMinutes * 100)} color={colorVar(s.color)} /></div>)}</div> : <EmptyState icon={BookOpen} title="No subjects yet" />}</Card>
      <Card title="Topic completion">{data.subjects.length ? <div className="space-y-5">{data.subjects.map((s) => <div key={s.id} className="flex gap-3"><SubjectBadge color={s.color} icon={s.icon} /><div className="min-w-0 flex-1"><div className="mb-2 flex justify-between gap-3 text-sm"><span className="break-words">{s.name}</span><span>{subjectProgress(s)}%</span></div><Bar value={subjectProgress(s)} color={colorVar(s.color)} /><p className="mt-1 text-xs text-muted-foreground">{s.topics.filter((t) => t.done).length} of {s.topics.length} topics</p></div></div>)}</div> : <EmptyState icon={BookOpen} title="No topics tracked yet" />}</Card></div>
  </div>;
}
