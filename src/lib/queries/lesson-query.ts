import { courseManifest } from "@/data/course-manifest";
import { buildLessonViewModel } from "@/lib/content/lesson-builder";
import {
  createProgressService,
  type ProgressService,
} from "@/lib/progress/progress-service";
import type { MarkdownSectionKey } from "@/lib/content/markdown";
import type {
  ClientLessonQuiz,
  ClientLessonQuizQuestion,
  LessonQuizOption,
} from "../../../data/quizzes";

import { getClientLessonQuiz } from "../../../data/quizzes";

export interface LessonPageSection {
  id: MarkdownSectionKey;
  title: string;
  html: string;
  markdown: string;
}

export type LessonPageQuizOption = LessonQuizOption;
export type LessonPageQuizQuestion = ClientLessonQuizQuestion;
export type LessonPageQuiz = ClientLessonQuiz;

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

export function getLessonProgressWithLegacyFallback(
  progressService: Pick<ProgressService, "getLessonProgress">,
  moduleSlug: string,
  lessonSlug: string,
) {
  const compositeKey = buildLessonProgressKey(moduleSlug, lessonSlug);
  const progress = progressService.getLessonProgress(compositeKey);

  if (progress || lessonSlug === compositeKey) {
    return progress;
  }

  const legacyProgress = progressService.getLessonProgress(lessonSlug);

  if (legacyProgress?.moduleSlug !== moduleSlug) {
    return undefined;
  }

  return legacyProgress;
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
    const progress = getLessonProgressWithLegacyFallback(progressService, moduleSlug, lessonSlug);
    const quiz = getClientLessonQuiz(moduleSlug, lessonSlug);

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
