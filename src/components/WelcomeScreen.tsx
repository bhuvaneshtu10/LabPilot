import { useEffect, useState } from "react";
import { ArchiveRestore, BookOpen, ClipboardList, FileText, QrCode } from "lucide-react";

const COUNTDOWN_MS = 6_000;

const features = [
  { icon: ClipboardList, title: "Records at a glance", detail: "Search, duplicate, and track experiment completion and marks." },
  { icon: BookOpen, title: "Experiment workspace", detail: "Manage course details, experiment dates, page numbers, and links." },
  { icon: QrCode, title: "SEC-format preview", detail: "Preview your record live with linked QR codes and flexible columns." },
  { icon: FileText, title: "PDF and Word exports", detail: "Download a finished record as a PDF or editable Word file." },
  { icon: ArchiveRestore, title: "JSON backup and restore", detail: "Save a backup file and merge it back into your records later." },
];

export function WelcomeScreen({ onEnter }: { onEnter: () => void }) {
  const [remainingMs, setRemainingMs] = useState(COUNTDOWN_MS);

  useEffect(() => {
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, COUNTDOWN_MS - (Date.now() - startedAt));
      setRemainingMs(remaining);
      if (remaining === 0) {
        window.clearInterval(timer);
        onEnter();
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [onEnter]);

  const seconds = Math.ceil(remainingMs / 1_000);
  const progress = (remainingMs / COUNTDOWN_MS) * 100;

  return (
    <main className="min-h-screen bg-background px-5 py-7 text-foreground sm:px-8 sm:py-10">
      <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-6xl flex-col sm:min-h-[calc(100vh-5rem)]">
        <header className="flex items-center justify-between gap-4 border-b border-border pb-5">
          <div className="font-display text-xl font-bold">Lab<span className="text-primary">Pilot</span></div>
          <span className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground">No login required</span>
        </header>
        <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-16">
          <section className="max-w-xl">
            <p className="mb-4 text-sm font-semibold text-primary">SAVEETHA ENGINEERING COLLEGE</p>
            <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">Your lab record workspace.</h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-muted-foreground">
              Organize experiments, preview the SEC format, and prepare records to download—all in one place.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button className="btn-primary min-h-11 px-5" onClick={onEnter}>Enter LabPilot</button>
              <span className="text-sm text-muted-foreground">Your records stay in this browser.</span>
            </div>
          </section>
          <section aria-label="LabPilot features" className="divide-y divide-border border-y border-border">
            {features.map(({ icon: Icon, title, detail }) => (
              <div key={title} className="flex gap-4 py-4 sm:py-5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-accent text-primary">
                  <Icon aria-hidden="true" className="size-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display font-semibold">{title}</h2>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{detail}</p>
                </div>
              </div>
            ))}
          </section>
        </div>
        <footer className="border-t border-border pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <p aria-live="polite">Opening your dashboard in {seconds} {seconds === 1 ? "second" : "seconds"}</p>
            <span>Enter now to skip the countdown</span>
          </div>
          <div aria-label="Time remaining before LabPilot opens" aria-valuemax={100} aria-valuemin={0} aria-valuenow={Math.round(progress)} className="mt-3 h-2 overflow-hidden rounded-full bg-muted" role="progressbar">
            <div className="h-full rounded-full bg-success transition-[width] duration-100 ease-linear motion-reduce:transition-none" style={{ width: `${progress}%` }} />
          </div>
        </footer>
      </div>
    </main>
  );
}
