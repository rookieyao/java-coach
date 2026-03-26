import { render, screen } from "@testing-library/react";
import { vi } from "vitest";

const { getReviewPageDataMock } = vi.hoisted(() => ({
  getReviewPageDataMock: vi.fn(),
}));

vi.mock("@/lib/queries/review-query", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/queries/review-query")>();

  return {
    ...actual,
    getReviewPageData: getReviewPageDataMock,
  };
});

import ReviewPage from "@/app/review/page";

describe("ReviewPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows lessons that need review", async () => {
    getReviewPageDataMock.mockResolvedValue({
      items: [
        {
          moduleSlug: "concurrency-juc",
          moduleTitle: "Concurrency JUC",
          lessonSlug: "thread-pool-principles",
          lessonTitle: "Thread Pool Principles",
          href: "/learn/concurrency-juc/thread-pool-principles",
          updatedAt: "2026-03-26T08:00:00.000Z",
          wrongQuestionCount: 2,
          quizScore: 60,
          recommendation: "Retake the quiz after revisiting the lesson notes.",
        },
      ],
      recommendedItem: {
        moduleSlug: "concurrency-juc",
        moduleTitle: "Concurrency JUC",
        lessonSlug: "thread-pool-principles",
        lessonTitle: "Thread Pool Principles",
        href: "/learn/concurrency-juc/thread-pool-principles",
        updatedAt: "2026-03-26T08:00:00.000Z",
        wrongQuestionCount: 2,
        quizScore: 60,
        recommendation: "Retake the quiz after revisiting the lesson notes.",
      },
    });

    render(await ReviewPage());

    expect(getReviewPageDataMock).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole("heading", { name: /review queue/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /reopen lesson/i })).toHaveAttribute(
      "href",
      "/learn/concurrency-juc/thread-pool-principles",
    );
  });
});
