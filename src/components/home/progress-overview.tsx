import React from "react";
import type { CSSProperties } from "react";

import type { HomePageProgressSummary } from "@/lib/queries/home-query";

const sectionStyle: CSSProperties = {
  marginTop: "24px",
  padding: "24px 28px",
  borderRadius: "24px",
  background: "rgba(255, 255, 255, 0.92)",
  border: "1px solid rgba(16, 32, 54, 0.08)",
};

const headerStyle: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  gap: "16px",
  alignItems: "end",
  flexWrap: "wrap",
};

const headingStyle: CSSProperties = {
  margin: 0,
  fontSize: "1.4rem",
};

const copyStyle: CSSProperties = {
  margin: "8px 0 0",
  color: "var(--muted)",
};

const pillStyle: CSSProperties = {
  padding: "10px 14px",
  borderRadius: "999px",
  background: "rgba(36, 87, 255, 0.08)",
  color: "var(--accent)",
  fontWeight: 700,
};

const trackStyle: CSSProperties = {
  marginTop: "18px",
  height: "12px",
  borderRadius: "999px",
  background: "rgba(16, 32, 54, 0.08)",
  overflow: "hidden",
};

const fillBaseStyle: CSSProperties = {
  height: "100%",
  borderRadius: "999px",
  background: "linear-gradient(90deg, #2457ff, #4bc0ff)",
};

const gridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "12px",
  marginTop: "18px",
};

const metricStyle: CSSProperties = {
  padding: "14px 16px",
  borderRadius: "18px",
  background: "rgba(246, 248, 252, 0.9)",
};

const metricValueStyle: CSSProperties = {
  margin: 0,
  fontSize: "1.5rem",
  fontWeight: 700,
};

const metricLabelStyle: CSSProperties = {
  margin: "6px 0 0",
  color: "var(--muted)",
};

interface ProgressOverviewProps {
  progress: HomePageProgressSummary;
}

export function ProgressOverview({ progress }: ProgressOverviewProps) {
  return (
    <section aria-labelledby="current-progress-heading" style={sectionStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="current-progress-heading" style={headingStyle}>
            Current Progress
          </h2>
          <p style={copyStyle}>
            {progress.completedLessons} of {progress.totalLessons} lessons finished.
          </p>
        </div>
        <div style={pillStyle}>{progress.completionPercent}% complete</div>
      </div>
      <div aria-hidden="true" style={trackStyle}>
        <div
          style={{ ...fillBaseStyle, width: `${progress.completionPercent}%` }}
        />
      </div>
      <div style={gridStyle}>
        <div style={metricStyle}>
          <p style={metricValueStyle}>{progress.completedLessons}</p>
          <p style={metricLabelStyle}>Lessons completed</p>
        </div>
        <div style={metricStyle}>
          <p style={metricValueStyle}>{progress.totalLessons - progress.completedLessons}</p>
          <p style={metricLabelStyle}>Lessons remaining</p>
        </div>
        <div style={metricStyle}>
          <p style={metricValueStyle}>{progress.reviewCount}</p>
          <p style={metricLabelStyle}>Review items</p>
        </div>
      </div>
    </section>
  );
}
