import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app/ui-bits";
import { Download, Upload, Save, Trash2, Database } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Confirm } from "@/components/app/Confirm";
import { hasSample, useStore } from "@/lib/store";
import { parseData } from "@/lib/storage";
import { ymd } from "@/lib/sample";
import type { AppData } from "@/lib/types";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [
    { title: "Settings · StudyPath" }, { name: "description", content: "StudyPath settings page." },
    { property: "og:title", content: "Settings · StudyPath" }, { property: "og:description", content: "StudyPath settings page." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Settings,
});

function Settings() {
  const { data, updateSettings, clearSample, loadSample, resetAll, importData } = useStore();
  const [name, setName] = useState(data.settings.displayName);
  const [hours, setHours] = useState(String(data.settings.weeklyGoalHours));
  const [weekStart, setWeekStart] = useState<0 | 1>(data.settings.weekStartsOn);
  const [error, setError] = useState("");
  const [pending, setPending] = useState<AppData | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const sync = (d: AppData) => { setName(d.settings.displayName); setHours(String(d.settings.weeklyGoalHours)); setWeekStart(d.settings.weekStartsOn); };
  const exportData = () => { const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })); const a = document.createElement("a"); a.href = url; a.download = `studypath-${ymd(new Date())}.json`; a.click(); URL.revokeObjectURL(url); };
  return <div><PageHeader title="Settings" /><div className="max-w-3xl space-y-8">
    <section className="border-b border-border pb-8"><h2 className="mb-5 text-lg font-semibold">Profile & study preferences</h2><form className="space-y-5" onSubmit={(e) => { e.preventDefault(); const num = Number(hours); if (!name.trim() || !Number.isFinite(num) || num < 1 || num > 80) { setError("Enter your name and a weekly goal between 1 and 80 hours."); return; } updateSettings({ displayName: name.trim(), weeklyGoalHours: num, weekStartsOn: weekStart }); setError(""); toast.success("Preferences saved"); }}>
      <div className="grid gap-5 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="settings-name">Display name</Label><Input id="settings-name" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></div><div className="space-y-2"><Label htmlFor="settings-hours">Weekly study goal (hours)</Label><Input id="settings-hours" type="number" min={1} max={80} step="any" value={hours} onChange={(e) => setHours(e.target.value)} /></div><div className="space-y-2"><Label htmlFor="settings-week">Week starts on</Label><select id="settings-week" className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={weekStart} onChange={(e) => setWeekStart(e.target.value === "0" ? 0 : 1)}><option value="1">Monday</option><option value="0">Sunday</option></select></div></div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button type="submit" variant="hero"><Save />Save preferences</Button>
    </form></section>
    <section className="border-b border-border pb-8"><h2 className="mb-2 text-lg font-semibold">Your data</h2><p className="mb-5 text-sm text-muted-foreground">Saved on this browser only. Export a backup before clearing browser data or moving devices.</p><div className="flex flex-wrap gap-3"><Button variant="secondary" onClick={exportData}><Download />Export backup</Button><Button variant="outline" onClick={() => fileInput.current?.click()}><Upload />Import backup</Button></div>
      <input ref={fileInput} className="hidden" type="file" accept="application/json,.json" aria-label="Import StudyPath backup" onChange={async (e) => { const file = e.target.files?.[0]; e.target.value = ""; if (!file) return; try { if (file.size > 5_000_000) throw new Error("Too large"); const raw = await file.text(); const json = JSON.parse(raw); if (json?.version !== 1 || !Array.isArray(json.subjects) || !Array.isArray(json.items) || !Array.isArray(json.goals)) throw new Error("Not a backup"); const parsed = parseData(raw); if (!parsed || parsed.subjects.length !== json.subjects.length || parsed.items.length !== json.items.length || parsed.goals.length !== json.goals.length) throw new Error("Invalid records"); setPending(parsed); } catch { toast.error("Choose a valid StudyPath backup under 5 MB."); } }} />
      {pending && <div className="mt-4 rounded-lg border border-gold/40 p-4"><p className="mb-3 text-sm">Replace all current data with {pending.subjects.length} subjects, {pending.items.length} items and {pending.goals.length} goals?</p><div className="flex gap-2"><Button variant="destructive" onClick={() => { importData(pending); sync(pending); setPending(null); toast.success("Backup restored"); }}>Replace data</Button><Button variant="ghost" onClick={() => setPending(null)}>Cancel</Button></div></div>}
    </section>
    <section className="border-b border-border pb-8"><h2 className="mb-4 text-lg font-semibold">Sample data</h2><div className="flex flex-wrap gap-3"><Button variant="secondary" disabled={hasSample(data)} onClick={() => { loadSample(); toast.success("Sample data added"); }}><Database />Load sample data</Button><Confirm title="Remove sample data?" description="Only sample subjects, items and goals will be removed. Your own entries will remain." confirmLabel="Remove samples" onConfirm={clearSample} trigger={<Button variant="outline" disabled={!hasSample(data)}>Clear sample data</Button>} /></div></section>
    <section><h2 className="mb-4 text-lg font-semibold text-destructive">Reset all data</h2><Confirm title="Reset StudyPath?" description="All subjects, topics, sessions, tasks, goals and preferences on this browser will be permanently removed. Export a backup first." confirmLabel="Reset everything" onConfirm={() => { resetAll(); setName("Student"); setHours("10"); setWeekStart(1); toast.success("StudyPath reset"); }} trigger={<Button variant="destructive"><Trash2 />Reset everything</Button>} /></section>
  </div></div>;
}
