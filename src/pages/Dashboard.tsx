import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { recordActions, useRecords, type LabRecord } from "@/lib/records";
import { completion, isComplete, isValidLink } from "@/lib/lab";
import { ConfirmModal } from "@/components/ConfirmModal";

export default function Dashboard() {
  const { records, hydrated } = useRecords();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [pending, setPending] = useState<LabRecord | null>(null);

  const exps = records.flatMap((r) => r.experiments);
  const stats = [
    ["Records", records.length],
    ["Experiments", exps.length],
    ["QR codes", exps.filter((e) => isValidLink(e.link)).length],
    ["Completion", `${exps.length ? Math.round((exps.filter(isComplete).length / exps.length) * 100) : 0}%`],
    ["Marks entered", exps.filter((e) => e.mark.trim()).length],
  ] as const;
  const term = q.trim().toLowerCase();
  const list = records.filter((r) => !term || [r.course, r.name, r.regNo].some((s) => s.toLowerCase().includes(term)));

  const create = () => { const r = recordActions.create(); navigate(`/record/${r.id}`); };

  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold md:text-3xl">Dashboard</h1>
        <button className="btn-primary" onClick={create}><Plus className="size-4" /> New record</button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map(([label, v]) => (
          <div key={label} className="card !p-4">
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className="font-display mt-1 text-2xl font-bold">{hydrated ? v : "–"}</div>
          </div>
        ))}
      </div>
      <div className="relative max-w-md">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <input className="input pl-9" placeholder="Search records" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search by course, name or register number" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((r) => {
          const pct = completion(r);
          return (
            <div key={r.id} className="card flex min-w-0 flex-col gap-3">
              <div className="min-w-0">
                <h3 className="font-display truncate font-semibold">{r.course || "Untitled course"}</h3>
                <p className="truncate text-sm text-muted-foreground">{r.name || "No name"} · {r.regNo || "No register number"}</p>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-border"><div className="h-full bg-success transition-all" style={{ width: `${pct}%` }} /></div>
              <p className="text-xs text-muted-foreground">{r.experiments.length} experiments · {pct}% complete · edited {new Date(r.updatedAt).toLocaleDateString()}</p>
              <div className="mt-auto flex gap-2">
                <Link to={`/record/${r.id}`} className="btn-primary">Open</Link>
                <button className="btn-ghost" onClick={() => { recordActions.duplicate(r.id); toast.success("Record duplicated"); }}>Duplicate</button>
                <button className="btn-ghost ml-auto hover:text-destructive" onClick={() => setPending(r)}>Delete</button>
              </div>
            </div>
          );
        })}
        {hydrated && list.length === 0 && <p className="text-sm text-muted-foreground">No records match your search.</p>}
      </div>
      <ConfirmModal
        open={!!pending}
        title="Delete this record?"
        body={`"${pending?.course ?? ""}" will be permanently removed.`}
        onCancel={() => setPending(null)}
        onConfirm={() => { if (pending) recordActions.remove(pending.id); setPending(null); toast.success("Record deleted"); }}
      />
    </div>
  );
}
