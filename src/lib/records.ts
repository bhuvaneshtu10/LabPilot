import { useSyncExternalStore } from "react";

export type Experiment = { id: string; name: string; link: string; date: string; mark: string };
export type LayoutOptions = { qr: boolean; date: boolean; mark: boolean; signature: boolean; autoDate: boolean };
export type LabRecord = {
  id: string;
  course: string;
  name: string;
  regNo: string;
  declDate: string;
  options: LayoutOptions;
  experiments: Experiment[];
  updatedAt: number;
};

const KEY = "labpilot.records.v1";
const LAST = "labpilot.last";
export const DEFAULT_COURSE = "19AI405 - Fundamentals of Artificial Intelligence";

export const newId = () => crypto.randomUUID();
export function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function blankExperiment(autoDate: boolean): Experiment {
  return { id: newId(), name: "", link: "", date: autoDate ? todayIso() : "", mark: "" };
}

export function blankRecord(seed: Partial<LabRecord> = {}): LabRecord {
  const options: LayoutOptions = { qr: true, date: true, mark: true, signature: true, autoDate: true };
  return {
    id: newId(),
    course: DEFAULT_COURSE,
    name: "",
    regNo: "",
    declDate: todayIso(),
    options,
    experiments: [blankExperiment(true)],
    updatedAt: Date.now(),
    ...seed,
  };
}

type Snap = { records: LabRecord[]; hydrated: boolean };
const SERVER: Snap = { records: [], hydrated: false };
let snap: Snap = SERVER;
const listeners = new Set<() => void>();

function commit(records: LabRecord[]) {
  snap = { records, hydrated: true };
  try {
    localStorage.setItem(KEY, JSON.stringify(records));
  } catch {
    /* storage full or blocked */
  }
  listeners.forEach((l) => l());
}

export function hydrateRecords() {
  if (snap.hydrated) return;
  let list: LabRecord[] = [];
  let hasSavedEmptyList = false;
  try {
    const stored = localStorage.getItem(KEY);
    if (stored !== null) {
      const raw = JSON.parse(stored);
      if (Array.isArray(raw)) {
        list = raw.map(normalize).filter((r): r is LabRecord => r !== null);
        hasSavedEmptyList = raw.length === 0;
      }
    }
  } catch {
    list = [];
  }
  if (list.length === 0 && !hasSavedEmptyList) {
    list = [blankRecord({ name: "BHUVANESHWARAN TU", regNo: "212224040049" })];
  }
  commit(list);
}

function normalize(x: unknown): LabRecord | null {
  if (!x || typeof x !== "object") return null;
  const r = x as Partial<LabRecord>;
  if (typeof r.id !== "string") return null;
  const base = blankRecord();
  return {
    ...base,
    ...r,
    id: r.id,
    options: { ...base.options, ...(r.options ?? {}) },
    experiments: Array.isArray(r.experiments)
      ? r.experiments.map((e) => ({ ...blankExperiment(false), ...e }))
      : [],
  } as LabRecord;
}

export function useRecords(): Snap {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => snap,
    () => SERVER,
  );
}

export function getLastOpened() {
  return localStorage.getItem(LAST);
}
export function setLastOpened(id: string) {
  localStorage.setItem(LAST, id);
}

export const recordActions = {
  create(): LabRecord {
    const r = blankRecord();
    commit([r, ...snap.records]);
    return r;
  },
  update(id: string, fn: (r: LabRecord) => LabRecord) {
    commit(snap.records.map((r) => (r.id === id ? { ...fn(r), updatedAt: Date.now() } : r)));
  },
  remove(id: string) {
    const next = snap.records.filter((r) => r.id !== id);
    commit(next);
  },
  duplicate(id: string): LabRecord | null {
    const src = snap.records.find((r) => r.id === id);
    if (!src) return null;
    const copy: LabRecord = {
      ...src,
      id: newId(),
      course: `${src.course} (copy)`,
      experiments: src.experiments.map((e) => ({ ...e, id: newId() })),
      updatedAt: Date.now(),
    };
    const i = snap.records.findIndex((r) => r.id === id);
    const next = [...snap.records];
    next.splice(i + 1, 0, copy);
    commit(next);
    return copy;
  },
  /** Merge by id: incoming records replace same-id records, new ones are added. */
  merge(incoming: unknown): number {
    const list = (Array.isArray(incoming) ? incoming : [])
      .map(normalize)
      .filter((r): r is LabRecord => r !== null);
    const map = new Map(snap.records.map((r) => [r.id, r]));
    list.forEach((r) => map.set(r.id, r));
    commit([...map.values()]);
    return list.length;
  },
  all: () => snap.records,
};
