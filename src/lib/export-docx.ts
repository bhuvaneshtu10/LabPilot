import type { LabRecord } from "./records";
import { DECLARATION, LOGO_URL, formatDate, isValidLink, normalizeLink, serial, visibleColumns } from "./lab";

function dataUrlToBytes(url: string): Uint8Array {
  const bin = atob(url.split(",")[1] ?? "");
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Natural size of the logo so it is never stretched in the Word file. */
function imageSize(buf: ArrayBuffer): Promise<{ w: number; h: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(new Blob([buf], { type: "image/png" }));
    const img = new Image();
    img.onload = () => { resolve({ w: img.naturalWidth, h: img.naturalHeight }); URL.revokeObjectURL(url); };
    img.onerror = () => { resolve({ w: 815, h: 165 }); URL.revokeObjectURL(url); };
    img.src = url;
  });
}

export async function exportDocx(r: LabRecord) {
  const d = await import("docx");
  const fs = await import("file-saver");
  const saveAs = (fs.saveAs ?? (fs as unknown as { default: typeof fs.saveAs }).default) as typeof fs.saveAs;
  const QRCode = (await import("qrcode")).default;
  const {
    Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType,
    AlignmentType, ExternalHyperlink, BorderStyle, TabStopType, Tab, VerticalAlign, TableLayoutType,
  } = d;

  const logo = await fetch(LOGO_URL).then((res) => (res.ok ? res.arrayBuffer() : null)).catch(() => null);
  const logoSize = logo ? await imageSize(logo) : { w: 815, h: 165 };
  const logoW = 520;
  const logoH = Math.round((logoW * logoSize.h) / logoSize.w);
  const cols = visibleColumns(r.options);
  const CONTENT = 11906 - 2 * 1000;
  const totalW = cols.reduce((s, c) => s + c.weight, 0);
  const widths = cols.map((c) => Math.round((c.weight / totalW) * CONTENT));
  const border = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
  const borders = { top: border, bottom: border, left: border, right: border };
  const center = AlignmentType.CENTER;

  const cell = (children: InstanceType<typeof Paragraph>[], i: number) =>
    new TableCell({
      children,
      borders,
      verticalAlign: VerticalAlign.CENTER,
      width: { size: widths[i] ?? 1000, type: WidthType.DXA },
      margins: { top: 80, bottom: 80, left: 80, right: 80 },
    });
  const p = (text: string, bold = false) =>
    new Paragraph({ alignment: center, children: [new TextRun({ text, bold })] });

  const header = new TableRow({ tableHeader: true, children: cols.map((c, i) => cell([p(c.label, true)], i)) });

  const rows = await Promise.all(
    r.experiments.map(async (e, idx) => {
      const valid = isValidLink(e.link);
      const url = normalizeLink(e.link);
      const qr = valid && r.options.qr ? dataUrlToBytes(await QRCode.toDataURL(url, { margin: 1, width: 240 })) : null;
      return new TableRow({
        cantSplit: true,
        children: cols.map((c, i) => {
          switch (c.key) {
            case "exp": return cell([p(serial(idx))], i);
            case "date": return cell([p(formatDate(e.date))], i);
            case "name": {
              const kids = [p(e.name, true)];
              if (url)
                kids.push(new Paragraph({
                  alignment: center,
                  children: [new ExternalHyperlink({ link: url, children: [new TextRun({ text: url, style: "Hyperlink", size: 18 })] })],
                }));
              return cell(kids, i);
            }
            case "qr":
              return cell([qr
                ? new Paragraph({ alignment: center, children: [new ImageRun({ type: "png", data: qr, transformation: { width: 80, height: 80 } })] })
                : p("")], i);
            case "mark": return cell([p(e.mark.trim())], i);
            case "signature": return cell([p("")], i);
          }
        }),
      });
    }),
  );

  const right = { type: TabStopType.RIGHT, position: CONTENT - 480 };
  const spread = (left: string, rightText: string) =>
    new Paragraph({
      tabStops: [right],
      spacing: { before: 200 },
      children: [new TextRun({ text: left, bold: true }), new TextRun({ bold: true, children: [new Tab(), rightText] })],
    });

  const children = [
    logo
      ? new Paragraph({ alignment: center, children: [new ImageRun({ type: "png", data: logo, transformation: { width: logoW, height: logoH } })] })
      : p(""),
    new Paragraph({ alignment: center, spacing: { before: 240, after: 120 }, children: [new TextRun({ text: r.course, bold: true, size: 32 })] }),
    new Paragraph({ alignment: center, spacing: { after: 200 }, children: [new TextRun({ text: "Table of content", bold: true, size: 26 })] }),
    new Table({ rows: [header, ...rows], columnWidths: widths, layout: TableLayoutType.FIXED, width: { size: CONTENT, type: WidthType.DXA } }),
    new Paragraph({ spacing: { before: 360 }, children: [new TextRun({ text: DECLARATION, bold: true })] }),
    spread(`Name : ${r.name}`, `Register Number : ${r.regNo}`),
    spread(`Date : ${formatDate(r.declDate)}`, "Learner's Signature"),
  ];

  const doc = new Document({
    styles: { default: { document: { run: { font: "Times New Roman", size: 22 } } } },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 900, bottom: 900, left: 1000, right: 1000 } } }, children }],
  });
  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Lab_Record_${r.regNo.trim() || "record"}.docx`);
}
