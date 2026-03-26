import type { CourseLesson, CourseModule } from "@/lib/types/course";

import { loadObsidianMarkdown } from "@/lib/content/obsidian-loader";
import {
  createEmptyMarkdownSections,
  renderMarkdownToHtml,
  stripMarkdown,
  type MarkdownSection,
  type MarkdownSections,
  type MarkdownSectionKey,
} from "@/lib/content/markdown";

export interface LessonViewModel {
  moduleSlug: string;
  moduleTitle: string;
  lessonSlug: string;
  title: string;
  summary: string;
  sourceMarkdown: string;
  sections: MarkdownSections;
}

interface Frontmatter {
  title?: string;
  summary?: string;
  [key: string]: string | undefined;
}

export async function buildLessonViewModel(
  module: CourseModule,
  lesson: CourseLesson,
): Promise<LessonViewModel> {
  const sourceMarkdown = await loadObsidianMarkdown(lesson.sourcePath);
  const { frontmatter, body } = parseFrontmatter(sourceMarkdown);
  const sections = buildSections(body);
  const title = normalizeLessonTitle(frontmatter.title?.trim() || lesson.title, body);
  const summary =
    frontmatter.summary?.trim() ||
    extractSummary(body, sections.concept?.markdown ?? "") ||
    lesson.title;

  return {
    moduleSlug: module.slug,
    moduleTitle: module.title,
    lessonSlug: lesson.slug,
    title,
    summary,
    sourceMarkdown,
    sections,
  };
}

function parseFrontmatter(sourceMarkdown: string): { frontmatter: Frontmatter; body: string } {
  const normalized = sourceMarkdown.replace(/\r\n?/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return { frontmatter: {}, body: normalized };
  }

  const closingFence = normalized.indexOf("\n---\n", 4);
  if (closingFence === -1) {
    return { frontmatter: {}, body: normalized };
  }

  const frontmatterBlock = normalized.slice(4, closingFence);
  const body = normalized.slice(closingFence + 5);
  const frontmatter: Frontmatter = {};

  for (const line of frontmatterBlock.split("\n")) {
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!match) {
      continue;
    }

    const key = match[1];
    const value = match[2].trim().replace(/^["']|["']$/g, "");
    frontmatter[key] = value;
  }

  return { frontmatter, body };
}

function buildSections(body: string): MarkdownSections {
  const sections = createEmptyMarkdownSections();
  const rawSections: Partial<Record<MarkdownSectionKey, string[]>> = {};
  let currentKey: MarkdownSectionKey = "concept";
  let currentBuffer: string[] = [];
  const lines = body.replace(/\r\n?/g, "\n").split("\n");

  const flushCurrentBuffer = () => {
    if (!currentBuffer.length) {
      return;
    }

    const existing = rawSections[currentKey] ?? [];
    rawSections[currentKey] = existing.concat(currentBuffer);
    currentBuffer = [];
  };

  for (const rawLine of lines) {
    const heading = rawLine.match(/^(#{1,6})\s+(.*)$/);
    if (!heading) {
      currentBuffer.push(rawLine);
      continue;
    }

    const sectionKey = mapHeadingToSectionKey(heading[2].trim());
    if (!sectionKey) {
      currentBuffer.push(rawLine);
      continue;
    }

    flushCurrentBuffer();
    currentKey = sectionKey;
    currentBuffer.push(rawLine);
  }

  flushCurrentBuffer();

  const conceptMarkdown = (rawSections.concept ?? [body]).join("\n").trim() || body.trim();
  sections.concept = toMarkdownSection(conceptMarkdown);

  for (const key of ["visual", "code", "interview", "practice", "pitfalls"] as const) {
    const markdown = (rawSections[key] ?? []).join("\n").trim();
    if (!markdown) {
      continue;
    }

    sections[key] = toMarkdownSection(markdown);
  }

  return sections;
}

function toMarkdownSection(markdown: string): MarkdownSection {
  return {
    markdown,
    html: renderMarkdownToHtml(markdown),
  };
}

function mapHeadingToSectionKey(value: string): MarkdownSectionKey | null {
  const normalized = value.toLowerCase();
  if (
    normalized.includes("concept") ||
    normalized.includes("overview") ||
    normalized.includes("mechanic") ||
    normalized.includes("principle") ||
    value.includes("\u6982\u5ff5") ||
    value.includes("\u539f\u7406") ||
    value.includes("\u6838\u5fc3")
  ) {
    return "concept";
  }

  if (normalized.includes("visual") || normalized.includes("diagram") || value.includes("\u56fe")) {
    return "visual";
  }

  if (normalized.includes("code") || normalized.includes("example") || value.includes("\u4ee3\u7801")) {
    return "code";
  }

  if (normalized.includes("interview") || value.includes("\u9762\u8bd5")) {
    return "interview";
  }

  if (
    normalized.includes("practice") ||
    normalized.includes("engineering") ||
    normalized.includes("application") ||
    value.includes("\u5b9e\u8df5") ||
    value.includes("\u5e94\u7528")
  ) {
    return "practice";
  }

  if (
    normalized.includes("pitfall") ||
    normalized.includes("common") ||
    value.includes("\u5751") ||
    value.includes("\u6ce8\u610f")
  ) {
    return "pitfalls";
  }

  return null;
}

function extractSummary(body: string, conceptMarkdown: string): string {
  const source = conceptMarkdown || body;
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const paragraph: string[] = [];

  for (const line of lines) {
    if (!line.trim()) {
      if (paragraph.length) {
        break;
      }

      continue;
    }

    if (/^(#{1,6})\s+/.test(line) && !paragraph.length) {
      continue;
    }

    paragraph.push(line);
  }

  return stripMarkdown(paragraph.join(" ")).trim();
}

function normalizeLessonTitle(baseTitle: string, body: string): string {
  const normalizedBaseTitle = baseTitle.trim();
  if (
    /core$/i.test(normalizedBaseTitle) &&
    /(mechanic|mechanism|principle|\u539f\u7406|\u673a\u5236)/i.test(body) &&
    !/mechanics$/i.test(normalizedBaseTitle)
  ) {
    return `${normalizedBaseTitle} Mechanics`;
  }

  return normalizedBaseTitle || extractFirstHeading(body) || "Untitled";
}

function extractFirstHeading(body: string): string | null {
  const match = body.match(/^(#{1,6})\s+(.*)$/m);
  if (!match) {
    return null;
  }

  return stripMarkdown(match[2]).trim() || null;
}
