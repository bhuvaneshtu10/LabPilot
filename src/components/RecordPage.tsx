import { forwardRef, useState } from "react";
import type { LabRecord } from "@/lib/records";
import { DECLARATION, LOGO_URL, formatDate, isValidLink, normalizeLink, serial, visibleColumns } from "@/lib/lab";
import { QrImage } from "./QrImage";

export const RecordPage = forwardRef<HTMLDivElement, { record: LabRecord }>(function RecordPage({ record: r }, ref) {
  const cols = visibleColumns(r.options);
  const total = cols.reduce((s, c) => s + c.weight, 0);
  const [logoOk, setLogoOk] = useState(true);
  const td = "border border-paper-ink p-1.5 text-center align-middle break-words";
  return (
    <div ref={ref} id="record-page" className="paper mx-auto w-[794px] min-h-[1123px] px-[56px] py-[48px]">
      {logoOk ? (
        <img src={LOGO_URL} alt="Saveetha Engineering College" className="mx-auto block w-[560px]" onError={() => setLogoOk(false)} />
      ) : (
        <div className="mx-auto flex h-[137px] w-[560px] items-center justify-center border border-dashed border-paper-ink text-sm">College logo</div>
      )}
      <h1 className="font-display mt-6 text-center text-[27px] font-bold leading-tight">{r.course}</h1>
      <h2 className="mt-3 mb-5 text-center text-[20px] font-bold">Table of content</h2>
      <table className="w-full table-fixed border-collapse text-[14px]">
        <colgroup>{cols.map((c) => <col key={c.key} style={{ width: `${(c.weight / total) * 100}%` }} />)}</colgroup>
        <thead><tr>{cols.map((c) => <th key={c.key} className={`${td} font-bold`}>{c.label}</th>)}</tr></thead>
        <tbody>
          {r.experiments.map((e, i) => {
            const valid = isValidLink(e.link);
            const url = normalizeLink(e.link);
            return (
              <tr key={e.id}>
                {cols.map((c) => {
                  switch (c.key) {
                    case "exp": return <td key={c.key} className={td}>{serial(i)}</td>;
                    case "date": return <td key={c.key} className={td}>{formatDate(e.date)}</td>;
                    case "name": return (
                      <td key={c.key} className={td}>
                        <div className="font-bold">{e.name}</div>
                        {url && <a href={url} target="_blank" rel="noreferrer" className="mt-1 block text-[12px] break-all text-paper-link underline">{url}</a>}
                      </td>
                    );
                    case "qr": return <td key={c.key} className={`${td} py-2`}>{valid && <QrImage url={url} />}</td>;
                    case "mark": return <td key={c.key} className={td}>{e.mark.trim()}</td>;
                    case "signature": return <td key={c.key} className={td} />;
                  }
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-10 font-bold">{DECLARATION}</p>
      <div className="mt-5 flex justify-between pr-8 font-bold"><span>Name : {r.name}</span><span>Register Number : {r.regNo}</span></div>
      <div className="mt-4 flex justify-between pr-8 font-bold"><span>Date : {formatDate(r.declDate)}</span><span>Learner's Signature</span></div>
    </div>
  );
});
