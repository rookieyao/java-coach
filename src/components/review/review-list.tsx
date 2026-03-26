import React from "react";
import type { CSSProperties } from "react";

import type { ReviewPageItem } from "@/lib/queries/review-query";

const listStyle: CSSProperties = {
  display: "grid",
  gap: "16px",
  marginTop: "24px",
};

const itemStyle: CSSProperties = {
  padding: "20px 22px",
  borderRadius: "20px",
  background: "rgba(255, 255, 255, 0.94)",
  border: "1px solid rgba(16, 32, 54, 0.08)",
  boxShadow: "0 16px 40px rgba(16, 32, 54, 0.08)",
};

const moduleStyle: CSSProperties = {
  margin: 0,
  color: "var(--accent)",
  fontSize: "0.85rem",
  fontWeight: 700,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const titleStyle: CSSProperties = {
  margin: "10px 0 8px",
  fontSize: "1.2rem",
};

const metaStyle: CSSProperties = {
  display: "flex",
  gap: "12px",
  flexWrap: "wrap",
  margin: "0 0 12px",
  color: "var(--muted)",
};

const copyStyle: CSSProperties = {
  margin: 0,
  color: "var(--muted)",
  lineHeight: 1.6,
};

const linkStyle: CSSProperties = {
  display: "inline-flex",
  marginTop: "14px",
  color: "var(--accent)",
  fontWeight: 700,
  textDecoration: "none",
};

const emptyStyle: CSSProperties = {
  marginTop: "24px",
  padding: "24px",
  borderRadius: "20px",
  background: "rgba(255, 255, 255, 0.9)",
  border: "1px solid rgba(16, 32, 54, 0.08)",
  color: "var(--muted)",
};

interface ReviewListProps {
  items: ReviewPageItem[];
}

export function ReviewList({ items }: ReviewListProps) {
  if (items.length === 0) {
    return (
      <section style={emptyStyle}>
        No lessons need review right now. Keep going with the main learning path.
      </section>
    );
  }

  return (
    <section aria-label="Review lessons" style={listStyle}>
      {items.map((item) => (
        <article key={`${item.moduleSlug}:${item.lessonSlug}`} style={itemStyle}>
          <p style={moduleStyle}>{item.moduleTitle}</p>
          <h2 style={titleStyle}>{item.lessonTitle}</h2>
          <p style={metaStyle}>
            <span>{item.quizScore === null ? "Quiz not completed" : `Score: ${item.quizScore}%`}</span>
            <span>{item.wrongQuestionCount} missed prompts</span>
          </p>
          <p style={copyStyle}>{item.recommendation}</p>
          <a href={item.href} style={linkStyle}>
            Reopen lesson
          </a>
        </article>
      ))}
    </section>
  );
}
