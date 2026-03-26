import { courseManifest } from "@/data/course-manifest";
import { buildLessonViewModel } from "@/lib/content/lesson-builder";
import { createProgressService } from "@/lib/progress/progress-service";
import type { MarkdownSectionKey } from "@/lib/content/markdown";

import { getLessonQuiz } from "../../../data/quizzes";

export interface LessonPageSection {
  id: MarkdownSectionKey;
  title: string;
  html: string;
  markdown: string;
}

export interface LessonPageQuizOption {
  id: string;
  label: string;
  text: string;
}

export interface LessonPageQuizQuestion {
  id: string;
  prompt: string;
  options: LessonPageQuizOption[];
  correctOptionId: string;
  explanation: string;
}

export interface LessonPageQuiz {
  moduleSlug: string;
  lessonSlug: string;
  title: string;
  passingScore: number;
  questions: LessonPageQuizQuestion[];
}

export interface LessonPageData {
  module: {
    slug: string;
    title: string;
  };
  lesson: {
    slug: string;
    title: string;
    summary: string;
  };
  sections: LessonPageSection[];
  quiz: LessonPageQuiz | null;
  progress: {
    completed: boolean;
    quizScore: number | null;
    wrongQuestionIds: string[];
    updatedAt: string | null;
  };
}

export function buildLessonProgressKey(moduleSlug: string, lessonSlug: string): string {
  return `${moduleSlug}::${lessonSlug}`;
}

export async function getLessonPageData(
  moduleSlug: string,
  lessonSlug: string,
): Promise<LessonPageData | null> {
  const courseModule = courseManifest.modules.find((item) => item.slug === moduleSlug);
  const lesson = courseModule?.lessons.find((item) => item.slug === lessonSlug);

  if (!courseModule || !lesson) {
    return null;
  }

  const progressService = createProgressService();

  try {
    const viewModel = await buildLessonViewModel(courseModule, lesson);
    const progress = progressService.getLessonProgress(
      buildLessonProgressKey(moduleSlug, lessonSlug),
    );
    const quiz = getLessonQuiz(moduleSlug, lessonSlug);

    return {
      module: {
        slug: courseModule.slug,
        title: courseModule.title,
      },
      lesson: {
        slug: lesson.slug,
        title: viewModel.title,
        summary: viewModel.summary,
      },
      sections: SECTION_ORDER.map(({ id, title }) => ({
        id,
        title,
        html: viewModel.sections[id].html,
        markdown: viewModel.sections[id].markdown,
      })),
      quiz,
      progress: {
        completed: progress?.completed ?? false,
        quizScore: progress?.quizScore ?? null,
        wrongQuestionIds: progress?.wrongQuestionIds ?? [],
        updatedAt: progress?.updatedAt ?? null,
      },
    };
  } finally {
    progressService.close();
  }
}

const SECTION_ORDER: Array<{ id: MarkdownSectionKey; title: string }> = [
  { id: "concept", title: "Core Concept" },
  { id: "visual", title: "Visual Model" },
  { id: "code", title: "Code Example" },
  { id: "interview", title: "Interview Perspective" },
  { id: "practice", title: "Practice Prompts" },
  { id: "pitfalls", title: "Common Pitfalls" },
];
