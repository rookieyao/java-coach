import { describe, expect, it } from "vitest";

import { courseManifest } from "@/data/course-manifest";
import { buildLessonViewModel } from "@/lib/content/lesson-builder";

describe("buildLessonViewModel", () => {
  it("builds a lesson view model from the manifest and source markdown", async () => {
    const lesson = await buildLessonViewModel(
      courseManifest.modules[1]!,
      courseManifest.modules[1]!.lessons[0]!,
    );

    expect(lesson.title).toBe("AQS Core Mechanics");
    expect(lesson.sections.concept.html).toContain("AQS");
  });
});
