import { describe, expect, it } from "vitest";
import { courseManifest } from "@/data/course-manifest";
import { CONTENT_VAULT_ROOT } from "@/lib/content/content-config";
import { parseCourseManifest } from "@/lib/content/content-schema";

describe("course manifest", () => {
  it("parses approved modules and lessons", () => {
    const parsed = parseCourseManifest(courseManifest);

    expect(parsed.modules).toHaveLength(5);
    expect(parsed.modules[0]?.slug).toBe("collections");
    expect(parsed.modules[1]?.lessons[0]?.slug).toBe("aqs-core");
  });

  it("rejects a source path that points to a directory", () => {
    const invalidManifest = structuredClone(courseManifest);
    const firstLesson = invalidManifest.modules[0]?.lessons[0];

    if (firstLesson) {
      firstLesson.sourcePath = CONTENT_VAULT_ROOT;
    }

    expect(() => parseCourseManifest(invalidManifest)).toThrow(
      /must point to an existing file/i,
    );
  });
});
