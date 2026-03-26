import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";

import { describe, expect, it } from "vitest";

import { buildLessonViewModel } from "@/lib/content/lesson-builder";
import { renderMarkdownToHtml } from "@/lib/content/markdown";

describe("buildLessonViewModel", () => {
  it("keeps fenced code inside the list item and preserves plain list items", async () => {
    const sourcePath = path.join(os.tmpdir(), `lesson-builder-${Date.now()}.md`);
    const lessonModule = { slug: "concurrency-juc", title: "Concurrency JUC", lessons: [] };
    const lesson = { slug: "aqs-core", title: "AQS Core", sourcePath };

    await fs.writeFile(
      sourcePath,
      [
        "---",
        "title: AQS Core",
        "---",
        "# \u6838\u5fc3\u6982\u5ff5\uff1aAQS",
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
        "## Interview Questions\uff1a",
        "- Why use AQS?",
        "",
        "## Common Pitfalls:",
        "- Forgetting to release the lock",
        "",
        "## Practice\uff1a",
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
    } finally {
      await fs.unlink(sourcePath).catch(() => undefined);
    }
  });

  it("renders nested fenced code inside the same list item and leaves plain items unwrapped", () => {
    const html = renderMarkdownToHtml(
      ["- outer list item", "  ```js", "      const x = 1;", "  ```", "- second item"].join("\n"),
    );

    expect(html).toMatch(/<li><p>outer list item<\/p><pre><code class="language-js">[\s\S]*<\/code><\/pre><\/li>/);
    expect(html).toContain("      const x = 1;");
    expect(html).toContain("<li>second item</li>");
    expect(html).not.toContain("<li><p>second item</p></li>");
    expect(html.match(/<li>/g)).toHaveLength(2);
  });

  it("closes the list before top-level headings and paragraphs", () => {
    const headingHtml = renderMarkdownToHtml(["- item", "## Heading"].join("\n"));
    const paragraphHtml = renderMarkdownToHtml(["- item", "", "Paragraph outside"].join("\n"));

    expect(headingHtml).toContain("<li>item</li>");
    expect(headingHtml).toContain("<h2>Heading</h2>");
    expect(headingHtml).not.toContain("<li>item<h2>Heading</h2></li>");

    expect(paragraphHtml).toContain("<li>item</li>");
    expect(paragraphHtml).toContain("<p>Paragraph outside</p>");
    expect(paragraphHtml).not.toContain("<li>item<p>Paragraph outside</p></li>");
  });
});
