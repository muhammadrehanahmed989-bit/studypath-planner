import { Atom, BookOpen, Calculator, Code2, FlaskConical, Globe2, Landmark, Languages, Music, Palette, type LucideIcon } from "lucide-react";
import type { SubjectColor, SubjectIcon } from "@/lib/types";
import { cn } from "@/lib/utils";

export const SUBJECT_ICONS: Record<SubjectIcon, LucideIcon> = {
  book: BookOpen, flask: FlaskConical, calculator: Calculator, globe: Globe2, code: Code2,
  palette: Palette, music: Music, languages: Languages, atom: Atom, landmark: Landmark,
};
export const SUBJECT_COLORS: SubjectColor[] = ["blue", "gold", "teal", "rose", "violet", "lime", "orange", "sky"];
export const colorVar = (c: SubjectColor | string) => `var(--subject-${c})`;

export function SubjectBadge({ color, icon, className }: { color: SubjectColor; icon: SubjectIcon; className?: string }) {
  const Icon = SUBJECT_ICONS[icon] ?? BookOpen;
  return (
    <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", className)}
      style={{ color: colorVar(color), background: `color-mix(in oklab, ${colorVar(color)} 16%, transparent)` }}>
      <Icon className="size-5" aria-hidden />
    </span>
  );
}
export function ColorDot({ color }: { color: SubjectColor | string }) {
  return <span className="inline-block size-2.5 shrink-0 rounded-full" style={{ background: colorVar(color) }} aria-hidden />;
}
