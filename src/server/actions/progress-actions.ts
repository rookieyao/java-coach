"use server";

import {
  getLessonQuiz,
  gradeLessonQuizSubmission,
  type LessonQuizAnswers,
} from "../../../data/quizzes";
import { createProgressService } from "@/lib/progress/progress-service";
import { buildLessonProgressKey } from "@/lib/queries/lesson-query";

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
  const progressService = createProgressService();
  const savedAt = new Date().toISOString();

  try {
    progressService.recordLessonProgress({
      lessonSlug: buildLessonProgressKey(input.moduleSlug, input.lessonSlug),
      moduleSlug: input.moduleSlug,
      completed: grade.completed,
      quizScore: grade.score,
      wrongQuestionIds: grade.wrongQuestionIds,
      updatedAt: savedAt,
    });
  } finally {
    progressService.close();
  }

  return {
    completed: grade.completed,
    score: grade.score,
    savedAt,
    wrongQuestionIds: grade.wrongQuestionIds,
  };
}
