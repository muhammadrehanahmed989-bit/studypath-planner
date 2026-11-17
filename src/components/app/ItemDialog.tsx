import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ymd } from "@/lib/sample";
import { useStore } from "@/lib/store";
import type { PlanItem } from "@/lib/types";

const selectCls = "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring [&>option]:bg-popover";

export function blankItem(kind: PlanItem["kind"], date = ymd(new Date())): Omit<PlanItem, "id"> {
  return { kind, title: "", subjectId: null, date, start: kind === "session" ? "16:00" : "", end: kind === "session" ? "17:00" : "", dueDate: kind === "task" ? date : "", priority: "medium", notes: "", done: false };
}

export function ItemDialog({ open, onOpenChange, initial }: { open: boolean; onOpenChange: (o: boolean) => void; initial: (Omit<PlanItem, "id"> & { id?: string }) | null }) {
  const { data, saveItem } = useStore();
  const [f, setF] = useState<Omit<PlanItem, "id"> & { id?: string }>(initial ?? blankItem("session"));
  const [err, setErr] = useState<{ title?: string; date?: string; time?: string }>({});
  useEffect(() => { if (open && initial) { setF(initial); setErr({}); } }, [open, initial]);
  const set = <K extends keyof PlanItem>(k: K, v: PlanItem[K]) => setF((p) => ({ ...p, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: { title?: string; date?: string; time?: string } = {};
    if (!f.title.trim()) er.title = "Title is required.";
    if (!f.date) er.date = "Date is required.";
    if (f.kind === "session") {
      if (!f.start || !f.end) er.time = "Start and end time are required.";
      else if (f.end <= f.start) er.time = "End time must be after start time.";
    }
    setErr(er);
    if (Object.keys(er).length) return;
    saveItem({ ...f, title: f.title.trim() });
    toast.success(f.id ? "Changes saved" : f.kind === "session" ? "Study session added" : "Task added");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{f.id ? "Edit" : "New"} {f.kind === "session" ? "study session" : "task"}</DialogTitle>
          <DialogDescription>{f.kind === "session" ? "Schedule focused time for a subject." : "Track an assignment or to-do."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          {!f.id && (
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1" role="radiogroup" aria-label="Type">
              {(["session", "task"] as const).map((k) => (
                <button type="button" key={k} role="radio" aria-checked={f.kind === k} onClick={() => setF((p) => ({ ...blankItem(k, p.date), title: p.title, subjectId: p.subjectId, notes: p.notes }))}
                  className={`rounded-md py-1.5 text-sm font-medium transition ${f.kind === k ? "bg-card shadow" : "text-muted-foreground"}`}>{k === "session" ? "Study session" : "Task"}</button>
              ))}
            </div>
          )}
          <div className="grid gap-1.5"><Label htmlFor="it-title">Title</Label>
            <Input id="it-title" value={f.title} onChange={(e) => set("title", e.target.value)} maxLength={120} aria-invalid={!!err.title} placeholder={f.kind === "session" ? "e.g. Review chapter 3" : "e.g. Lab report"} />
            {err.title && <p className="text-xs text-destructive">{err.title}</p>}</div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5"><Label htmlFor="it-sub">Subject</Label>
              <select id="it-sub" className={selectCls} value={f.subjectId ?? ""} onChange={(e) => set("subjectId", e.target.value || null)}>
                <option value="">No subject</option>
                {data.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select></div>
            <div className="grid gap-1.5"><Label htmlFor="it-pri">Priority</Label>
              <select id="it-pri" className={selectCls} value={f.priority} onChange={(e) => set("priority", e.target.value as PlanItem["priority"])}>
                <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
              </select></div>
            <div className="grid gap-1.5"><Label htmlFor="it-date">{f.kind === "task" ? "Planned date" : "Date"}</Label>
              <Input id="it-date" type="date" value={f.date} onChange={(e) => set("date", e.target.value)} aria-invalid={!!err.date} />
              {err.date && <p className="text-xs text-destructive">{err.date}</p>}</div>
            {f.kind === "task" ? (
              <div className="grid gap-1.5"><Label htmlFor="it-due">Due date</Label>
                <Input id="it-due" type="date" value={f.dueDate} onChange={(e) => set("dueDate", e.target.value)} /></div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div className="grid gap-1.5"><Label htmlFor="it-s">Start</Label><Input id="it-s" type="time" value={f.start} onChange={(e) => set("start", e.target.value)} /></div>
                <div className="grid gap-1.5"><Label htmlFor="it-e">End</Label><Input id="it-e" type="time" value={f.end} onChange={(e) => set("end", e.target.value)} /></div>
              </div>
            )}
          </div>
          {err.time && <p className="-mt-2 text-xs text-destructive">{err.time}</p>}
          <div className="grid gap-1.5"><Label htmlFor="it-notes">Notes</Label>
            <Textarea id="it-notes" rows={3} value={f.notes} onChange={(e) => set("notes", e.target.value)} maxLength={1000} placeholder="Optional" /></div>
          <label className="flex items-center gap-2 text-sm"><Checkbox checked={f.done} onCheckedChange={(v) => set("done", v === true)} /> Mark as completed</label>
          <DialogFooter><Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button><Button type="submit" variant="hero">Save</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
