import type { Experiment, LabRecord, LayoutOptions } from "./records";

export function normalizeLink(link: string): string {
  const t = link.trim();
  if (!t) return "";
  return /^https?:\/\//i.test(t) ? t : `https://${t}`;
}

export function isValidLink(link: string): boolean {
  const n = normalizeLink(link);
  if (!n) return false;
  try {
    const u = new URL(n);
    return u.hostname.includes(".") && !/\s/.test(link.trim());
  } catch {
    return false;
  }
}

export function formatDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : "";
}

export const isComplete = (e: Experiment) => e.name.trim() !== "" && isValidLink(e.link) && e.date !== "";

export function completion(r: LabRecord): number {
  if (!r.experiments.length) return 0;
  return Math.round((r.experiments.filter(isComplete).length / r.experiments.length) * 100);
}

export type ColumnKey = "exp" | "date" | "name" | "qr" | "mark" | "signature";
export type Column = { key: ColumnKey; label: string; weight: number };

const ALL: Column[] = [
  { key: "exp", label: "Exp", weight: 7 },
  { key: "date", label: "Date", weight: 11 },
  { key: "name", label: "Name of The Experiment", weight: 42 },
  { key: "qr", label: "QR Code", weight: 14 },
  { key: "mark", label: "Mark", weight: 9 },
  { key: "signature", label: "Signature", weight: 13 },
];

export function visibleColumns(o: LayoutOptions): Column[] {
  return ALL.filter((c) => {
    if (c.key === "date") return o.date;
    if (c.key === "qr") return o.qr;
    if (c.key === "mark") return o.mark;
    if (c.key === "signature") return o.signature;
    return true;
  });
}

export const serial = (i: number) => String(i + 1).padStart(2, "0");
export const DECLARATION = "I confirm that the experiments and GitHub links provided are entirely my own work.";
export const LOGO_URL = "/images/college-logo.png";
