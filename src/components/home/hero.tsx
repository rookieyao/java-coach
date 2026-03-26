import React from "react";
import type { CSSProperties } from "react";

import type { HomePageProgressSummary } from "@/lib/queries/home-query";

const sectionStyle: CSSProperties = {
  padding: "32px",
  borderRadius: "24px",
  background: "linear-gradient(135deg, rgba(255, 255, 255, 0.98), rgba(232, 239, 255, 0.92))",
  border: "1px solid rgba(16, 32, 54, 0.08)",
  boxShadow: "0 18px 60px rgba(36, 87, 255, 0.12)",
};

const eyebrowStyle: CSSProperties = {
  margin: 0,
  color: "var(--accent)",
  fontSize: "0.8rem",
  fontWeight: 700,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const headingStyle: CSSProperties = {
  margin: "12px 0 16px",
  fontSize: "clamp(2.25rem, 5vw, 4rem)",
  lineHeight: 1.05,
};

const copyStyle: CSSProperties = {
  margin: 0,
  maxWidth: "62ch",
  color: "var(--muted)",
  fontSize: "1rem",
  lineHeight: 1.6,
};

const statsStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
  gap: "12px",
  marginTop: "24px",
};

const statCardStyle: CSSProperties = {
  padding: "16px",
  borderRadius: "18px",
  background: "rgba(255, 255, 255, 0.86)",
  border: "1px solid rgba(16, 32, 54, 0.08)",
};

const statValueStyle: CSSProperties = {
  margin: 0,
  fontSize: "1.8rem",
  fontWeight: 700,
};

const statLabelStyle: CSSProperties = {
  margin: "6px 0 0",
  color: "var(--muted)",
};

interface HeroProps {
  progress: HomePageProgressSummary;
}

export function Hero({ progress }: HeroProps) {
  return (
    <section style={sectionStyle}>
      <p style={eyebrowStyle}>Local-first curriculum</p>
      <h1 style={headingStyle}>Java Learning Path</h1>
      <p style={copyStyle}>
        A focused roadmap built from the curated manifest, paired with your
        saved lesson progress and review workload.
      </p>
      <div style={statsStyle}>
        <div style={statCardStyle}>
          <p style={statValueStyle}>{progress.moduleCount}</p>
          <p style={statLabelStyle}>Core modules</p>
        </div>
        <div style={statCardStyle}>
          <p style={statValueStyle}>{progress.totalLessons}</p>
          <p style={statLabelStyle}>Curated lessons</p>
        </div>
        <div style={statCardStyle}>
          <p style={statValueStyle}>{progress.reviewCount}</p>
          <p style={statLabelStyle}>Items to review</p>
        </div>
      </div>
    </section>
  );
}
