import { NavLink, useNavigate } from "react-router-dom";
import { LayoutGrid, FileEdit } from "lucide-react";
import { Switch } from "./Switch";
import { useTheme } from "@/lib/theme";
import { getLastOpened, recordActions } from "@/lib/records";

export function Sidebar() {
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  const openEditor = () => {
    const all = recordActions.all();
    const last = getLastOpened();
    const id = all.find((r) => r.id === last)?.id ?? all[0]?.id;
    if (id) navigate(`/record/${id}`);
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
    </aside>
  );
}
