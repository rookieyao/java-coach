"use client";

import React, { startTransition, useState } from "react";
import type { CSSProperties } from "react";

import type { LessonPageQuiz } from "@/lib/queries/lesson-query";
import type {
  SubmitLessonQuizProgressInput,
  SubmitLessonQuizProgressResult,
} from "@/server/actions/progress-actions";

const cardStyle: CSSProperties = {
  padding: "24px",
  borderRadius: "24px",
  background: "rgba(255, 250, 240, 0.96)",
  border: "1px solid rgba(16, 32, 54, 0.1)",
  boxShadow: "0 18px 40px rgba(16, 32, 54, 0.08)",
};

const questionStyle: CSSProperties = {
  marginTop: "18px",
  paddingTop: "18px",
  borderTop: "1px solid rgba(16, 32, 54, 0.08)",
};

const optionListStyle: CSSProperties = {
  display: "grid",
  gap: "10px",
  marginTop: "12px",
};

const statusStyle: CSSProperties = {
  marginTop: "14px",
  color: "var(--muted)",
};

interface QuizCardProps {
  moduleSlug: string;
  lessonSlug: string;
  quiz: LessonPageQuiz;
  initialScore: number | null;
  submitQuiz: (
    input: SubmitLessonQuizProgressInput,
  ) => Promise<SubmitLessonQuizProgressResult>;
}

export function QuizCard({
  moduleSlug,
  lessonSlug,
  quiz,
  initialScore,
  submitQuiz,
}: QuizCardProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitLessonQuizProgressResult | null>(
    initialScore === null
      ? null
      : {
          completed: initialScore >= quiz.passingScore,
          score: initialScore,
          savedAt: "",
          wrongQuestionIds: [],
        },
  );

  const onSubmit = () => {
    const wrongQuestionIds = quiz.questions
      .filter((question) => answers[question.id] !== question.correctOptionId)
      .map((question) => question.id);
    const score = Math.round(
      ((quiz.questions.length - wrongQuestionIds.length) / quiz.questions.length) * 100,
    );
    const completed = score >= quiz.passingScore;

    setIsSubmitting(true);
    startTransition(async () => {
      try {
        const nextResult = await submitQuiz({
          moduleSlug,
          lessonSlug,
          score,
          completed,
          wrongQuestionIds,
        });

        setResult(nextResult);
      } finally {
        setIsSubmitting(false);
      }
    });
  };

  return (
    <section aria-labelledby="quiz-heading" style={cardStyle}>
      <h2 id="quiz-heading" style={{ marginTop: 0 }}>
        {quiz.title}
      </h2>
      <p>Answer the checkpoint questions and save a lightweight progress record.</p>
      {quiz.questions.map((question, index) => (
        <div key={question.id} style={questionStyle}>
          <h3 style={{ margin: 0 }}>
            {index + 1}. {question.prompt}
          </h3>
          <div style={optionListStyle}>
            {question.options.map((option) => {
              const inputId = `${question.id}-${option.id}`;

              return (
                <label key={option.id} htmlFor={inputId}>
                  <input
                    id={inputId}
                    type="radio"
                    name={question.id}
                    value={option.id}
                    checked={answers[question.id] === option.id}
                    onChange={() =>
                      setAnswers((current) => ({
                        ...current,
                        [question.id]: option.id,
                      }))
                    }
                  />{" "}
                  <strong>{option.label}.</strong> {option.text}
                </label>
              );
            })}
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={onSubmit}
        disabled={isSubmitting}
        style={{ marginTop: "20px" }}
      >
        Submit Quiz
      </button>
      {result ? (
        <p style={statusStyle}>
          Score: {result.score}%. {result.completed ? "Lesson marked complete." : "Review the missed questions and try again."}
        </p>
      ) : null}
    </section>
  );
}
