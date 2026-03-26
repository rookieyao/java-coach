"use server";

import { createProgressService } from "@/lib/progress/progress-service";

export interface SubmitLessonQuizProgressInput {
  moduleSlug: string;
  lessonSlug: string;
  score: number;
  completed: boolean;
  wrongQuestionIds: string[];
}

export interface SubmitLessonQuizProgressResult {
  completed: boolean;
  score: number;
  savedAt: string;
  wrongQuestionIds: string[];
}

export async function submitLessonQuizProgress(
  input: SubmitLessonQuizProgressInput,
): Promise<SubmitLessonQuizProgressResult> {
  const progressService = createProgressService();
  const savedAt = new Date().toISOString();

  try {
    progressService.recordLessonProgress({
      lessonSlug: input.lessonSlug,
      moduleSlug: input.moduleSlug,
      completed: input.completed,
      quizScore: input.score,
      wrongQuestionIds: input.wrongQuestionIds,
      updatedAt: savedAt,
    });
  } finally {
    progressService.close();
  }

  return {
    completed: input.completed,
    score: input.score,
    savedAt,
    wrongQuestionIds: input.wrongQuestionIds,
  };
}
