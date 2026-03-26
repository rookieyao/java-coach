import React from "react";
import type { CSSProperties } from "react";

import type { LessonPageSection } from "@/lib/queries/lesson-query";

const navStyle: CSSProperties = {
  position: "sticky",
  top: "24px",
  alignSelf: "start",
  padding: "18px",
  borderRadius: "18px",
  background: "rgba(255, 255, 255, 0.88)",
  border: "1px solid rgba(16, 32, 54, 0.08)",
};

const listStyle: CSSProperties = {
  listStyle: "none",
  padding: 0,
  margin: "14px 0 0",
  display: "grid",
  gap: "10px",
};

const linkStyle: CSSProperties = {
  color: "var(--ink)",
  textDecoration: "none",
  fontWeight: 600,
};

interface LessonSectionNavProps {
  sections: LessonPageSection[];
}

export function LessonSectionNav({ sections }: LessonSectionNavProps) {
  return (
    <nav aria-label="Lesson sections" style={navStyle}>
      <strong>On this lesson</strong>
      <ul style={listStyle}>
        {sections.map((section) => (
          <li key={section.id}>
            <a href={`#${section.id}`} style={linkStyle}>
              {NAV_LABELS[section.id]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const NAV_LABELS: Record<LessonPageSection["id"], string> = {
  concept: "Concept",
  visual: "Visual",
  code: "Code",
  interview: "Interview",
  practice: "Practice",
  pitfalls: "Pitfalls",
};
