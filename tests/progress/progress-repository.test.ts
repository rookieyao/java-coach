import { describe, expect, it } from "vitest";
import path from "node:path";
import { resolveProgressDbPath } from "@/lib/progress/db";
import {
  createProgressRepository,
  type ProgressRecordInput,
} from "@/lib/progress/progress-repository";

describe("progress repository", () => {
  it("preserves SQLite in-memory DSNs when resolving the db path", () => {
    const baseDir = path.resolve("workspace");

    expect(resolveProgressDbPath(baseDir, ":memory:")).toBe(":memory:");
    expect(resolveProgressDbPath(baseDir, "file::memory:")).toBe("file::memory:");
    expect(resolveProgressDbPath(baseDir, "data/progress.sqlite")).toBe(
      path.resolve(baseDir, "data/progress.sqlite"),
    );
  });

  it("round-trips progress records and filters review items in order", () => {
    const repository = createProgressRepository(":memory:");

    try {
      const completedInput: ProgressRecordInput = {
        lessonSlug: "aqs-core",
        moduleSlug: "concurrency-juc",
        completed: true,
        quizScore: 80,
        wrongQuestionIds: [],
        updatedAt: "2026-03-26T10:00:00.000Z",
      };

      const incompleteInput: ProgressRecordInput = {
        lessonSlug: "aqs-locks",
        moduleSlug: "concurrency-juc",
        completed: false,
        quizScore: 60,
        wrongQuestionIds: ["aqs-2", "aqs-4"],
        updatedAt: "2026-03-26T11:00:00.000Z",
      };

      const completedWithMissesInput: ProgressRecordInput = {
        lessonSlug: "aqs-queues",
        moduleSlug: "concurrency-juc",
        completed: true,
        quizScore: 70,
        wrongQuestionIds: ["aqs-1"],
        updatedAt: "2026-03-26T11:00:00.000Z",
      };

      repository.saveLessonProgress(completedInput);
      repository.saveLessonProgress(incompleteInput);
      repository.saveLessonProgress(completedWithMissesInput);

      expect(repository.getLessonProgress("aqs-core")).toEqual(completedInput);
      expect(repository.getLessonProgress("aqs-locks")).toEqual(incompleteInput);
      expect(repository.getLessonProgress("aqs-queues")).toEqual(completedWithMissesInput);
      expect(repository.listReviewItems("concurrency-juc")).toEqual([
        { ...incompleteInput, needsReview: true },
        { ...completedWithMissesInput, needsReview: true },
      ]);
    } finally {
      repository.close();
    }
  });

  it("prefers a composite-key record over a stale legacy record for the same lesson", () => {
    const repository = createProgressRepository(":memory:");

    try {
      repository.saveLessonProgress({
        lessonSlug: "thread-pool-principles",
        moduleSlug: "concurrency-juc",
        completed: false,
        quizScore: 60,
        wrongQuestionIds: ["q1"],
        updatedAt: "2026-03-26T10:00:00.000Z",
      });
      repository.saveLessonProgress({
        lessonSlug: "concurrency-juc::thread-pool-principles",
        moduleSlug: "concurrency-juc",
        completed: true,
        quizScore: null,
        wrongQuestionIds: [],
        updatedAt: "2026-03-26T12:00:00.000Z",
      });

      expect(repository.listReviewItems("concurrency-juc")).toEqual([]);
    } finally {
      repository.close();
    }
  });
});
