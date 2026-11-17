import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, EmptyState, Bar, SampleTag } from "@/components/app/ui-bits";
import { BookOpen, Pencil, Plus, Trash2, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Confirm } from "@/components/app/Confirm";
import { SubjectDialog } from "@/components/app/SubjectDialog";
import { SubjectBadge, colorVar } from "@/components/app/subject-visuals";
import { useStore } from "@/lib/store";
import { subjectProgress } from "@/lib/metrics";
import type { Subject } from "@/lib/types";

export const Route = createFileRoute("/subjects")({
  head: () => ({ meta: [
    { title: "Subjects · StudyPath" }, { name: "description", content: "StudyPath subjects page." },
    { property: "og:title", content: "Subjects · StudyPath" }, { property: "og:description", content: "StudyPath subjects page." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Subjects,
});

function Subjects() {
  const { data, deleteSubject, addTopic, updateTopic, deleteTopic } = useStore();
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState<{ initial: Subject | null } | null>(null);
  const [editing, setEditing] = useState<{ sid: string; tid: string; title: string } | null>(null);
  const subjects = data.subjects.filter((s) => s.name.toLowerCase().includes(query.toLowerCase()));
  return <div><PageHeader title="My Subjects" actions={<Button variant="hero" onClick={() => setDialog({ initial: null })}><Plus />Add subject</Button>} />
    <div className="relative mb-6 max-w-md"><Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" /><Input aria-label="Search subjects" placeholder="Search subjects" className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
    {subjects.length ? <div className="grid items-start gap-5 xl:grid-cols-2">{subjects.map((s) => <section key={s.id} className="surface p-5">
      <div className="flex items-start gap-3"><SubjectBadge color={s.color} icon={s.icon} /><div className="min-w-0 flex-1"><h2 className="break-words text-lg font-semibold">{s.name}</h2>{s.sample && <SampleTag />}</div><Button variant="ghost" size="icon" title="Edit subject" aria-label={`Edit ${s.name}`} onClick={() => setDialog({ initial: s })}><Pencil /></Button><Confirm title="Delete subject?" description="Its topics will be removed. Existing tasks and sessions will be kept without a subject." onConfirm={() => deleteSubject(s.id)} trigger={<Button variant="ghost" size="icon" title="Delete subject" aria-label={`Delete ${s.name}`} className="text-destructive"><Trash2 /></Button>} /></div>
      {s.description && <p className="mt-3 break-words text-sm text-muted-foreground">{s.description}</p>}
      <div className="my-4"><div className="mb-2 flex justify-between text-xs text-muted-foreground"><span>{s.topics.filter((t) => t.done).length} / {s.topics.length} topics</span><span>{subjectProgress(s)}%</span></div><Bar value={subjectProgress(s)} color={colorVar(s.color)} /></div>
      <ul className="space-y-1">{s.topics.map((t) => <li key={t.id} className="flex items-center gap-2 border-b border-border py-2"><Checkbox checked={t.done} aria-label={`Complete ${t.title}`} onCheckedChange={(v) => updateTopic(s.id, t.id, { done: v === true })} />
        {editing?.tid === t.id ? <form className="flex min-w-0 flex-1 gap-1" onSubmit={(e) => { e.preventDefault(); if (editing.title.trim()) { updateTopic(s.id, t.id, { title: editing.title.trim() }); setEditing(null); } }}><Input aria-label="Topic title" maxLength={120} value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /><Button size="sm" type="submit">Save</Button><Button size="sm" variant="ghost" type="button" onClick={() => setEditing(null)}>Cancel</Button></form> : <><span className={`min-w-0 flex-1 break-words text-sm ${t.done ? "text-muted-foreground line-through" : ""}`}>{t.title}</span><Button variant="ghost" size="icon" title="Edit topic" aria-label={`Edit topic ${t.title}`} onClick={() => setEditing({ sid: s.id, tid: t.id, title: t.title })}><Pencil /></Button><Confirm title="Delete topic?" description={t.title} onConfirm={() => deleteTopic(s.id, t.id)} trigger={<Button variant="ghost" size="icon" title="Delete topic" aria-label={`Delete topic ${t.title}`}><Trash2 /></Button>} /></>}</li>)}</ul>
      <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget; const input = new FormData(form).get("topic"); if (typeof input === "string" && input.trim()) { addTopic(s.id, input.trim()); form.reset(); } }}><Input name="topic" required maxLength={120} placeholder="New topic" aria-label={`New topic for ${s.name}`} /><Button type="submit" size="icon" title="Add topic" aria-label={`Add topic to ${s.name}`}><Plus /></Button></form>
    </section>)}</div> : <EmptyState icon={BookOpen} title={query ? "No matching subjects" : "Your subjects start here"} />}
    {dialog && <SubjectDialog initial={dialog.initial} onClose={() => setDialog(null)} />}
  </div>;
}
