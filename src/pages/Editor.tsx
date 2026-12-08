import { Link, useParams } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { FileText, Plus, Loader2 } from "lucide-react";
import { blankExperiment, newId, recordActions, setLastOpened, useRecords, type Experiment, type LabRecord, type LayoutOptions } from "@/lib/records";
import { ExperimentCard, Field } from "@/components/ExperimentCard";
import { Switch } from "@/components/Switch";
import { RecordPage } from "@/components/RecordPage";

const OPTION_LABELS: [keyof LayoutOptions, string][] = [
  ["qr", "Show QR code column"], ["date", "Show date column"], ["mark", "Show mark column"],
  ["signature", "Show signature column"], ["autoDate", "Auto-fill today's date on new experiments"],
];

export default function Editor() {
  const { id = "" } = useParams();
  const { records, hydrated } = useRecords();
  const record = records.find((r) => r.id === id);
  useEffect(() => { if (record) setLastOpened(record.id); }, [record]);

  if (!hydrated) return <div className="p-8 text-muted-foreground">Loading…</div>;
  if (!record) return (
    <div className="p-8"><p className="text-muted-foreground">This record doesn't exist.</p><Link to="/" className="btn-primary mt-4 inline-flex">Back to dashboard</Link></div>
  );
  return <EditorBody record={record} />;
}

function EditorBody({ record }: { record: LabRecord }) {
  const pageRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState<"" | "pdf" | "docx">("");
  const set = (fn: (r: LabRecord) => LabRecord) => recordActions.update(record.id, fn);
  const setField = (patch: Partial<LabRecord>) => set((r) => ({ ...r, ...patch }));
  const setExps = (fn: (e: Experiment[]) => Experiment[]) => set((r) => ({ ...r, experiments: fn(r.experiments) }));

  const download = async (kind: "pdf" | "docx") => {
    setBusy(kind);
    const t = toast.loading(kind === "pdf" ? "Building PDF…" : "Building Word file…");
    try {
      if (kind === "pdf") {
        if (!pageRef.current) throw new Error("no page");
        const { exportPdf } = await import("@/lib/export-pdf");
        await exportPdf(pageRef.current, record.regNo);
      } else {
        const { exportDocx } = await import("@/lib/export-docx");
        await exportDocx(record);
      }
      toast.success(kind === "pdf" ? "PDF downloaded" : "Word file downloaded", { id: t });
    } catch (e) {
      console.error(e);
      toast.error("Couldn't build the file. Please try again.", { id: t });
    } finally { setBusy(""); }
  };

  return (
    <div className="grid gap-6 p-4 md:p-8 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
      <div className="card h-fit space-y-6">
        <div className="grid gap-3">
          <Field label="Course code & title"><input className="input" value={record.course} onChange={(e) => setField({ course: e.target.value })} /></Field>
          <Field label="Name"><input className="input" value={record.name} onChange={(e) => setField({ name: e.target.value })} /></Field>
          <Field label="Register number"><input className="input" value={record.regNo} onChange={(e) => setField({ regNo: e.target.value })} /></Field>
          <Field label="Declaration date"><input type="date" className="input" value={record.declDate} onChange={(e) => setField({ declDate: e.target.value })} /></Field>
        </div>
        <div>
          <h3 className="font-display mb-2 font-semibold">Layout options</h3>
          {OPTION_LABELS.map(([k, label]) => (
            <Switch key={k} label={label} checked={record.options[k]} onChange={(v) => set((r) => ({ ...r, options: { ...r.options, [k]: v } }))} />
          ))}
        </div>
        <div>
          <h3 className="font-display mb-3 font-semibold">Experiments</h3>
          <div className="space-y-3">
            {record.experiments.map((exp, i) => (
              <ExperimentCard
                key={exp.id} exp={exp} index={i} count={record.experiments.length}
                onChange={(patch) => setExps((l) => l.map((e) => (e.id === exp.id ? { ...e, ...patch } : e)))}
                onMove={(dir) => setExps((l) => {
                  const n = [...l]; const j = i + dir; const a = n[i]; const b = n[j];
                  if (!a || !b) return l; n[i] = b; n[j] = a; return n;
                })}
                onDuplicate={() => setExps((l) => { const n = [...l]; n.splice(i + 1, 0, { ...exp, id: newId() }); return n; })}
                onRemove={() => setExps((l) => l.filter((e) => e.id !== exp.id))}
              />
            ))}
          </div>
          <button className="btn-ghost mt-3 w-full justify-center" onClick={() => setExps((l) => [...l, blankExperiment(record.options.autoDate)])}>
            <Plus className="size-4" /> Add experiment
          </button>
        </div>
      </div>

      <div className="min-w-0 overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex flex-wrap items-center gap-3 border-b border-border bg-panel p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary"><FileText className="size-5" /></div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display font-semibold text-panel-foreground">Document Preview</h2>
              <span className="rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-medium text-success">✓ SEC Format Verified</span>
            </div>
            <p className="text-xs text-muted-foreground">{record.experiments.length} experiment(s) · Live QR code verification</p>
          </div>
          <div className="flex gap-2">
            <button className="btn-primary" disabled={!!busy} onClick={() => download("pdf")}>{busy === "pdf" && <Loader2 className="size-4 animate-spin" />}Download PDF</button>
            <button className="btn-ghost" disabled={!!busy} onClick={() => download("docx")}>{busy === "docx" && <Loader2 className="size-4 animate-spin" />}Download Word</button>
          </div>
        </div>
        <div className="max-h-[calc(100vh-10rem)] overflow-auto bg-stage p-6">
          <RecordPage ref={pageRef} record={record} />
        </div>
      </div>
    </div>
  );
}
