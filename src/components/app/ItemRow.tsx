import { Clock, Pencil, Trash2 } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Checkbox } from "@/components/ui/checkbox";
import { useStore } from "@/lib/store";
import type { PlanItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ColorDot } from "./subject-visuals";
import { Confirm } from "./Confirm";
import { SampleTag } from "./ui-bits";

const PRI = { high: "text-destructive bg-destructive/10", medium: "text-gold bg-gold/10", low: "text-muted-foreground bg-muted" };

export function ItemRow({ item, onEdit, showDate }: { item: PlanItem; onEdit?: (i: PlanItem) => void; showDate?: boolean }) {
  const { data, toggleItem, deleteItem } = useStore();
  const sub = data.subjects.find((s) => s.id === item.subjectId);
  return (
    <li className="group flex items-start gap-3 rounded-lg border border-border bg-background/40 p-3 transition hover:border-primary/30">
      <Checkbox className="mt-0.5" checked={item.done} onCheckedChange={() => toggleItem(item.id)} aria-label={`Mark "${item.title}" ${item.done ? "incomplete" : "complete"}`} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn("text-sm font-medium", item.done && "text-muted-foreground line-through")}>{item.title}</span>
          <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase", PRI[item.priority])}>{item.priority}</span>
          {item.sample && <SampleTag />}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="capitalize">{item.kind}</span>
          {sub && <span className="flex items-center gap-1.5"><ColorDot color={sub.color} />{sub.name}</span>}
          {item.kind === "session" && item.start && <span className="flex items-center gap-1"><Clock className="size-3" />{item.start}–{item.end}</span>}
          {showDate && <span>{format(parseISO(item.date), "EEE, MMM d")}</span>}
          {item.kind === "task" && item.dueDate && <span>Due {format(parseISO(item.dueDate), "MMM d")}</span>}
        </div>
        {item.notes && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground/80">{item.notes}</p>}
      </div>
      {onEdit && (
        <div className="flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          <button onClick={() => onEdit(item)} aria-label={`Edit ${item.title}`} className="grid size-8 place-items-center rounded-md hover:bg-accent"><Pencil className="size-3.5" /></button>
          <Confirm title="Delete this item?" description={`"${item.title}" will be permanently removed.`} onConfirm={() => deleteItem(item.id)}
            trigger={<button aria-label={`Delete ${item.title}`} className="grid size-8 place-items-center rounded-md text-destructive hover:bg-destructive/10"><Trash2 className="size-3.5" /></button>} />
        </div>
      )}
    </li>
  );
}
