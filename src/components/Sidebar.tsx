import { NavLink, useNavigate } from "react-router-dom";
import { useRef } from "react";
import { toast } from "sonner";
import { LayoutGrid, FileEdit, Download, Upload } from "lucide-react";
import { Switch } from "./Switch";
import { useTheme } from "@/lib/theme";
import { getLastOpened, recordActions } from "@/lib/records";

export function Sidebar() {
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const openEditor = () => {
    const all = recordActions.all();
    const last = getLastOpened();
    const id = all.find((r) => r.id === last)?.id ?? all[0]?.id;
    if (id) navigate(`/record/${id}`);
  };

  const backup = () => {
    const blob = new Blob([JSON.stringify(recordActions.all(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `labpilot-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    toast.success("Backup downloaded");
  };

  const restore = async (f: File | undefined) => {
    if (!f) return;
    try {
      const n = recordActions.merge(JSON.parse(await f.text()));
      toast.success(`Restored ${n} record(s)`);
    } catch {
      toast.error("That file is not a valid LabPilot backup");
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <aside className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-2 gap-y-2 border-b border-border bg-card p-3 md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:flex-nowrap md:items-stretch md:gap-1 md:border-r md:border-b-0 md:p-5">
      <NavLink to="/" className="col-start-1 row-start-1 min-w-0 font-display text-xl font-bold tracking-tight md:mr-0 md:mb-6">
        Lab<span className="text-primary">Pilot</span>
      </NavLink>
      <NavLink to="/" end className={({ isActive }) => `nav-btn col-start-1 row-start-2 w-full justify-start md:w-auto ${isActive ? "nav-active" : ""}`}>
        <LayoutGrid className="size-4" /> Dashboard
      </NavLink>
      <button onClick={openEditor} className="nav-btn col-start-2 row-start-2 w-full justify-start md:w-auto">
        <FileEdit className="size-4" /> Record editor
      </button>
      <div className="hidden md:mt-auto md:block md:w-auto" />
      <div className="col-start-2 row-start-1 justify-self-end px-2 md:mb-2 md:justify-self-auto">
        <Switch label="Dark mode" checked={dark} onChange={toggle} />
      </div>
      <button onClick={backup} className="nav-btn col-start-1 row-start-3 w-full justify-start md:w-auto"><Download className="size-4" /> Backup (JSON)</button>
      <button onClick={() => fileRef.current?.click()} className="nav-btn col-start-2 row-start-3 w-full justify-start md:w-auto"><Upload className="size-4" /> Restore backup</button>
      <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => restore(e.target.files?.[0])} />
    </aside>
  );
}
