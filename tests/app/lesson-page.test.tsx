import { render, screen } from "@testing-library/react";
import { vi } from "vitest";

import { getClientLessonQuiz } from "../../data/quizzes";
import type { LessonPageData } from "@/lib/queries/lesson-query";

const { getLessonPageDataMock, recordLessonProgressMock, closeProgressServiceMock } = vi.hoisted(
  () => ({
    getLessonPageDataMock: vi.fn(),
    recordLessonProgressMock: vi.fn(),
    closeProgressServiceMock: vi.fn(),
  }),
);

vi.mock("@/lib/progress/progress-service", () => ({
  createProgressService: () => ({
    recordLessonProgress: recordLessonProgressMock,
    getLessonProgress: vi.fn(),
    getReviewItems: vi.fn(),
    close: closeProgressServiceMock,
  }),
}));

vi.mock("@/lib/queries/lesson-query", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/queries/lesson-query")>();

  return {
    ...actual,
    getLessonPageData: getLessonPageDataMock,
  };
});

import LessonPage from "@/app/learn/[moduleSlug]/[lessonSlug]/page";
import { buildLessonProgressKey } from "@/lib/queries/lesson-query";
import { submitLessonQuizProgress } from "@/server/actions/progress-actions";

const lessonPageData: LessonPageData = {
  module: {
    slug: "concurrency-juc",
    title: "Concurrency JUC",
  },
  lesson: {
    slug: "aqs-core",
    title: "AQS Core",
    summary: "Understand how AQS coordinates queued threads.",
  },
  sections: [
    { id: "concept", title: "Core Concept", html: "<p>Concept</p>", markdown: "Concept" },
    { id: "visual", title: "Visual Model", html: "", markdown: "" },
    { id: "code", title: "Code Example", html: "<pre><code>lock.lock();</code></pre>", markdown: "```java\nlock.lock();\n```" },
    { id: "interview", title: "Interview Perspective", html: "<p>Interview</p>", markdown: "Interview" },
    { id: "practice", title: "Practice Prompts", html: "", markdown: "" },
    { id: "pitfalls", title: "Common Pitfalls", html: "<p>Pitfalls</p>", markdown: "Pitfalls" },
  ],
  quiz: {
    moduleSlug: "concurrency-juc",
    lessonSlug: "aqs-core",
    title: "AQS Checkpoint Quiz",
    passingScore: 70,
    questions: [
      {
        id: "aqs-state",
        prompt: "What is the primary role of AQS state management?",
        options: [
          { id: "a", label: "A", text: "Wrong" },
          { id: "b", label: "B", text: "Right" },
        ],
      },
    ],
  },
  progress: {
    completed: false,
    quizScore: null,
    wrongQuestionIds: [],
    updatedAt: null,
  },
};

describe("LessonPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the required lesson sections from mocked lesson data", async () => {
    getLessonPageDataMock.mockResolvedValue(lessonPageData);

    const element = await LessonPage({
      params: Promise.resolve({
        moduleSlug: "concurrency-juc",
        lessonSlug: "aqs-core",
      }),
    });

    render(element);

    expect(getLessonPageDataMock).toHaveBeenCalledWith("concurrency-juc", "aqs-core");
    expect(screen.getByText(/core concept/i)).toBeInTheDocument();
    expect(screen.getByText(/interview perspective/i)).toBeInTheDocument();
    expect(screen.getByText(/common pitfalls/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /submit quiz/i })).toBeInTheDocument();
  });

  it("builds a progress key that is safe for repeated lesson slugs across modules", () => {
    expect(buildLessonProgressKey("concurrency-juc", "shared-lesson")).toBe(
      "concurrency-juc::shared-lesson",
    );
    expect(buildLessonProgressKey("jvm", "shared-lesson")).toBe("jvm::shared-lesson");
  });

  it("returns a sanitized client quiz model without the answer key", () => {
    const quiz = getClientLessonQuiz("concurrency-juc", "aqs-core");

    expect(quiz).toMatchObject({
      moduleSlug: "concurrency-juc",
      lessonSlug: "aqs-core",
      title: "AQS Checkpoint Quiz",
    });
    expect(quiz?.questions[0]).not.toHaveProperty("correctOptionId");
    expect(quiz?.questions[0]).not.toHaveProperty("explanation");
  });

  it("grades quiz submissions on the server and persists authoritative results", async () => {
    const result = await submitLessonQuizProgress({
      moduleSlug: "concurrency-juc",
      lessonSlug: "aqs-core",
      answers: {
        "aqs-state": "a",
        "aqs-queue": "c",
      },
    });

    expect(recordLessonProgressMock).toHaveBeenCalledWith({
      lessonSlug: "concurrency-juc::aqs-core",
      moduleSlug: "concurrency-juc",
      completed: false,
      quizScore: 50,
      wrongQuestionIds: ["aqs-state"],
      updatedAt: expect.any(String),
    });
    expect(closeProgressServiceMock).toHaveBeenCalled();
    expect(result).toEqual({
      completed: false,
      score: 50,
      savedAt: expect.any(String),
      wrongQuestionIds: ["aqs-state"],
    });
  });
});
