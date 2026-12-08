import React, { forwardRef } from "react";
import { formatDate } from "@/lib/utils";

const INK = "hsl(var(--cert-ink))";
const MUTED = "hsl(var(--cert-muted))";
const BRASS = "hsl(var(--brass))";
const SANS = '"Clash Grotesk", system-ui, sans-serif';
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

const label = {
  fontFamily: MONO,
  fontSize: 11,
  color: MUTED,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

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
      <div style={{ position: "absolute", inset: 24, border: `1px solid ${INK}` }} />
      <div
        style={{
          position: "relative",
          padding: "68px 84px 64px",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          boxSizing: "border-box",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/logo-square.png" alt="" width={26} height={26} style={{ borderRadius: 5 }} />
            <span style={{ fontWeight: 600, fontSize: 16 }}>Africa Civic Commons</span>
          </div>
          <span style={label}>Certificate of completion</span>
        </div>

        <div style={{ marginTop: 84 }}>
          <p style={{ fontSize: 16, color: MUTED, margin: 0 }}>This certifies that</p>
          <h1
            style={{
              margin: "10px 0 0",
              fontSize: 54,
              fontWeight: 600,
              letterSpacing: "-0.015em",
              lineHeight: 1.05,
            }}
          >
            {cert.learner_name}
          </h1>
          <p style={{ fontSize: 16, color: MUTED, margin: "30px 0 0" }}>has completed the course</p>
          <h2
            style={{
              margin: "10px 0 0",
              fontSize: 26,
              fontWeight: 600,
              lineHeight: 1.25,
              maxWidth: 720,
              paddingLeft: 16,
              borderLeft: `3px solid ${BRASS}`,
            }}
          >
            {cert.course_title}
          </h2>
        </div>

        <div
          style={{
            marginTop: "auto",
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1.6fr",
            gap: 24,
            borderTop: `1px solid ${INK}`,
            paddingTop: 16,
          }}
        >
          <div>
            <p style={{ ...label, margin: 0 }}>Issued</p>
            <p style={{ fontSize: 16, margin: "6px 0 0" }}>
              {cert.issued_on ? formatDate(cert.issued_on) : "—"}
            </p>
          </div>
          <div>
            <p style={{ ...label, margin: 0 }}>Score</p>
            <p style={{ fontSize: 16, margin: "6px 0 0", fontFamily: MONO }}>
              {cert.score != null ? `${cert.score}%` : "—"}
            </p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ ...label, margin: 0 }}>Verification code</p>
            <p style={{ fontSize: 16, margin: "6px 0 0", fontFamily: MONO, color: BRASS }}>
              {cert.verification_code}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
});

export default CertificateView;
