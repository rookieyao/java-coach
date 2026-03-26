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
  const title = frontmatter.title?.trim() || lesson.title;
  const summary = frontmatter.summary?.trim() || extractSummary(body, sections.concept.markdown) || lesson.title;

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
  let inCodeFence = false;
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
    const trimmedLine = rawLine.trimStart();

    if (trimmedLine.startsWith("```")) {
      currentBuffer.push(rawLine);
      inCodeFence = !inCodeFence;
      continue;
    }

    if (inCodeFence) {
      currentBuffer.push(rawLine);
      continue;
    }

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
  const normalized = normalizeHeadingLabel(value);

  if (SECTION_HEADING_ALIASES.concept.has(normalized)) {
    return "concept";
  }

  if (SECTION_HEADING_ALIASES.visual.has(normalized)) {
    return "visual";
  }

  if (SECTION_HEADING_ALIASES.code.has(normalized)) {
    return "code";
  }

  if (SECTION_HEADING_ALIASES.interview.has(normalized)) {
    return "interview";
  }

  if (SECTION_HEADING_ALIASES.practice.has(normalized)) {
    return "practice";
  }

  if (SECTION_HEADING_ALIASES.pitfalls.has(normalized)) {
    return "pitfalls";
  }

  return null;
}

function normalizeHeadingLabel(value: string): string {
  const withoutPrefix = value
    .replace(/^\s*(?:\d+[\.\)]|[一二三四五六七八九十]+[、\.])\s*/, "")
    .replace(/^[#>\-\s]+/, "")
    .trim();
  const [label] = withoutPrefix.split(/[:：]/, 1);

  return stripTrailingPunctuation(label ?? withoutPrefix).toLowerCase();
}

function stripTrailingPunctuation(value: string): string {
  return value.replace(/[\s\u3002。.!?！？,，;；:：]+$/u, "").trim();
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

const SECTION_HEADING_ALIASES: Record<MarkdownSectionKey, Set<string>> = {
  concept: new Set([
    "concept",
    "concepts",
    "overview",
    "introduction",
    "core concept",
    "\u6838\u5fc3\u6982\u5ff5",
    "\u6982\u5ff5",
    "\u539f\u7406",
  ]),
  visual: new Set(["visual", "diagram", "visualization", "\u56fe", "\u56fe\u793a", "\u793a\u610f\u56fe"]),
  code: new Set([
    "code",
    "code example",
    "code examples",
    "example",
    "examples",
    "\u4ee3\u7801",
    "\u793a\u4f8b",
  ]),
  interview: new Set([
    "interview",
    "interview question",
    "interview questions",
    "interview perspective",
    "\u9762\u8bd5",
    "\u9762\u8bd5\u9898",
  ]),
  practice: new Set(["practice", "engineering practice", "\u5e94\u7528", "\u5b9e\u8df5"]),
  pitfalls: new Set([
    "pitfall",
    "pitfalls",
    "common pitfall",
    "common pitfalls",
    "\u6ce8\u610f\u4e8b\u9879",
    "\u5751\u70b9",
  ]),
};
