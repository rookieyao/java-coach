import { render, screen } from "@testing-library/react";
import { vi } from "vitest";

import { buildLessonProgressKey } from "@/lib/queries/lesson-query";
import type { HomePageData } from "@/lib/types/home-page";

const {
  getHomePageDataMock,
  getLessonProgressMock,
  getReviewItemsMock,
  closeProgressServiceMock,
} = vi.hoisted(() => ({
  getHomePageDataMock: vi.fn(),
  getLessonProgressMock: vi.fn(),
  getReviewItemsMock: vi.fn(),
  closeProgressServiceMock: vi.fn(),
}));

vi.mock("@/lib/progress/progress-service", () => ({
  createProgressService: () => ({
    recordLessonProgress: vi.fn(),
    getLessonProgress: getLessonProgressMock,
    getReviewItems: getReviewItemsMock,
    close: closeProgressServiceMock,
  }),
}));

vi.mock("@/lib/queries/home-query", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/queries/home-query")>();

  return {
    ...actual,
    getHomePageData: getHomePageDataMock,
  };
});

import HomePage, { dynamic } from "@/app/page";

const homePageData: HomePageData = {
  modules: [
    {
      slug: "concurrency-juc",
      title: "Concurrency JUC",
      label: "Concurrency / JUC",
      lessonCount: 3,
      completedLessons: 1,
      nextLessonTitle: "Thread Pool Principles",
      nextLessonHref: "/learn/concurrency-juc/thread-pool-principles",
    },
  ],
  progress: {
    moduleCount: 1,
    totalLessons: 3,
    completedLessons: 1,
    reviewCount: 2,
    completionPercent: 33,
  },
};

describe("HomePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the roadmap and progress overview", async () => {
    getHomePageDataMock.mockResolvedValue(homePageData);

    render(await HomePage());

    expect(
      screen.getByRole("heading", { name: /java learning path/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/concurrency \/ juc/i)).toBeInTheDocument();
    expect(screen.getByText(/current progress/i)).toBeInTheDocument();
    expect(screen.getByText(/33% complete/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /continue to thread pool principles/i }),
    ).toHaveAttribute("href", "/learn/concurrency-juc/thread-pool-principles");
  });

  it("is rendered dynamically so progress stays current", () => {
    expect(dynamic).toBe("force-dynamic");
  });

  it("falls back to a legacy lesson slug when module progress is missing", async () => {
    getLessonProgressMock.mockImplementation((progressKey: string) => {
      if (progressKey === buildLessonProgressKey("concurrency-juc", "aqs-core")) {
        return undefined;
      }

      if (progressKey === "aqs-core") {
        return {
          lessonSlug: "aqs-core",
          moduleSlug: "concurrency-juc",
          completed: true,
          quizScore: 100,
          wrongQuestionIds: [],
          updatedAt: "2026-03-26T12:00:00.000Z",
        };
      }

      return undefined;
    });
    getReviewItemsMock.mockReturnValue([]);

    const { getHomePageData } = await vi.importActual<typeof import("@/lib/queries/home-query")>(
      "@/lib/queries/home-query",
    );
    const data = await getHomePageData();
    const concurrencyModule = data.modules.find((module) => module.slug === "concurrency-juc");

    expect(getLessonProgressMock).toHaveBeenCalledWith(
      buildLessonProgressKey("concurrency-juc", "aqs-core"),
    );
    expect(getLessonProgressMock).toHaveBeenCalledWith("aqs-core");
    expect(concurrencyModule).toMatchObject({
      completedLessons: 1,
      nextLessonTitle: "Thread Pool Principles",
    });
    expect(closeProgressServiceMock).toHaveBeenCalled();
  });

  it("prefers the highest-priority review lesson for each module", async () => {
    getLessonProgressMock.mockReturnValue(undefined);
    getReviewItemsMock.mockReturnValue([
      {
        lessonSlug: buildLessonProgressKey("concurrency-juc", "threadlocal-pitfalls"),
        moduleSlug: "concurrency-juc",
        completed: true,
        quizScore: 85,
        wrongQuestionIds: ["q2"],
        updatedAt: "2026-03-26T12:00:00.000Z",
      },
      {
        lessonSlug: buildLessonProgressKey("concurrency-juc", "thread-pool-principles"),
        moduleSlug: "concurrency-juc",
        completed: true,
        quizScore: 60,
        wrongQuestionIds: [],
        updatedAt: "2026-03-26T10:00:00.000Z",
      },
    ]);

    const { getHomePageData } = await vi.importActual<typeof import("@/lib/queries/home-query")>(
      "@/lib/queries/home-query",
    );
    const data = await getHomePageData();
    const concurrencyModule = data.modules.find((module) => module.slug === "concurrency-juc");

    expect(concurrencyModule).toMatchObject({
      nextLessonTitle: "Thread Pool Principles",
    });
    expect(closeProgressServiceMock).toHaveBeenCalled();
  });

  it("ignores invalid review rows when counting and selecting review work", async () => {
    getLessonProgressMock.mockReturnValue(undefined);
    getReviewItemsMock.mockReturnValue([
      {
        lessonSlug: buildLessonProgressKey("concurrency-juc", "missing-lesson"),
        moduleSlug: "concurrency-juc",
        completed: false,
        quizScore: 40,
        wrongQuestionIds: ["ghost"],
        updatedAt: "2026-03-26T12:00:00.000Z",
      },
      {
        lessonSlug: buildLessonProgressKey("concurrency-juc", "thread-pool-principles"),
        moduleSlug: "concurrency-juc",
        completed: false,
        quizScore: 60,
        wrongQuestionIds: ["q1"],
        updatedAt: "2026-03-26T11:00:00.000Z",
      },
    ]);

    const { getHomePageData } = await vi.importActual<typeof import("@/lib/queries/home-query")>(
      "@/lib/queries/home-query",
    );
    const data = await getHomePageData();
    const concurrencyModule = data.modules.find((module) => module.slug === "concurrency-juc");

    expect(data.progress.reviewCount).toBe(1);
    expect(concurrencyModule).toMatchObject({
      nextLessonTitle: "Thread Pool Principles",
      nextLessonHref: "/learn/concurrency-juc/thread-pool-principles",
    });
    expect(closeProgressServiceMock).toHaveBeenCalled();
  });
});
