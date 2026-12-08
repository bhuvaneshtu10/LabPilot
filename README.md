# LabPilot

Lab record generator for Saveetha Engineering College (React + TypeScript + Vite + Tailwind v4).
Dashboard, live A4 preview with QR codes, PDF + Word export, JSON backup/restore. Records are stored in the browser (localStorage).

## Run
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/ (static, host anywhere)
```

## Structure
- `src/lib/records.ts` – localStorage store (useSyncExternalStore), CRUD, backup merge
- `src/lib/lab.ts` – column weights (7, 11, 42, 14, 9, 13), link checks, completion
- `src/lib/export-pdf.ts`, `export-docx.ts` – PDF / Word generation
- `src/components/` – Sidebar, RecordPage (794px A4 paper), ExperimentCard, WelcomeScreen, ...
- `src/pages/` – Dashboard, Editor
- `public/images/college-logo.png` – replace with the original logo (same filename)
- `supabase/schema.sql` – optional: tables + row-level security for per-user cloud storage (Google sign-in not wired in yet)

Routing uses a hash router (`/#/record/<id>`), so it works on any static host without rewrite rules.
