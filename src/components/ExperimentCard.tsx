import { ArrowUp, ArrowDown, Copy, Trash2 } from "lucide-react";
import type { Experiment } from "@/lib/records";
import { isValidLink, serial } from "@/lib/lab";
import { cn } from "@/lib/utils";

type Props = {
  exp: Experiment; index: number; count: number;
  onChange: (patch: Partial<Experiment>) => void;
  onMove: (dir: -1 | 1) => void; onDuplicate: () => void; onRemove: () => void;
};

export function ExperimentCard({ exp, index, count, onChange, onMove, onDuplicate, onRemove }: Props) {
  const valid = isValidLink(exp.link);
  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="font-display font-semibold">Exp {serial(index)}</span>
        <span title={valid ? "Valid link" : "Invalid link"} className={cn("size-2 rounded-full", valid ? "bg-success" : "bg-destructive")} />
        <div className="ml-auto flex gap-1">
          <button className="icon-btn" aria-label="Move up" disabled={index === 0} onClick={() => onMove(-1)}><ArrowUp className="size-4" /></button>
          <button className="icon-btn" aria-label="Move down" disabled={index === count - 1} onClick={() => onMove(1)}><ArrowDown className="size-4" /></button>
          <button className="icon-btn" aria-label="Duplicate" onClick={onDuplicate}><Copy className="size-4" /></button>
          <button className="icon-btn hover:text-destructive" aria-label="Remove" onClick={onRemove}><Trash2 className="size-4" /></button>
        </div>
      </div>
      <div className="grid gap-3">
        <Field label="Name of the experiment"><input className="input" value={exp.name} onChange={(e) => onChange({ name: e.target.value })} /></Field>
        <Field label="GitHub/link"><input className="input" placeholder="github.com/you/repo" value={exp.link} onChange={(e) => onChange({ link: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date"><input type="date" className="input" value={exp.date} onChange={(e) => onChange({ date: e.target.value })} /></Field>
          <Field label="Mark"><input className="input" value={exp.mark} onChange={(e) => onChange({ mark: e.target.value })} /></Field>
        </div>
      </div>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1 text-xs font-medium text-muted-foreground">
      {label}
      {children}
    </label>
  );
}
