import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import QRCode from "qrcode";
import sharp from "sharp";
import { formatDate, initials } from "@/lib/format";
import { getSetting } from "./settings";
import { readStored } from "./storage";
import { verifyUrl, type Employee } from "./repos/employees";
import { env } from "./env";

/* Standard ID card (CR80): 54 × 86 mm, portrait. */
const MM = 72 / 25.4;
const W = 54 * MM;
const H = 86 * MM;

const NAVY = rgb(0.098, 0.114, 0.153); // #191D27
const COPPER = rgb(0.604, 0.357, 0.157); // #9A5B28
const COPPER_LIGHT = rgb(0.851, 0.647, 0.467); // #D9A577
const SLATE = rgb(0.36, 0.38, 0.45);
const LINE = rgb(0.87, 0.88, 0.91);
const PAPER = rgb(0.957, 0.961, 0.969);
const WHITE = rgb(1, 1, 1);

// Fixed file names (not built from variables) so the build only packages these files.
const font = (file: string) => readFile(path.join(process.cwd(), "assets", "fonts", file));
const image = (file: string) => readFile(path.join(process.cwd(), "public", "images", file));
// Authorised signatory (white ink on transparent). Kept outside /public so it can't be downloaded from the website.
const signatureFile = () => readFile(path.join(process.cwd(), "assets", "signature.png")).catch(() => null);

type Fonts = { name: PDFFont; heading: PDFFont; body: PDFFont; bodyBold: PDFFont };

/* ---------- helpers (coordinates in mm from the top-left, like a design tool) ---------- */

const X = (mm: number) => mm * MM;
const Y = (mmFromTop: number) => H - mmFromTop * MM;

function text(page: PDFPage, value: string, opts: { x: number; top: number; size: number; font: PDFFont; color?: ReturnType<typeof rgb>; align?: "left" | "center" | "right"; maxWidth?: number; minSize?: number }) {
  let size = opts.size;
  const maxWidth = opts.maxWidth ? X(opts.maxWidth) : Infinity;
  const minSize = opts.minSize ?? 4;
  while (size > minSize && opts.font.widthOfTextAtSize(value, size) > maxWidth) size -= 0.25;
  // Still too long at the smallest size: cut it and add "..." so it never runs into anything.
  if (opts.font.widthOfTextAtSize(value, size) > maxWidth) {
    while (value.length > 1 && opts.font.widthOfTextAtSize(`${value}...`, size) > maxWidth) value = value.slice(0, -1).trimEnd();
    value = `${value}...`;
  }
  const width = opts.font.widthOfTextAtSize(value, size);
  const x = opts.align === "center" ? X(opts.x) - width / 2 : opts.align === "right" ? X(opts.x) - width : X(opts.x);
  page.drawText(value, { x, y: Y(opts.top), size, font: opts.font, color: opts.color ?? NAVY });
  return size;
}

function wrap(value: string, font: PDFFont, size: number, maxWidthMm: number) {
  const lines: string[] = [];
  for (const paragraph of value.split(/\n+/)) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const attempt = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(attempt, size) > X(maxWidthMm) && line) {
        lines.push(line);
        line = word;
      } else line = attempt;
    }
    if (line) lines.push(line);
  }
  return lines;
}

/** Keeps only characters the embedded fonts can draw. */
const clean = (value: string | null | undefined) =>
  (value ?? "").replace(/[–—]/g, "-").replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[^\x20-\x7E\u00A0-\u017F]/g, "").trim();

/** Loads the employee photo from storage, /public or an https URL and returns a circular PNG. */
async function loadPhoto(src: string | null): Promise<Buffer | null> {
  if (!src) return null;
  try {
    let input: Buffer;
    if (src.startsWith("/media/")) {
      input = (await readStored("public", decodeURIComponent(src.slice("/media/".length)))).buffer;
    } else if (src.startsWith("/")) {
      // A file in /public: read it from disk when it's there (local, Hostinger); on hosts that serve
      // /public from a CDN instead (Vercel), fetch it from the live site.
      const base = path.join(/*turbopackIgnore: true*/ process.cwd(), "public");
      const file = path.resolve(base, "." + decodeURIComponent(src.split("?")[0]));
      if (!file.startsWith(base + path.sep)) return null;
      input = await readFile(/*turbopackIgnore: true*/ file).catch(async () => {
        const response = await fetch(new URL(src, env.siteUrl), { signal: AbortSignal.timeout(8000) });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return Buffer.from(await response.arrayBuffer());
      });
    } else if (src.startsWith("https://")) {
      const response = await fetch(src, { signal: AbortSignal.timeout(8000) });
      if (!response.ok) return null;
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length > 8 * 1024 * 1024) return null;
      input = bytes;
    } else return null;

    const size = 700;
    const mask = Buffer.from(`<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/></svg>`);
    return await sharp(input)
      .rotate()
      .resize(size, size, { fit: "cover", position: "attention" })
      .composite([{ input: mask, blend: "dest-in" }])
      .png()
      .toBuffer();
  } catch (error) {
    console.warn("[id card] could not load photo", src, error);
    return null;
  }
}

/* ---------- front ---------- */

function drawFront(page: PDFPage, e: Employee, f: Fonts, logo: PDFImage, photo: PDFImage | null, qr: PDFImage, site: string) {
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: WHITE });

  // Navy top with a curved edge, and a copper swoosh following it.
  page.drawSvgPath(`M0 0 H${W} V${H * 0.34} C${W * 0.72} ${H * 0.43} ${W * 0.32} ${H * 0.46} 0 ${H * 0.555} Z`, { x: 0, y: H, color: NAVY });
  page.drawSvgPath(`M${W} ${H * 0.385} C${W * 0.7} ${H * 0.465} ${W * 0.3} ${H * 0.495} 0 ${H * 0.595}`, { x: 0, y: H, borderColor: COPPER, borderWidth: 1.6 });

  // Logo
  const logoW = X(31);
  const logoH = (logoW * logo.height) / logo.width;
  page.drawImage(logo, { x: (W - logoW) / 2, y: Y(6.5) - logoH, width: logoW, height: logoH });

  // Photo with copper ring
  const d = X(27);
  const cx = W / 2;
  const cy = Y(31);
  page.drawCircle({ x: cx, y: cy, size: d / 2 + 1.8, color: COPPER });
  page.drawCircle({ x: cx, y: cy, size: d / 2, color: PAPER });
  if (photo) {
    page.drawImage(photo, { x: cx - d / 2, y: cy - d / 2, width: d, height: d });
  } else {
    const ini = initials(e.full_name);
    const size = 20;
    page.drawText(ini, { x: cx - f.name.widthOfTextAtSize(ini, size) / 2, y: cy - size * 0.35, size, font: f.name, color: SLATE });
  }

  // Name (two lines for very long names) and designation
  const name = clean(e.full_name).toUpperCase();
  let shift = 0;
  if (f.name.widthOfTextAtSize(name, 11) <= X(46)) {
    text(page, name, { x: 27, top: 53, size: 15, font: f.name, align: "center", maxWidth: 46 });
  } else {
    const [first, second = ""] = wrap(name, f.name, 11, 46);
    text(page, first, { x: 27, top: 51.6, size: 11, font: f.name, align: "center", maxWidth: 46 });
    text(page, second, { x: 27, top: 55.8, size: 11, font: f.name, align: "center", maxWidth: 46 });
    shift = 2.4;
  }
  text(page, clean(e.designation), { x: 27, top: 58.1 + shift, size: 8.2, font: f.heading, color: COPPER, align: "center", maxWidth: 46, minSize: 6 });

  // Details (left) — rows that are empty are left out, so the card never shows blanks.
  const rows: [string, string][] = [["Emp ID", e.emp_code]];
  if (e.department) rows.push(["Dept", clean(e.department)]);
  if (e.blood_group) rows.push(["Blood", e.blood_group]);
  rows.push(["Valid till", formatDate(e.valid_till)]);
  // Values stop before the QR code; long ones shrink to fit.
  let top = 64.4 + shift;
  for (const [label, value] of rows) {
    text(page, label, { x: 5.5, top, size: 6, font: f.bodyBold, color: SLATE });
    text(page, ":", { x: 15, top, size: 6, font: f.bodyBold, color: SLATE });
    text(page, value, { x: 16.3, top, size: 6.4, font: f.bodyBold, maxWidth: 16.2, minSize: 5.2 });
    top += rows.length > 3 && shift ? 3.6 : 3.9;
  }

  // QR (right) with a white quiet zone so phones read it easily
  const q = X(14);
  const qx = W - X(5.2) - q;
  const qy = Y(61.6 + shift) - q;
  page.drawRectangle({ x: qx - 2, y: qy - 2, width: q + 4, height: q + 4, color: WHITE, borderColor: LINE, borderWidth: 0.6 });
  page.drawImage(qr, { x: qx, y: qy, width: q, height: q });
  text(page, "Scan to verify", { x: 54 - 5.2 - 14 / 2, top: 78.9 + Math.min(shift, 1.6), size: 5.2, font: f.bodyBold, color: COPPER, align: "center" });

  // Website with a copper rule
  page.drawLine({ start: { x: X(5.5), y: Y(80.2) }, end: { x: X(19.5), y: Y(80.2) }, thickness: 0.9, color: COPPER });
  text(page, site, { x: 5.5, top: 83.1, size: 5.8, font: f.body, color: NAVY, maxWidth: 26 });
}

/* ---------- back ---------- */

function drawBack(page: PDFPage, e: Employee, f: Fonts, logoDark: PDFImage, signature: PDFImage | null, company: { name: string; address: string; phone: string; email: string }, site: string) {
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: WHITE });

  // Navy base with a curved top edge, mirroring the front
  page.drawSvgPath(`M0 ${H * 0.74} C${W * 0.32} ${H * 0.69} ${W * 0.7} ${H * 0.71} ${W} ${H * 0.66} V${H} H0 Z`, { x: 0, y: H, color: NAVY });
  page.drawSvgPath(`M0 ${H * 0.715} C${W * 0.32} ${H * 0.665} ${W * 0.7} ${H * 0.685} ${W} ${H * 0.635}`, { x: 0, y: H, borderColor: COPPER, borderWidth: 1.2 });

  const logoW = X(26);
  const logoH = (logoW * logoDark.height) / logoDark.width;
  page.drawImage(logoDark, { x: (W - logoW) / 2, y: Y(6) - logoH, width: logoW, height: logoH });

  let top = 20.5;
  text(page, "IF FOUND, PLEASE RETURN TO", { x: 27, top, size: 5.4, font: f.bodyBold, color: COPPER, align: "center" });
  top += 4.4;
  text(page, clean(company.name), { x: 27, top, size: 8.2, font: f.heading, align: "center", maxWidth: 46 });
  top += 3.6;
  for (const line of wrap(clean(company.address), f.body, 6, 44).slice(0, 4)) {
    text(page, line, { x: 27, top, size: 6, font: f.body, color: SLATE, align: "center" });
    top += 2.9;
  }
  top += 0.6;
  if (company.phone) {
    text(page, clean(company.phone), { x: 27, top, size: 6.2, font: f.bodyBold, align: "center" });
    top += 3;
  }
  text(page, site, { x: 27, top, size: 6, font: f.body, color: SLATE, align: "center" });
  top += 4.2;

  if (e.emergency_name || e.emergency_phone) {
    page.drawLine({ start: { x: X(14), y: Y(top - 1.6) }, end: { x: X(40), y: Y(top - 1.6) }, thickness: 0.5, color: LINE });
    top += 2;
    text(page, "IN CASE OF EMERGENCY", { x: 27, top, size: 5.4, font: f.bodyBold, color: COPPER, align: "center" });
    top += 3.4;
    const contact = [clean(e.emergency_name), clean(e.emergency_phone)].filter(Boolean).join("  ·  ");
    text(page, contact, { x: 27, top, size: 6.4, font: f.bodyBold, align: "center", maxWidth: 46 });
    top += 3.4;
  }
  if (e.joining_date) {
    text(page, `Joined ${formatDate(e.joining_date)}`, { x: 27, top, size: 5.8, font: f.body, color: SLATE, align: "center" });
  }

  // Property note, signature and ID inside the navy base
  const note = wrap(`This card is the property of ${clean(company.name)} and must be returned on request. It is not transferable.`, f.body, 5, 44);
  let noteTop = 66.2;
  for (const line of note) {
    text(page, line, { x: 27, top: noteTop, size: 5, font: f.body, color: rgb(0.78, 0.8, 0.85), align: "center" });
    noteTop += 2.5;
  }
  if (signature) {
    // Fit inside 18 × 8 mm, sitting on the signature line
    const scale = Math.min(X(18) / signature.width, X(8) / signature.height);
    const sw = signature.width * scale;
    page.drawImage(signature, { x: X(38) - sw / 2, y: Y(78.9), width: sw, height: signature.height * scale });
  }
  page.drawLine({ start: { x: X(28), y: Y(78.4) }, end: { x: X(48), y: Y(78.4) }, thickness: 0.6, color: COPPER_LIGHT });
  text(page, "Authorised Signatory", { x: 38, top: 81.4, size: 5.4, font: f.body, color: WHITE, align: "center" });
  text(page, e.emp_code, { x: 6, top: 81.4, size: 6.2, font: f.bodyBold, color: COPPER_LIGHT });
}

/** Two-page PDF: front, then back, each at actual card size. */
export async function renderIdCardPdf(employee: Employee) {
  const general = await getSetting("site.general");
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(`ID card — ${employee.full_name} (${employee.emp_code})`);
  doc.setAuthor(general.companyName || "Alfa Solution");

  const [bold800, bold700, regular, semibold, logoWhite, logoBlack, photoPng, qrPng, signaturePng] = await Promise.all([
    font("BricolageGrotesque-800.ttf"),
    font("BricolageGrotesque-700.ttf"),
    font("InstrumentSans-400.ttf"),
    font("InstrumentSans-600.ttf"),
    image("logo-white.png"),
    image("logo-black.png"),
    loadPhoto(employee.photo),
    QRCode.toBuffer(verifyUrl(employee.verify_token), { type: "png", errorCorrectionLevel: "M", margin: 0, width: 600, color: { dark: "#191D27", light: "#FFFFFF" } }),
    signatureFile(),
  ]);

  const fonts: Fonts = {
    name: await doc.embedFont(bold800, { subset: true }),
    heading: await doc.embedFont(bold700, { subset: true }),
    body: await doc.embedFont(regular, { subset: true }),
    bodyBold: await doc.embedFont(semibold, { subset: true }),
  };
  const [logoW, logoB, qr] = await Promise.all([doc.embedPng(logoWhite), doc.embedPng(logoBlack), doc.embedPng(qrPng)]);
  const photo = photoPng ? await doc.embedPng(photoPng) : null;
  const signature = signaturePng ? await doc.embedPng(signaturePng) : null;
  const site = new URL(env.siteUrl).host;

  drawFront(doc.addPage([W, H]), employee, fonts, logoW, photo, qr, site);
  drawBack(
    doc.addPage([W, H]),
    employee,
    fonts,
    logoB,
    signature,
    { name: general.companyName || "Alfa Solution", address: general.address || "", phone: general.phone || "", email: general.email || "" },
    site
  );
  return doc.save();
}
