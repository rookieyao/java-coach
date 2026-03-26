import { describe, expect, it } from "vitest";
import { courseManifest } from "@/data/course-manifest";
import { parseCourseManifest } from "@/lib/content/content-schema";

describe("course manifest", () => {
  it("parses approved modules and lessons", () => {
    const parsed = parseCourseManifest(courseManifest);

    expect(parsed.modules).toHaveLength(5);
    expect(parsed.modules[0]?.slug).toBe("collections");
    expect(parsed.modules[1]?.lessons[0]?.slug).toBe("aqs-core");
  });
});
