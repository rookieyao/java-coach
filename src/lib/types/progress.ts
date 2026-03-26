export interface ProgressRecordInput {
  lessonSlug: string;
  moduleSlug: string;
  completed: boolean;
  quizScore: number | null;
  wrongQuestionIds: string[];
  updatedAt: string;
}

export type ProgressRecord = ProgressRecordInput;

export type ProgressReviewItem = ProgressRecord & {
  needsReview: boolean;
};
