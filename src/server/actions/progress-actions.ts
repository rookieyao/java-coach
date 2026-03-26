"use server";

import {
  getLessonQuiz,
  gradeLessonQuizSubmission,
  type LessonQuizAnswers,
} from "../../../data/quizzes";
import { createProgressService } from "@/lib/progress/progress-service";
import { buildLessonProgressKey } from "@/lib/queries/lesson-query";

interface SaveLessonProgressInput {
  moduleSlug: string;
  lessonSlug: string;
  completed: boolean;
  quizScore: number | null;
  wrongQuestionIds: string[];
}

export interface SubmitLessonQuizProgressInput {
  moduleSlug: string;
  lessonSlug: string;
  answers: LessonQuizAnswers;
}

export interface SubmitLessonQuizProgressResult {
  completed: boolean;
  score: number;
  savedAt: string;
  wrongQuestionIds: string[];
}

export interface SubmitLessonCompletionProgressInput {
  moduleSlug: string;
  lessonSlug: string;
}

export interface SubmitLessonCompletionProgressResult {
  completed: boolean;
  savedAt: string;
}

export async function submitLessonQuizProgress(
  input: SubmitLessonQuizProgressInput,
): Promise<SubmitLessonQuizProgressResult> {
  const quiz = getLessonQuiz(input.moduleSlug, input.lessonSlug);

  if (!quiz) {
    throw new Error(
      `Missing quiz definition for ${input.moduleSlug}/${input.lessonSlug}`,
    );
  }

  const grade = gradeLessonQuizSubmission(quiz, input.answers);
  const savedAt = recordLessonProgress({
    moduleSlug: input.moduleSlug,
    lessonSlug: input.lessonSlug,
    completed: grade.completed,
    quizScore: grade.score,
    wrongQuestionIds: grade.wrongQuestionIds,
  });

  return {
    completed: grade.completed,
    score: grade.score,
    savedAt,
    wrongQuestionIds: grade.wrongQuestionIds,
  };
}

export async function submitLessonCompletionProgress(
  input: SubmitLessonCompletionProgressInput,
): Promise<SubmitLessonCompletionProgressResult> {
  const savedAt = recordLessonProgress({
    moduleSlug: input.moduleSlug,
    lessonSlug: input.lessonSlug,
    completed: true,
    quizScore: null,
    wrongQuestionIds: [],
  });

  return {
    completed: true,
    savedAt,
  };
}

function recordLessonProgress(input: SaveLessonProgressInput): string {
  const progressService = createProgressService();
  const savedAt = new Date().toISOString();

  try {
    progressService.recordLessonProgress({
      lessonSlug: buildLessonProgressKey(input.moduleSlug, input.lessonSlug),
      moduleSlug: input.moduleSlug,
      completed: input.completed,
      quizScore: input.quizScore,
      wrongQuestionIds: input.wrongQuestionIds,
      updatedAt: savedAt,
    });
  } finally {
    progressService.close();
  }

  return savedAt;
}
