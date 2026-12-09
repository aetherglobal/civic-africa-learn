import React, { forwardRef } from "react";
import { formatDate } from "@/lib/utils";

const INK = "hsl(var(--cert-ink))";
const MUTED = "hsl(var(--cert-muted))";
const RULE = "hsl(var(--cert-ink) / 0.14)";
const GREEN = "hsl(var(--cert-green))";
const BRASS = "hsl(var(--brass))";
const SANS = '"Clash Grotesk", system-ui, sans-serif';
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

const label = {
  fontFamily: MONO,
  fontSize: 11,
  color: MUTED,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
  margin: 0,
};

const value = { fontSize: 17, margin: "6px 0 0" };

const CertificateView = forwardRef(function CertificateView({ cert }, ref) {
  return (
    <div
      ref={ref}
      style={{
        width: 1000,
        height: 707,
        background: "#fff",
        color: INK,
        fontFamily: SANS,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", inset: 24, border: `1px solid ${RULE}`, borderRadius: 4 }} />
      <div
        style={{
          position: "relative",
          padding: "72px 84px",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          boxSizing: "border-box",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img src="/media/logo-square.png" alt="" width={28} height={28} style={{ borderRadius: 6 }} />
            <span style={{ fontWeight: 600, fontSize: 17 }}>Africa Civic Commons</span>
          </div>
          <span style={label}>Certificate of completion</span>
        </div>

        <div style={{ marginTop: "auto" }}>
          <p style={{ fontSize: 16, color: MUTED, margin: 0 }}>This certifies that</p>
          <h1
            style={{
              margin: "8px 0 0",
              fontSize: 62,
              fontWeight: 600,
              letterSpacing: "-0.02em",
              lineHeight: 1.05,
            }}
          >
            {cert.learner_name}
          </h1>
          <p style={{ fontSize: 16, color: MUTED, margin: "26px 0 0" }}>has completed the course</p>
          <h2
            style={{
              margin: "6px 0 0",
              fontSize: 30,
              fontWeight: 600,
              lineHeight: 1.25,
              maxWidth: 720,
              color: GREEN,
            }}
          >
            {cert.course_title}
          </h2>
        </div>

        <div
          style={{
            marginTop: 64,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", gap: 56 }}>
            <div>
              <p style={label}>Issued</p>
              <p style={value}>{cert.issued_on ? formatDate(cert.issued_on) : "—"}</p>
            </div>
            <div>
              <p style={label}>Score</p>
              <p style={value}>{cert.score != null ? `${cert.score}%` : "—"}</p>
            </div>
            <div>
              <p style={label}>Verify</p>
              <p style={{ ...value, fontSize: 15, marginTop: 7, fontFamily: MONO }}>
                {cert.verification_code}
              </p>
            </div>
          </div>
          <div
            aria-hidden
            style={{
              width: 96,
              height: 96,
              borderRadius: "50%",
              border: `2px solid ${BRASS}`,
              display: "grid",
              placeItems: "center",
              position: "relative",
            }}
          >
            <div
              style={{ position: "absolute", inset: 6, borderRadius: "50%", border: `1px dashed ${BRASS}` }}
            />
            <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.14em", color: BRASS }}>
              VERIFIED
            </span>
          </div>
        </div>
      </div>
    </div>
  );
});

export default CertificateView;
