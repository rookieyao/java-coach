import { render, screen } from "@testing-library/react";
import { vi } from "vitest";

import type { HomePageData } from "@/lib/types/home-page";

const { getHomePageDataMock } = vi.hoisted(() => ({
  getHomePageDataMock: vi.fn(),
}));

vi.mock("@/lib/queries/home-query", () => ({
  getHomePageData: getHomePageDataMock,
}));

import HomePage from "@/app/page";

const homePageData: HomePageData = {
  modules: [
    {
      slug: "concurrency-juc",
      title: "Concurrency JUC",
      label: "Concurrency / JUC",
      lessonCount: 3,
      completedLessons: 1,
      nextLessonTitle: "Thread Pool Principles",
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
  it("renders the roadmap and progress overview", async () => {
    getHomePageDataMock.mockResolvedValue(homePageData);

    render(await HomePage());

    expect(
      screen.getByRole("heading", { name: /java learning path/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/concurrency \/ juc/i)).toBeInTheDocument();
    expect(screen.getByText(/current progress/i)).toBeInTheDocument();
    expect(screen.getByText(/thread pool principles/i)).toBeInTheDocument();
    expect(screen.getByText(/33% complete/i)).toBeInTheDocument();
  });
});
