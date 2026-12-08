import { cn } from "@/lib/utils";
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-1.5 text-sm">
      <span className="min-w-0">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors", checked ? "bg-primary" : "bg-border")}
      >
        <span className={cn("absolute top-0.5 left-0.5 size-4 rounded-full bg-primary-foreground transition-transform", checked && "translate-x-4")} />
      </button>
    </label>
  );
}
