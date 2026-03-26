"use client";

import React, { startTransition, useState } from "react";
import type { CSSProperties } from "react";

import type {
  SubmitLessonCompletionProgressInput,
  SubmitLessonCompletionProgressResult,
} from "@/server/actions/progress-actions";

const cardStyle: CSSProperties = {
  padding: "24px",
  borderRadius: "24px",
  background: "rgba(240, 255, 247, 0.96)",
  border: "1px solid rgba(16, 32, 54, 0.1)",
  boxShadow: "0 18px 40px rgba(16, 32, 54, 0.08)",
};

const statusStyle: CSSProperties = {
  marginTop: "14px",
  color: "var(--muted)",
};

interface LessonCompletionCardProps {
  moduleSlug: string;
  lessonSlug: string;
  initialCompleted: boolean;
  submitCompletion: (
    input: SubmitLessonCompletionProgressInput,
  ) => Promise<SubmitLessonCompletionProgressResult>;
}

export function LessonCompletionCard({
  moduleSlug,
  lessonSlug,
  initialCompleted,
  submitCompletion,
}: LessonCompletionCardProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completed, setCompleted] = useState(initialCompleted);

  const onMarkComplete = () => {
    setIsSubmitting(true);

    startTransition(async () => {
      try {
        await submitCompletion({
          moduleSlug,
          lessonSlug,
        });
        setCompleted(true);
      } finally {
        setIsSubmitting(false);
      }
    });
  };

  return (
    <section aria-labelledby="completion-heading" style={cardStyle}>
      <h2 id="completion-heading" style={{ marginTop: 0 }}>
        Lesson completion
      </h2>
      <p>Mark this lesson complete once you have finished the notes and examples.</p>
      <button type="button" onClick={onMarkComplete} disabled={isSubmitting || completed}>
        {completed ? "Completed" : isSubmitting ? "Saving..." : "Mark Complete"}
      </button>
      {completed ? <p style={statusStyle}>Lesson marked complete.</p> : null}
    </section>
  );
}
