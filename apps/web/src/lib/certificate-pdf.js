// Builds the certificate as a real, text-selectable PDF in the browser: A4 landscape, the same layout as
// CertificateView, drawn in its 1000×707 coordinate space. No library: the PDF is a handful of objects.
// ponytail: standard PDF fonts (Helvetica, Courier) only cover Latin-1. Names outside it are transliterated
// where possible, else "?"; embed a TTF if certificates need other scripts.

const W = 1000;
const H = 707;
const SCALE = 842 / W; // A4 landscape is 842×595 pt
const INK = [0.082, 0.098, 0.09]; // #151917
const MUTED = [0.373, 0.392, 0.38]; // #5F6461
const GREEN = [0.047, 0.431, 0.302]; // #0C6E4D
const BRASS = [0.627, 0.455, 0.059]; // #A0740F
const RULE = [0.86, 0.865, 0.862]; // ink at 14% on white

const WIN_ANSI = { "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94, "•": 0x95, "–": 0x96, "—": 0x97, "…": 0x85 };
const LOOKALIKE = { Ɛ: "E", ɛ: "e", Ɔ: "O", ɔ: "o", Ŋ: "N", ŋ: "n" };

/** A PDF string literal in WinAnsi, with ( ) \ escaped. */
export function pdfString(text) {
  let out = "";
  for (const ch of String(text ?? "")) {
    let code = WIN_ANSI[ch] ?? ch.codePointAt(0);
    if (code > 0xff && !WIN_ANSI[ch]) {
      const plain = (LOOKALIKE[ch] ?? ch.normalize("NFKD").replace(/[̀-ͯ]/g, "")).codePointAt(0);
      code = plain != null && plain <= 0xff ? plain : 0x3f;
    }
    const c = String.fromCharCode(code);
    out += c === "(" || c === ")" || c === "\\" ? `\\${c}` : c;
  }
  return `(${out})`;
}

// Rough average glyph widths (in em) for wrapping and fitting; exact metrics aren't worth a table here.
const EM = { F1: 0.5, F2: 0.56, F3: 0.6 };
const width = (text, font, size, tracking = 0) => String(text).length * (EM[font] * size + tracking);

function wrap(text, font, size, max) {
  const lines = [];
  let line = "";
  for (const word of String(text).split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && width(next, font, size) > max) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return line ? [...lines, line] : lines;
}

const rgb = ([r, g, b], op) => `${r} ${g} ${b} ${op}`;
// y is measured from the top, as in the HTML design; PDF measures from the bottom.
const text = (s, x, y, font, size, color, tracking = 0) =>
  `BT /${font} ${size} Tf ${rgb(color, "rg")} ${tracking} Tc ${x} ${H - y} Td ${pdfString(s)} Tj ET`;

function circle(cx, cy, r) {
  const k = 0.5523 * r;
  const y = H - cy;
  return [
    `${cx + r} ${y} m`,
    `${cx + r} ${y + k} ${cx + k} ${y + r} ${cx} ${y + r} c`,
    `${cx - k} ${y + r} ${cx - r} ${y + k} ${cx - r} ${y} c`,
    `${cx - r} ${y - k} ${cx - k} ${y - r} ${cx} ${y - r} c`,
    `${cx + k} ${y - r} ${cx + r} ${y - k} ${cx + r} ${y} c`,
  ].join(" ");
}

const formatDate = (d) =>
  d
    ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(
        new Date(`${String(d).slice(0, 10)}T12:00:00`),
      )
    : "—";

function content(cert, hasLogo) {
  const ops = [`q ${SCALE} 0 0 ${SCALE} 0 0 cm`];
  // Frame
  ops.push(`${rgb(RULE, "RG")} 1 w 24 24 ${W - 48} ${H - 48} re S`);
  // Header: logo, name, label
  if (hasLogo) ops.push(`q 28 0 0 28 84 ${H - 100} cm /Logo Do Q`);
  ops.push(text("Africa Civic Commons", hasLogo ? 122 : 84, 92, "F2", 17, INK));
  const label = "CERTIFICATE OF COMPLETION";
  ops.push(text(label, W - 84 - width(label, "F3", 11, 1.1), 91, "F3", 11, MUTED, 1.1));

  // Stats row and seal, anchored to the bottom padding
  const stats = [
    ["ISSUED", formatDate(cert.issued_on), "F1", 17],
    ["SCORE", cert.score != null ? `${cert.score}%` : "—", "F1", 17],
    ["VERIFY", cert.verification_code, "F3", 15],
  ];
  let x = 84;
  for (const [l, v, font, size] of stats) {
    ops.push(text(l, x, 605, "F3", 11, MUTED, 1.1));
    ops.push(text(v, x, 630, font, size, INK));
    x += Math.max(width(l, "F3", 11, 1.1), width(v, font, size)) + 56;
  }
  ops.push(`${rgb(BRASS, "RG")} 2 w ${circle(868, 587, 47)} S`);
  ops.push(`[2 2] 0 d 1 w ${circle(868, 587, 41)} S [] 0 d`);
  const seal = "VERIFIED";
  ops.push(text(seal, 868 - width(seal, "F2", 11, 1.5) / 2, 591, "F2", 11, BRASS, 1.5));

  // The centre block, laid out upwards from the stats row so long titles push it up, not into it.
  const titleLines = wrap(cert.course_title || "", "F2", 30, 720);
  let y = 521 - (titleLines.length - 1) * 37.5;
  titleLines.forEach((line, i) => ops.push(text(line, 84, y + i * 37.5, "F2", 30, GREEN)));
  y -= 40;
  ops.push(text("has completed the course", 84, y, "F1", 16, MUTED));
  const name = cert.learner_name || "Learner";
  const nameSize = Math.min(62, Math.floor(832 / (EM.F2 * name.length)));
  y -= 42;
  ops.push(text(name, 84, y, "F2", nameSize, INK));
  y -= nameSize + 10;
  ops.push(text("This certifies that", 84, y, "F1", 16, MUTED));
  ops.push("Q");
  return ops.join("\n");
}

/** The logo as JPEG bytes (white behind its transparency), or null if it can't load. */
async function logoJpeg(src) {
  try {
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = Object.assign(document.createElement("canvas"), { width: 112, height: 112 });
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 112, 112);
    ctx.drawImage(img, 0, 0, 112, 112);
    const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.92));
    return blob ? new Uint8Array(await blob.arrayBuffer()) : null;
  } catch {
    return null;
  }
}

const latin1 = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0));

/** Assembles the PDF file. `logo` is JPEG bytes or null. Exported for the self-check. */
export function buildCertificatePdf(cert, logo) {
  const stream = content(cert, !!logo);
  const font = (base) => `<< /Type /Font /Subtype /Type1 /BaseFont /${base} /Encoding /WinAnsiEncoding >>`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 ${(H * SCALE).toFixed(2)}] /Contents 4 0 R ` +
      `/Resources << /Font << /F1 5 0 R /F2 6 0 R /F3 7 0 R >>${logo ? " /XObject << /Logo 9 0 R >>" : ""} >> >>`,
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    font("Helvetica"),
    font("Helvetica-Bold"),
    font("Courier"),
    `<< /Title ${pdfString(`Certificate: ${cert.course_title}`)} /Author (Africa Civic Commons) >>`,
  ];
  const parts = [latin1("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")];
  const offsets = [];
  let size = parts[0].length;
  const push = (bytes) => {
    parts.push(bytes);
    size += bytes.length;
  };
  objects.forEach((body, i) => {
    offsets.push(size);
    push(latin1(`${i + 1} 0 obj\n${body}\nendobj\n`));
  });
  if (logo) {
    offsets.push(size);
    push(
      latin1(
        `9 0 obj\n<< /Type /XObject /Subtype /Image /Width 112 /Height 112 /ColorSpace /DeviceRGB ` +
          `/BitsPerComponent 8 /Filter /DCTDecode /Length ${logo.length} >>\nstream\n`,
      ),
    );
    push(logo);
    push(latin1("\nendstream\nendobj\n"));
  }
  const xref = size;
  const n = offsets.length + 1;
  push(
    latin1(
      `xref\n0 ${n}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}` +
        `trailer\n<< /Size ${n} /Root 1 0 R /Info 8 0 R >>\nstartxref\n${xref}\n%%EOF\n`,
    ),
  );
  return new Blob(parts, { type: "application/pdf" });
}

/** Builds the PDF and saves it as a download. */
export async function downloadCertificatePdf(cert) {
  const blob = buildCertificatePdf(cert, await logoJpeg("/media/logo-square.png"));
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), {
    href: url,
    download: `certificate-${cert.verification_code}.pdf`,
  });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
