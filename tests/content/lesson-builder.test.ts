import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";

import { describe, expect, it } from "vitest";

import { buildLessonViewModel } from "@/lib/content/lesson-builder";
import { renderMarkdownToHtml } from "@/lib/content/markdown";

describe("buildLessonViewModel", () => {
  it("builds a lesson view model with classified semantic sections", async () => {
    const sourcePath = path.join(os.tmpdir(), `lesson-builder-${Date.now()}.md`);
    const lessonModule = { slug: "concurrency-juc", title: "Concurrency JUC" };
    const lesson = { slug: "aqs-core", title: "AQS Core", sourcePath };

    await fs.writeFile(
      sourcePath,
      [
        "---",
        "title: AQS Core",
        "---",
        "# 核心概念：AQS",
        "AQS coordinates queued threads.",
        "",
        "## Code Examples:",
        "- outer list item",
        "  ```java",
        "  ## Interview Questions:",
        "  lock.lock();",
        "  ```",
        "  continued line",
        "",
        "## Interview Questions：",
        "- Why use AQS?",
        "",
        "## Common Pitfalls:",
        "- Forgetting to release the lock",
        "",
        "## Practice：",
        "- Review fairness tradeoffs",
      ].join("\n"),
      "utf8",
    );

    try {
      const viewModel = await buildLessonViewModel(lessonModule, lesson);

      expect(viewModel.title).toBe("AQS Core");
      expect(Object.keys(viewModel.sections)).toEqual([
        "concept",
        "visual",
        "code",
        "interview",
        "practice",
        "pitfalls",
      ]);
      expect(viewModel.sections.concept.markdown).toContain("AQS coordinates queued threads.");
      expect(viewModel.sections.code.markdown).toContain("lock.lock();");
      expect(viewModel.sections.code.markdown).toContain("## Interview Questions:");
      expect(viewModel.sections.interview.markdown).toContain("Why use AQS?");
      expect(viewModel.sections.interview.markdown).not.toContain("lock.lock();");
      expect(viewModel.sections.pitfalls.markdown).toContain("Forgetting to release the lock");
      expect(viewModel.sections.practice.markdown).toContain("Review fairness tradeoffs");
      expect(viewModel.sections.code.html).toContain("<pre><code");
      expect(viewModel.sections.code.html).toContain("lock.lock();");
    } finally {
      await fs.unlink(sourcePath).catch(() => undefined);
    }
  });

  it("keeps wrapped list lines and fenced code inside the same list item", () => {
    const html = renderMarkdownToHtml(
      ["- first line", "  continued line", "  ```js", "  const x = 1;", "  ```", "- second item"].join("\n"),
    );

    expect(html).toContain("<li>");
    expect(html).toContain("<pre><code class=\"language-js\">");
    expect(html).toContain("const x = 1;");
    expect(html).toContain("first line continued line");
    expect(html.match(/<li>/g)).toHaveLength(2);
  });
});
