import { courseManifest } from "@/data/course-manifest";
import { createProgressService } from "@/lib/progress/progress-service";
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
    const items = progressService
      .getReviewItems()
      .map(mapProgressReviewItem)
      .sort(compareReviewItems);

    return {
      items,
      recommendedItem: items[0] ?? null,
    };
  } finally {
    progressService.close();
  }
}

function mapProgressReviewItem(item: ProgressReviewItem): ReviewPageItem {
  const lessonSlug = normalizeLessonSlug(item.lessonSlug);
  const courseModule = courseManifest.modules.find((entry) => entry.slug === item.moduleSlug);
  const lesson = courseModule?.lessons.find((entry) => entry.slug === lessonSlug);

  return {
    moduleSlug: item.moduleSlug,
    moduleTitle: courseModule?.title ?? formatLabel(item.moduleSlug),
    lessonSlug,
    lessonTitle: lesson?.title ?? formatLabel(lessonSlug),
    href: `/learn/${item.moduleSlug}/${lessonSlug}`,
    updatedAt: item.updatedAt,
    wrongQuestionCount: item.wrongQuestionIds.length,
    quizScore: item.quizScore,
    recommendation: getRecommendation(item),
  };
}

function compareReviewItems(left: ReviewPageItem, right: ReviewPageItem): number {
  const leftSeverity = getSeverity(left);
  const rightSeverity = getSeverity(right);

  if (leftSeverity !== rightSeverity) {
    return rightSeverity - leftSeverity;
  }

  return right.updatedAt.localeCompare(left.updatedAt);
}

function getSeverity(item: ReviewPageItem): number {
  if (item.quizScore !== null && item.quizScore < 70) {
    return 2;
  }

  if (item.wrongQuestionCount > 0) {
    return 1;
  }

  return 0;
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

function formatLabel(value: string): string {
  return value
    .split("-")
    .filter(Boolean)
    .map((segment) => segment[0]?.toUpperCase() + segment.slice(1))
    .join(" ");
}
