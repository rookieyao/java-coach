import type { ProgressReviewItem } from "@/lib/types/progress";

export function sortProgressReviewItems(
  items: readonly ProgressReviewItem[],
): ProgressReviewItem[] {
  return [...items].sort(compareProgressReviewItems);
}

function compareProgressReviewItems(
  left: ProgressReviewItem,
  right: ProgressReviewItem,
): number {
  const leftSeverity = getSeverity(left);
  const rightSeverity = getSeverity(right);

  if (leftSeverity !== rightSeverity) {
    return rightSeverity - leftSeverity;
  }

  return right.updatedAt.localeCompare(left.updatedAt);
}

function getSeverity(item: ProgressReviewItem): number {
  if (item.quizScore !== null && item.quizScore < 70) {
    return 2;
  }

  if (item.wrongQuestionIds.length > 0) {
    return 1;
  }

  return 0;
}
