import React from "react";
import type { CSSProperties } from "react";

import type { HomePageModule } from "@/lib/types/home-page";

const cardStyle: CSSProperties = {
  padding: "22px",
  borderRadius: "22px",
  background: "rgba(255, 255, 255, 0.94)",
  border: "1px solid rgba(16, 32, 54, 0.08)",
  boxShadow: "0 16px 40px rgba(16, 32, 54, 0.08)",
};

const labelStyle: CSSProperties = {
  margin: 0,
  color: "var(--accent)",
  fontSize: "0.85rem",
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.08em",
};

const titleStyle: CSSProperties = {
  margin: "10px 0 8px",
  fontSize: "1.25rem",
};

const bodyStyle: CSSProperties = {
  margin: 0,
  color: "var(--muted)",
  minHeight: "3em",
};

const linkStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  alignSelf: "flex-start",
  marginTop: "14px",
  padding: "10px 14px",
  borderRadius: "999px",
  background: "rgba(36, 87, 255, 0.1)",
  color: "var(--accent)",
  fontWeight: 700,
  textDecoration: "none",
};

const trackStyle: CSSProperties = {
  marginTop: "18px",
  height: "10px",
  borderRadius: "999px",
  overflow: "hidden",
  background: "rgba(16, 32, 54, 0.08)",
};

const fillBaseStyle: CSSProperties = {
  height: "100%",
  borderRadius: "999px",
  background: "linear-gradient(90deg, #2457ff, #43d3ff)",
};

const footerStyle: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  gap: "12px",
  marginTop: "16px",
  fontSize: "0.95rem",
  color: "var(--muted)",
};

interface ModuleCardProps {
  module: HomePageModule;
}

export function ModuleCard({ module }: ModuleCardProps) {
  const completionPercent =
    module.lessonCount === 0
      ? 0
      : Math.round((module.completedLessons / module.lessonCount) * 100);
  const continueLabel =
    module.nextLessonTitle === null
      ? "Review from start"
      : `Continue to ${module.nextLessonTitle}`;

  return (
    <article style={cardStyle}>
      <p style={labelStyle}>{module.label}</p>
      <h3 style={titleStyle}>{module.title}</h3>
      <p style={bodyStyle}>
        {module.nextLessonTitle === null
          ? "All lessons completed."
          : `Up next: ${module.nextLessonTitle}`}
      </p>
      <a href={module.nextLessonHref} style={linkStyle}>
        {continueLabel}
      </a>
      <div aria-hidden="true" style={trackStyle}>
        <div style={{ ...fillBaseStyle, width: `${completionPercent}%` }} />
      </div>
      <div style={footerStyle}>
        <span>
          {module.completedLessons}/{module.lessonCount} lessons
        </span>
        <span>{completionPercent}%</span>
      </div>
    </article>
  );
}
