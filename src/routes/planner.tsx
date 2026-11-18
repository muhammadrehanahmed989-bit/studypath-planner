import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, EmptyState } from "@/components/app/ui-bits";
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useState } from "react";
import { addDays, format, parseISO, startOfWeek } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ItemDialog, blankItem } from "@/components/app/ItemDialog";
import { ItemRow } from "@/components/app/ItemRow";
import { useStore } from "@/lib/store";
import { ymd } from "@/lib/sample";
import type { PlanItem } from "@/lib/types";

export const Route = createFileRoute("/planner")({
  head: () => ({ meta: [
    { title: "Planner · StudyPath" }, { name: "description", content: "StudyPath planner page." },
    { property: "og:title", content: "Planner · StudyPath" }, { property: "og:description", content: "StudyPath planner page." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Planner,
});

function Planner() {
  const { data } = useStore();
  const [date, setDate] = useState(ymd(new Date()));
  const [mode, setMode] = useState("week");
  const [kind, setKind] = useState("all");
  const [status, setStatus] = useState("all");
  const [subject, setSubject] = useState("");
  const [dlg, setDlg] = useState<(Omit<PlanItem, "id"> & { id?: string }) | null>(null);
  const ref = parseISO(date);
  const start = mode === "week" ? startOfWeek(ref, { weekStartsOn: data.settings.weekStartsOn }) : ref;
  const days = Array.from({ length: mode === "week" ? 7 : 1 }, (_, n) => ymd(addDays(start, n)));
  const filtered = data.items.filter((i) => (kind === "all" || i.kind === kind) && (!subject || i.subjectId === subject) && (status === "all" || (status === "done" ? i.done : status === "overdue" ? !i.done && (i.dueDate || i.date) < ymd(new Date()) : !i.done)));
  const displayedDays = mode === "agenda" ? [...new Set(filtered.map((i) => i.date))].sort() : days;
  return <div><PageHeader title="Study Planner" actions={<><Button variant="hero" onClick={() => setDlg(blankItem("session", date))}><Plus />Session</Button><Button variant="secondary" onClick={() => setDlg(blankItem("task", date))}><Plus />Task</Button></>} />
    <div className="mb-5 flex flex-wrap items-center gap-3"><Tabs value={mode} onValueChange={setMode}><TabsList><TabsTrigger value="day">Day</TabsTrigger><TabsTrigger value="week">Week</TabsTrigger><TabsTrigger value="agenda">Agenda</TabsTrigger></TabsList></Tabs>
      {mode !== "agenda" && <div className="flex max-w-full flex-wrap items-center gap-1"><Button size="icon" variant="ghost" aria-label="Previous period" title="Previous period" onClick={() => setDate(ymd(addDays(ref, mode === "week" ? -7 : -1)))}><ChevronLeft /></Button><Input className="w-40" type="date" aria-label="Planner date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} /><Button size="icon" variant="ghost" aria-label="Next period" title="Next period" onClick={() => setDate(ymd(addDays(ref, mode === "week" ? 7 : 1)))}><ChevronRight /></Button><Button variant="ghost" onClick={() => setDate(ymd(new Date()))}>Today</Button></div>}
    </div>
    <div className="mb-6 flex flex-wrap gap-3">{[{ label: "Item type", value: kind, set: setKind, options: [["all", "All types"], ["session", "Sessions"], ["task", "Tasks"]] }, { label: "Status", value: status, set: setStatus, options: [["all", "All statuses"], ["pending", "Pending"], ["done", "Completed"], ["overdue", "Overdue"]] }, { label: "Subject filter", value: subject, set: setSubject, options: [["", "All subjects"], ...data.subjects.map((s) => [s.id, s.name])] }].map((f) => <select key={f.label} aria-label={f.label} className="h-9 max-w-full rounded-md border border-input bg-background px-3 text-sm" value={f.value} onChange={(e) => f.set(e.target.value)}>{f.options.map(([v, label]) => <option key={v} value={v}>{label}</option>)}</select>)}</div>
    <div className="space-y-6">{displayedDays.map((d) => { const items = filtered.filter((i) => i.date === d).sort((a, b) => a.start.localeCompare(b.start)); return <section key={d}><div className="mb-2 flex items-center justify-between border-b border-border pb-2"><h2 className={`text-sm font-semibold ${d === ymd(new Date()) ? "text-primary" : ""}`}>{format(parseISO(d), "EEEE, MMM d")}</h2><Button size="icon" variant="ghost" aria-label={`Add item on ${d}`} title="Add session" onClick={() => setDlg(blankItem("session", d))}><Plus /></Button></div>{items.length ? <ul className="grid gap-2 xl:grid-cols-2">{items.map((i) => <ItemRow key={i.id} item={i} onEdit={setDlg} />)}</ul> : <p className="py-3 text-sm text-muted-foreground">Nothing scheduled</p>}</section>; })}</div>
    {!displayedDays.length && <EmptyState icon={CalendarDays} title="No items match your filters" />}
    <ItemDialog open={!!dlg} initial={dlg} onOpenChange={(o) => !o && setDlg(null)} />
  </div>;
}
