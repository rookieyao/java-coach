import { beforeEach, describe, expect, it, vi } from "vitest";

const { closeProgressServiceMock, getReviewItemsMock } = vi.hoisted(() => ({
  closeProgressServiceMock: vi.fn(),
  getReviewItemsMock: vi.fn(),
}));

vi.mock("@/lib/progress/progress-service", () => ({
  createProgressService: () => ({
    recordLessonProgress: vi.fn(),
    getLessonProgress: vi.fn(),
    getReviewItems: getReviewItemsMock,
    close: closeProgressServiceMock,
  }),
}));

import { getReviewPageData } from "@/lib/queries/review-query";

describe("getReviewPageData", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("drops persisted review rows for lessons that are no longer curated", async () => {
    getReviewItemsMock.mockReturnValue([
      {
        moduleSlug: "concurrency-juc",
        lessonSlug: "aqs-2",
        completed: false,
        quizScore: 60,
        wrongQuestionIds: ["aqs-state"],
        updatedAt: "2026-03-26T08:00:00.000Z",
        needsReview: true,
      },
      {
        moduleSlug: "concurrency-juc",
        lessonSlug: "thread-pool-principles",
        completed: false,
        quizScore: null,
        wrongQuestionIds: [],
        updatedAt: "2026-03-26T09:00:00.000Z",
        needsReview: true,
      },
    ]);

    const data = await getReviewPageData();

    expect(data.items).toEqual([
      {
        moduleSlug: "concurrency-juc",
        moduleTitle: "Concurrency JUC",
        lessonSlug: "thread-pool-principles",
        lessonTitle: "Thread Pool Principles",
        href: "/learn/concurrency-juc/thread-pool-principles",
        updatedAt: "2026-03-26T09:00:00.000Z",
        wrongQuestionCount: 0,
        quizScore: null,
        recommendation: "Finish the lesson to clear it from the queue.",
      },
    ]);
    expect(data.recommendedItem).toEqual(data.items[0]);
    expect(closeProgressServiceMock).toHaveBeenCalledTimes(1);
  });
});
