import React from "react";
import type { CSSProperties, ReactNode } from "react";

import type { LessonPageData } from "@/lib/queries/lesson-query";

import { LessonSectionNav } from "@/components/lesson/lesson-section-nav";

const pageStyle: CSSProperties = {
  minHeight: "100vh",
  padding: "48px 24px 72px",
  background:
    "radial-gradient(circle at top left, rgba(67, 211, 255, 0.18), transparent 28%), linear-gradient(180deg, #f6f8fb 0%, #eef3fb 100%)",
};

const frameStyle: CSSProperties = {
  width: "min(1180px, 100%)",
  margin: "0 auto",
};

const heroStyle: CSSProperties = {
  marginBottom: "32px",
};

const crumbStyle: CSSProperties = {
  margin: 0,
  color: "var(--accent)",
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  fontSize: "0.85rem",
};

const summaryStyle: CSSProperties = {
  maxWidth: "70ch",
  color: "var(--muted)",
};

const contentGridStyle: CSSProperties = {
  display: "grid",
  gap: "24px",
  alignItems: "start",
};

const mainStyle: CSSProperties = {
  display: "grid",
  gap: "24px",
};

interface LessonLayoutProps {
  data: LessonPageData;
  children: ReactNode;
}

export function LessonLayout({ data, children }: LessonLayoutProps) {
  return (
    <main style={pageStyle}>
      <div style={frameStyle}>
        <header style={heroStyle}>
          <p style={crumbStyle}>{data.module.title}</p>
          <h1 style={{ marginBottom: "12px" }}>{data.lesson.title}</h1>
          <p style={summaryStyle}>{data.lesson.summary}</p>
        </header>
        <div
          style={{
            ...contentGridStyle,
            gridTemplateColumns: "minmax(0, 1fr)",
          }}
        >
          <aside style={{ display: "none" }} className="lesson-nav-desktop">
            <LessonSectionNav sections={data.sections} />
          </aside>
          <div style={mainStyle}>{children}</div>
        </div>
      </div>
    </main>
  );
}
