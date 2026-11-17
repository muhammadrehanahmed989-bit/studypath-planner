import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { useStore } from "@/lib/store";
import { ymd } from "@/lib/sample";
import type { Goal } from "@/lib/types";

export function GoalDialog({ initial, onClose }: { initial: Goal | null; onClose: () => void }) {
  const { saveGoal } = useStore();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [date, setDate] = useState(initial?.targetDate ?? ymd(new Date()));
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [progress, setProgress] = useState(initial?.progress ?? 0);
  const [error, setError] = useState("");
  return <Dialog open onOpenChange={(o) => !o && onClose()}><DialogContent><DialogHeader><DialogTitle>{initial ? "Edit goal" : "New goal"}</DialogTitle><DialogDescription>A clear target for your next milestone.</DialogDescription></DialogHeader>
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (!title.trim() || !date) { setError("Add a title and target date."); return; } saveGoal({ ...(initial ? { id: initial.id } : {}), title: title.trim(), targetDate: date, notes: notes.trim(), progress }); onClose(); }}>
      <div className="space-y-2"><Label htmlFor="goal-title">Goal title</Label><Input id="goal-title" maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} /></div>
      <div className="space-y-2"><Label htmlFor="goal-date">Target date</Label><Input id="goal-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
      <div className="space-y-3"><Label>Progress · {progress}%</Label><Slider aria-label="Goal progress" value={[progress]} onValueChange={(v) => setProgress(v[0] ?? 0)} min={0} max={100} step={5} /></div>
      <div className="space-y-2"><Label htmlFor="goal-notes">Notes</Label><Textarea id="goal-notes" value={notes} maxLength={1000} onChange={(e) => setNotes(e.target.value)} /></div>
      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      <div className="flex justify-end gap-2"><Button variant="ghost" type="button" onClick={onClose}>Cancel</Button><Button variant="hero" type="submit">Save goal</Button></div>
    </form></DialogContent></Dialog>;
}