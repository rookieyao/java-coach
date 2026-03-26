import React from "react";
import type { CSSProperties } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { ReviewList } from "@/components/review/review-list";
import { getReviewPageData } from "@/lib/queries/review-query";

export const dynamic = "force-dynamic";

const heroStyle: CSSProperties = {
  padding: "28px 32px",
  borderRadius: "24px",
  background: "linear-gradient(135deg, rgba(255, 255, 255, 0.98), rgba(232, 239, 255, 0.92))",
  border: "1px solid rgba(16, 32, 54, 0.08)",
  boxShadow: "0 18px 60px rgba(36, 87, 255, 0.12)",
};

const headingStyle: CSSProperties = {
  margin: 0,
  fontSize: "clamp(2rem, 4vw, 3rem)",
};

const copyStyle: CSSProperties = {
  margin: "12px 0 0",
  color: "var(--muted)",
  maxWidth: "62ch",
  lineHeight: 1.6,
};

const recommendationStyle: CSSProperties = {
  marginTop: "20px",
  padding: "16px 18px",
  borderRadius: "18px",
  background: "rgba(255, 255, 255, 0.88)",
  border: "1px solid rgba(16, 32, 54, 0.08)",
};

const recommendationLabelStyle: CSSProperties = {
  margin: 0,
  color: "var(--accent)",
  fontSize: "0.85rem",
  fontWeight: 700,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const recommendationTitleStyle: CSSProperties = {
  margin: "8px 0 6px",
  fontSize: "1.1rem",
};

const recommendationCopyStyle: CSSProperties = {
  margin: 0,
  color: "var(--muted)",
};

export default async function ReviewPage() {
  const data = await getReviewPageData();

  return (
    <AppShell>
      <section style={heroStyle}>
        <h1 style={headingStyle}>Review Queue</h1>
        <p style={copyStyle}>
          Lessons land here when they are incomplete or still have missed quiz
          prompts. Clear the queue by revisiting the lesson and re-running the quiz.
        </p>
        {data.recommendedItem ? (
          <div style={recommendationStyle}>
            <p style={recommendationLabelStyle}>Start here</p>
            <h2 style={recommendationTitleStyle}>{data.recommendedItem.lessonTitle}</h2>
            <p style={recommendationCopyStyle}>{data.recommendedItem.recommendation}</p>
          </div>
        ) : null}
      </section>
      <ReviewList items={data.items} />
    </AppShell>
  );
}
