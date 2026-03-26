import React from "react";
import type { CSSProperties } from "react";

import type { LessonPageSection } from "@/lib/queries/lesson-query";

const sectionStyle: CSSProperties = {
  padding: "24px",
  borderRadius: "24px",
  background: "rgba(255, 255, 255, 0.94)",
  border: "1px solid rgba(16, 32, 54, 0.08)",
  boxShadow: "0 18px 40px rgba(16, 32, 54, 0.08)",
};

const headingStyle: CSSProperties = {
  marginTop: 0,
  marginBottom: "16px",
  fontSize: "1.4rem",
};

interface CodeExampleProps {
  section: LessonPageSection;
}

export function CodeExample({ section }: CodeExampleProps) {
  return (
    <section id={section.id} aria-labelledby={`${section.id}-heading`} style={sectionStyle}>
      <h2 id={`${section.id}-heading`} style={headingStyle}>
        {section.title}
      </h2>
      {section.html ? (
        <div dangerouslySetInnerHTML={{ __html: section.html }} />
      ) : (
        <p>No code example has been curated for this lesson yet.</p>
      )}
    </section>
  );
}
