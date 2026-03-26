import { courseManifest } from "@/data/course-manifest";
import { createProgressService } from "@/lib/progress/progress-service";
import { sortProgressReviewItems } from "@/lib/queries/review-order";
import type { ProgressReviewItem } from "@/lib/types/progress";

export interface ReviewPageItem {
  moduleSlug: string;
  moduleTitle: string;
  lessonSlug: string;
  lessonTitle: string;
  href: string;
  updatedAt: string;
  wrongQuestionCount: number;
  quizScore: number | null;
  recommendation: string;
}

export interface ReviewPageData {
  items: ReviewPageItem[];
  recommendedItem: ReviewPageItem | null;
}

export async function getReviewPageData(): Promise<ReviewPageData> {
  const progressService = createProgressService();

  try {
    const items = sortProgressReviewItems(progressService.getReviewItems())
      .map(mapProgressReviewItem)
      .filter((item): item is ReviewPageItem => item !== null);

    return {
      items,
      recommendedItem: items[0] ?? null,
    };
  } finally {
    progressService.close();
  }
}

function mapProgressReviewItem(item: ProgressReviewItem): ReviewPageItem | null {
  const lessonSlug = normalizeLessonSlug(item.lessonSlug);
  const courseModule = courseManifest.modules.find((entry) => entry.slug === item.moduleSlug);

  if (!courseModule) {
    return null;
  }

  const lesson = courseModule.lessons.find((entry) => entry.slug === lessonSlug);

  if (!lesson) {
    return null;
  }

  return {
    moduleSlug: item.moduleSlug,
    moduleTitle: courseModule.title,
    lessonSlug,
    lessonTitle: lesson.title,
    href: `/learn/${item.moduleSlug}/${lessonSlug}`,
    updatedAt: item.updatedAt,
    wrongQuestionCount: item.wrongQuestionIds.length,
    quizScore: item.quizScore,
    recommendation: getRecommendation(item),
  };
}

function getRecommendation(item: ProgressReviewItem): string {
  if (item.quizScore !== null && item.quizScore < 70) {
    return "Retake the quiz after revisiting the lesson notes.";
  }

  if (item.wrongQuestionIds.length > 0) {
    return "Review the missed concepts, then re-run the quiz.";
  }

  return "Finish the lesson to clear it from the queue.";
}

function normalizeLessonSlug(value: string): string {
  const separatorIndex = value.indexOf("::");

  if (separatorIndex === -1) {
    return value;
  }

  return value.slice(separatorIndex + 2);
}
