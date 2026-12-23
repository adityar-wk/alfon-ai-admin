/** shared file helpers: a plain-text PDF table (no library) and a download trigger */

export type PdfTable = { key: string; title: string; cols: string[]; notes?: Record<string, string>; /** relative column widths, when the columns are not all the same size */ widths?: number[]; /** heading above the table, for a report with more than one table */ sectionTitle?: string };
/** a second table printed under the first one in the same file */
export type PdfSection = { title: string; cols: string[]; widths?: number[]; rows: string[][] };

export function saveBlob(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

// the PDF font holds plain characters only: accents are dropped (Türkiye prints as Turkiye) and long dashes become a hyphen
const pdfEscape = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2013\u2014]/g, "-").replace(/[^\x20-\x7E]/g, " ").replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
const fitPdf = (s: string, width: number, size: number) => {
  const max = Math.max(1, Math.floor(width / (size * 0.5)));
  return s.length > max ? `${s.slice(0, Math.max(1, max - 3))}...` : s;
};

/** break text into lines that fit a column width (at most 4 lines; the last one is cut with ... if the text is longer) */
const wrapPdf = (s: string, width: number, size: number, maxLines = 4): string[] => {
  const max = Math.max(1, Math.floor(width / (size * 0.5)));
  if (s.length <= max && !s.includes("\n")) return [s];
  const lines: string[] = [];
  // a line break inside a cell (for example one note after another) is kept; each part is then wrapped to the column width
  for (const part of s.split("\n")) {
    let cur = "";
    for (const w of part.split(" ")) {
      if (!cur) cur = w;
      else if (cur.length + 1 + w.length <= max) cur += ` ${w}`;
      else { lines.push(cur); cur = w; }
    }
    lines.push(cur);
  }
  const cut = lines.slice(0, maxLines).map((l) => fitPdf(l, width, size));
  if (lines.length > maxLines) cut[maxLines - 1] = fitPdf(`${lines[maxLines - 1]}...`.slice(0, max), width, size);
  return cut;
};

/** one-page-or-more PDF of the same rows the CSV uses, with no extra library */
export function downloadPdf(r: PdfTable, rows: string[][], meta: string[], extra?: PdfSection) {
  const wide = r.cols.length >= 7 || !!r.notes;
  const W = wide ? 842 : 595;
  const H = wide ? 595 : 842;
  // tables with many columns get smaller text and margins so cells are not cut short
  const dense = r.cols.length >= 10;
  const M = dense ? 24 : 40;
  const BODY = dense ? 7 : 9;
  const HEAD = dense ? 7 : 8;
  // the table being printed: the first one, then the extra one if there is one
  let curCols = r.cols;
  let curTitle = r.sectionTitle;
  let colWs: number[] = [];
  let colXs: number[] = [];
  const setCols = (cols: string[], widths?: number[]) => {
    curCols = cols;
    const weights = widths && widths.length === cols.length ? widths : cols.map(() => 1);
    const wsum = weights.reduce((n, w) => n + w, 0);
    colWs = weights.map((w) => ((W - M * 2) * w) / wsum);
    colXs = colWs.map((_, i) => M + colWs.slice(0, i).reduce((n, w) => n + w, 0));
  };
  setCols(r.cols, r.widths);
  const pages: string[][] = [];
  let cmds: string[] = [];
  let y = H - M;

  const txt = (font: "F1" | "F2", size: number, x: number, yy: number, s: string, color = "0 0 0") => {
    cmds.push("BT", `${color} rg`, `/${font} ${size} Tf`, `1 0 0 1 ${x.toFixed(1)} ${yy.toFixed(1)} Tm`, `(${pdfEscape(s)}) Tj`, "ET");
  };
  const rule = (yy: number) => cmds.push(`0.9 0.9 0.9 RG ${M} ${yy.toFixed(1)} m ${W - M} ${yy.toFixed(1)} l S`);
  const tableHead = () => {
    if (curTitle) {
      txt("F2", 11, M, y, curTitle);
      y -= 18;
    }
    curCols.forEach((c, i) => txt("F2", HEAD, colXs[i], y, fitPdf(c, colWs[i] - 8, HEAD)));
    if (r.notes && curCols === r.cols) {
      y -= 10;
      r.cols.forEach((c, i) => r.notes?.[c] && txt("F1", 7, colXs[i], y, fitPdf(r.notes[c], colWs[i] - 8, 7), "0.45 0.45 0.45"));
    }
    y -= 6;
    rule(y);
    y -= 16;
  };
  const header = (continued: boolean) => {
    txt("F2", 16, M, y - 16, r.title);
    y -= 28;
    if (continued) {
      txt("F1", 9, M, y, "Continued", "0.45 0.45 0.45");
      y -= 16;
    } else {
      for (const line of meta) {
        txt("F1", 10, M, y, line, "0.35 0.35 0.35");
        y -= 14;
      }
      y -= 6;
    }
    tableHead();
  };
  const nextPage = () => {
    if (cmds.length) pages.push(cmds);
    cmds = [];
    y = H - M;
    header(true);
  };

  header(false);
  if (!rows.length) txt("F1", 10, M, y, "Nothing to report for this filter.", "0.45 0.45 0.45");
  // a long cell wraps onto more lines, and the row grows to fit it
  const drawRow = (row: string[]) => {
    // a cell with line breaks (such as the notes) or a long text may use more lines before it is cut
    const cells = row.map((c, i) => wrapPdf(String(c), colWs[i] - 8, BODY, String(c).includes("\n") || String(c).length > 100 ? 16 : 4));
    const lineH = BODY + 2;
    const extraH = (Math.max(...cells.map((l) => l.length)) - 1) * lineH;
    if (y - extraH < M + 16) nextPage();
    cells.forEach((ls, i) => ls.forEach((l, k) => txt("F1", BODY, colXs[i], y - k * lineH, l)));
    y -= 16 + extraH;
  };
  for (const row of rows) drawRow(row);
  if (extra) {
    setCols(extra.cols, extra.widths);
    curTitle = extra.title;
    y -= 14;
    if (y < M + 90) nextPage(); // not enough room for the heading and a row: the new page prints the heading itself
    else tableHead();
    for (const row of extra.rows) drawRow(row);
  }
  pages.push(cmds);

  const streams = pages.map((p) => p.join("\n"));
  const pagesId = 2;
  let id = 5;
  const contentIds = streams.map(() => id++);
  const pageIds = streams.map(() => id++);
  const total = id - 1;
  const bodies: string[] = [];
  bodies[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  bodies[2] = `<< /Type /Pages /Kids [${pageIds.map((n) => `${n} 0 R`).join(" ")}] /Count ${streams.length} >>`;
  bodies[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
  bodies[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>";
  streams.forEach((s, i) => {
    bodies[contentIds[i]] = `<< /Length ${s.length} >>\nstream\n${s}\nendstream`;
    bodies[pageIds[i]] = `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W} ${H}] /Contents ${contentIds[i]} 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> >>`;
  });

  let out = "%PDF-1.4\n";
  const offsets = [0];
  for (let n = 1; n <= total; n++) {
    offsets[n] = out.length;
    out += `${n} 0 obj\n${bodies[n]}\nendobj\n`;
  }
  const xref = out.length;
  out += `xref\n0 ${total + 1}\n0000000000 65535 f \n`;
  for (let n = 1; n <= total; n++) out += `${String(offsets[n]).padStart(10, "0")} 00000 n \n`;
  out += `trailer\n<< /Size ${total + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  saveBlob(new Blob([out], { type: "application/pdf" }), `${r.key}-report.pdf`);
}

/* ---------- Excel (.xlsx), written by hand: a stored zip with one worksheet, no library ---------- */

const CRC_TABLE = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
const crc32 = (b: Uint8Array) => {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

function zipStored(files: { name: string; data: string }[]): Blob {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  const u16 = (v: number) => [v & 0xff, (v >>> 8) & 0xff];
  const u32 = (v: number) => [v & 0xff, (v >>> 8) & 0xff, (v >>> 16) & 0xff, (v >>> 24) & 0xff];
  for (const f of files) {
    const name = enc.encode(f.name);
    const data = enc.encode(f.data);
    const crc = crc32(data);
    const head = new Uint8Array([...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(name.length), ...u16(0)]);
    parts.push(head, name, data);
    central.push(
      new Uint8Array([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(name.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset), ...name]),
    );
    offset += head.length + name.length + data.length;
  }
  const centralSize = central.reduce((n, c) => n + c.length, 0);
  const end = new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(centralSize), ...u32(offset), ...u16(0)]);
  return new Blob([...parts, ...central, end] as unknown as BlobPart[], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

const xmlEsc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
const colName = (i: number) => String.fromCharCode(65 + i);

/** one worksheet: title line, meta lines, a blank line, the column headings, then the rows */
export function downloadXlsx(fileName: string, sheetName: string, title: string, meta: string[], cols: string[], rows: string[][]) {
  const lines: string[][] = [[title], ...meta.map((m) => [m]), [], cols, ...rows];
  const sheetData = lines
    .map((row, r) => `<row r="${r + 1}">${row.map((c, i) => `<c r="${colName(i)}${r + 1}" t="inlineStr"><is><t xml:space="preserve">${xmlEsc(c)}</t></is></c>`).join("")}</row>`)
    .join("");
  const widths = cols.map((c, i) => Math.min(60, Math.max(c.length, ...rows.map((r) => (r[i] ?? "").length)) + 2));
  const sheet =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${sheetData}</sheetData></worksheet>`;
  const R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const PKG = "http://schemas.openxmlformats.org/package/2006/relationships";
  const files = [
    { name: "[Content_Types].xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>` },
    { name: "_rels/.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${PKG}"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>` },
    { name: "xl/workbook.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><sheets><sheet name="${xmlEsc(sheetName)}" sheetId="1" r:id="rId1"/></sheets></workbook>` },
    { name: "xl/_rels/workbook.xml.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${PKG}"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>` },
    { name: "xl/worksheets/sheet1.xml", data: sheet },
  ];
  saveBlob(zipStored(files), fileName);
}
