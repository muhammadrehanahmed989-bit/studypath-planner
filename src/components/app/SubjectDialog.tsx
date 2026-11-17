import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SUBJECT_COLORS, SUBJECT_ICONS, ColorDot } from "./subject-visuals";
import { useStore } from "@/lib/store";
import type { Subject, SubjectColor, SubjectIcon } from "@/lib/types";

export function SubjectDialog({ initial, onClose }: { initial: Subject | null; onClose: () => void }) {
  const { addSubject, updateSubject } = useStore();
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [color, setColor] = useState<SubjectColor>(initial?.color ?? "blue");
  const [icon, setIcon] = useState<SubjectIcon>(initial?.icon ?? "book");
  const [error, setError] = useState("");
  return <Dialog open onOpenChange={(open) => !open && onClose()}><DialogContent><DialogHeader><DialogTitle>{initial ? "Edit subject" : "New subject"}</DialogTitle><DialogDescription>Make room for what you’re learning.</DialogDescription></DialogHeader>
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (!name.trim()) { setError("Subject name is required."); return; } const fields = { name: name.trim(), description: description.trim(), color, icon, sample: false }; if (initial) updateSubject(initial.id, fields); else addSubject(fields); onClose(); }}>
      <div className="space-y-2"><Label htmlFor="subject-name">Name</Label><Input id="subject-name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} aria-invalid={!!error} />{error && <p role="alert" className="text-sm text-destructive">{error}</p>}</div>
      <div className="space-y-2"><Label htmlFor="subject-description">Description</Label><Textarea id="subject-description" value={description} maxLength={500} onChange={(e) => setDescription(e.target.value)} /></div>
      <fieldset><legend className="mb-2 text-sm">Color</legend><div className="flex flex-wrap gap-2">{SUBJECT_COLORS.map((c) => <Button type="button" key={c} size="icon" variant={color === c ? "outline" : "ghost"} aria-label={`${c} color`} aria-pressed={color === c} title={c} onClick={() => setColor(c)}><ColorDot color={c} /></Button>)}</div></fieldset>
      <fieldset><legend className="mb-2 text-sm">Icon</legend><div className="flex flex-wrap gap-2">{Object.entries(SUBJECT_ICONS).map(([key, Icon]) => <Button type="button" key={key} size="icon" title={key} aria-label={`${key} icon`} aria-pressed={icon === key} variant={icon === key ? "secondary" : "ghost"} onClick={() => setIcon(key as SubjectIcon)}><Icon /></Button>)}</div></fieldset>
      <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={onClose}>Cancel</Button><Button variant="hero" type="submit">Save subject</Button></div>
    </form></DialogContent></Dialog>;
}