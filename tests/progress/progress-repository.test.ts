import { describe, expect, it } from "vitest";
import {
  createProgressRepository,
  type ProgressRecordInput,
} from "@/lib/progress/progress-repository";

describe("progress repository", () => {
  it("stores lesson completion and quiz score", () => {
    const repository = createProgressRepository(":memory:");

    const input: ProgressRecordInput = {
      lessonSlug: "aqs-core",
      moduleSlug: "concurrency-juc",
      completed: true,
      quizScore: 80,
      wrongQuestionIds: ["aqs-2"],
      updatedAt: "2026-03-26T10:00:00.000Z",
    };

    repository.saveLessonProgress(input);

    expect(repository.getLessonProgress("aqs-core")?.quizScore).toBe(80);
  });
});
