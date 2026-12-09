// Self-check for src/lib/certificate-pdf.js: run `node scripts/check-certificate-pdf.mjs`.
// Checks the xref table points at each object, so PDF readers won't need to repair the file.
import assert from "node:assert/strict";
import { buildCertificatePdf, pdfString } from "../src/lib/certificate-pdf.js";

assert.equal(pdfString("a(b)c\\"), "(a\\(b\\)c\\\\)");
assert.equal(pdfString("Kɔfi Ɛsi’s Côte"), "(Kofi Esi\x92s C\xf4te)");
assert.equal(pdfString("文"), "(?)");

for (const logo of [null, new Uint8Array([0xff, 0xd8, 0xff, 0xd9])]) {
  const cert = {
    learner_name: "Ama Owusu-Mensah",
    course_title:
      "Tracking Mineral Royalties to Your District: a long title that needs to wrap onto two lines",
    issued_on: "2026-12-09",
    score: 80,
    verification_code: "ACC-1A2B-3C4D-5E6F",
  };
  const bytes = new Uint8Array(await buildCertificatePdf(cert, logo).arrayBuffer());
  const pdf = Buffer.from(bytes).toString("latin1");
  assert.ok(pdf.startsWith("%PDF-1.4") && pdf.trimEnd().endsWith("%%EOF"));
  const startxref = Number(/startxref\n(\d+)/.exec(pdf)[1]);
  assert.equal(pdf.slice(startxref, startxref + 4), "xref");
  const entries = [...pdf.slice(startxref).matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => Number(m[1]));
  assert.equal(entries.length, logo ? 9 : 8);
  entries.forEach((off, i) => assert.ok(pdf.startsWith(`${i + 1} 0 obj`, off), `object ${i + 1} offset`));
  const len = Number(/4 0 obj\n<< \/Length (\d+) >>\nstream\n/.exec(pdf)[1]);
  const start = pdf.indexOf("stream\n", entries[3]) + 7;
  assert.equal(pdf.slice(start + len, start + len + 10), "\nendstream");
  assert.ok(pdf.includes("(Ama Owusu-Mensah) Tj"));
}
console.log("certificate pdf: ok");
