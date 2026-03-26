import React from "react";
import { notFound } from "next/navigation";

import { CodeExample } from "@/components/lesson/code-example";
import { LessonCompletionCard } from "@/components/lesson/lesson-completion-card";
import { LessonLayout } from "@/components/lesson/lesson-layout";
import { QuizCard } from "@/components/lesson/quiz-card";
import { getLessonPageData } from "@/lib/queries/lesson-query";
import {
  submitLessonCompletionProgress,
  submitLessonQuizProgress,
} from "@/server/actions/progress-actions";

export const dynamic = "force-dynamic";

interface LessonPageProps {
  params: Promise<{
    moduleSlug: string;
    lessonSlug: string;
  }>;
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { moduleSlug, lessonSlug } = await params;
  const data = await getLessonPageData(moduleSlug, lessonSlug);

  if (!data) {
    notFound();
  }

  return (
    <LessonLayout data={data}>
      {data.sections.map((section) =>
        section.id === "code" ? (
          <CodeExample key={section.id} section={section} />
        ) : (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-heading`}
            style={sectionStyle}
          >
            <h2 id={`${section.id}-heading`} style={headingStyle}>
              {section.title}
            </h2>
            {section.html ? (
              <div dangerouslySetInnerHTML={{ __html: section.html }} />
            ) : (
              <p style={emptyStyle}>This lesson does not have curated content for this section yet.</p>
            )}
          </section>
        ),
      )}
      {data.quiz ? (
        <QuizCard
          moduleSlug={data.module.slug}
          lessonSlug={data.lesson.slug}
          quiz={data.quiz}
          initialScore={data.progress.quizScore}
          submitQuiz={submitLessonQuizProgress}
        />
      ) : (
        <LessonCompletionCard
          moduleSlug={data.module.slug}
          lessonSlug={data.lesson.slug}
          initialCompleted={data.progress.completed}
          submitCompletion={submitLessonCompletionProgress}
        />
      )}
    </LessonLayout>
  );
}

const sectionStyle = {
  padding: "24px",
  borderRadius: "24px",
  background: "rgba(255, 255, 255, 0.94)",
  border: "1px solid rgba(16, 32, 54, 0.08)",
  boxShadow: "0 18px 40px rgba(16, 32, 54, 0.08)",
};

const headingStyle = {
  marginTop: 0,
  marginBottom: "16px",
  fontSize: "1.4rem",
};

const emptyStyle = {
  margin: 0,
  color: "var(--muted)",
};
