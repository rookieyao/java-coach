import { getProgressDbPath } from "@/lib/progress/db";
import type {
  ProgressRecord,
  ProgressRecordInput,
  ProgressReviewItem,
} from "@/lib/types/progress";
import { createProgressRepository } from "@/lib/progress/progress-repository";

export interface ProgressService {
  recordLessonProgress(input: ProgressRecordInput): void;
  getLessonProgress(lessonSlug: string): ProgressRecord | undefined;
  getReviewItems(moduleSlug?: string): ProgressReviewItem[];
  close(): void;
}

export function createProgressService(dbPath = getProgressDbPath()): ProgressService {
  const repository = createProgressRepository(dbPath);

  return {
    recordLessonProgress(input) {
      repository.saveLessonProgress(input);
    },
    getLessonProgress(lessonSlug) {
      return repository.getLessonProgress(lessonSlug);
    },
    getReviewItems(moduleSlug) {
      return repository.listReviewItems(moduleSlug);
    },
    close() {
      repository.close();
    },
  };
}
