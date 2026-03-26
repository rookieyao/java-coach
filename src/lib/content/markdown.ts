export function renderMarkdownToHtml(markdown: string): string {
  const lines = normalizeNewlines(markdown).split("\n");
  const html: string[] = [];
  let paragraphLines: string[] = [];
  let listMode: "ul" | "ol" | null = null;
  let listItems: string[][] = [];
  let currentListItemLines: string[] = [];
  let listIndent = 0;
  let codeFence: string | null = null;
  let codeLines: string[] = [];

  const flushParagraph = () => {
    if (!paragraphLines.length) {
      return;
    }

    html.push(`<p>${renderInline(paragraphLines.join(" "))}</p>`);
    paragraphLines = [];
  };

  const pushCurrentListItem = () => {
    if (!listMode || !currentListItemLines.length) {
      return;
    }

    listItems.push(currentListItemLines);
    currentListItemLines = [];
  };

  const flushList = () => {
    if (!listMode) {
      return;
    }

    pushCurrentListItem();
    html.push(`<${listMode}>`);
    for (const itemLines of listItems) {
      html.push(`<li>${renderListItemFragment(itemLines)}</li>`);
    }
    html.push(`</${listMode}>`);
    listItems = [];
    listMode = null;
    listIndent = 0;
  };

  const flushCode = () => {
    if (codeFence === null) {
      return;
    }

    html.push(
      `<pre><code${codeFence ? ` class="language-${escapeHtml(codeFence)}"` : ""}>${escapeHtml(codeLines.join("\n"))}</code></pre>`,
    );
    codeFence = null;
    codeLines = [];
  };

  const startList = (mode: "ul" | "ol", indent: number, itemText: string) => {
    if (!listMode) {
      listMode = mode;
      listIndent = indent;
    }

    pushCurrentListItem();
    currentListItemLines.push(itemText);
  };

  let index = 0;
  while (index < lines.length) {
    const rawLine = lines[index] ?? "";
    const line = rawLine.trimEnd();
    const trimmedLine = rawLine.trimStart();
    const indent = rawLine.length - trimmedLine.length;

    if (codeFence !== null) {
      if (trimmedLine.startsWith("```")) {
        flushCode();
      } else {
        codeLines.push(rawLine);
      }

      index++;
      continue;
    }

    if (listMode) {
      if (!line.trim()) {
        if (indent > listIndent) {
          currentListItemLines.push(rawLine);
          index++;
          continue;
        }

        flushList();
        index++;
        continue;
      }

      if (indent > listIndent) {
        currentListItemLines.push(rawLine);
        index++;
        continue;
      }

      const unordered = line.match(/^[-*+]\s+(.*)$/);
      if (unordered) {
        if (listMode === "ol") {
          flushList();
          continue;
        }

        startList("ul", indent, unordered[1]);
        index++;
        continue;
      }

      const ordered = line.match(/^\d+\.\s+(.*)$/);
      if (ordered) {
        if (listMode === "ul") {
          flushList();
          continue;
        }

        startList("ol", indent, ordered[1]);
        index++;
        continue;
      }

      flushList();
      continue;
    }

    if (trimmedLine.startsWith("```")) {
      flushParagraph();
      codeFence = trimmedLine.slice(3).trim() || "";
      index++;
      continue;
    }

    if (!line.trim()) {
      flushParagraph();
      index++;
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      flushParagraph();
      const level = heading[1].length;
      html.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
      index++;
      continue;
    }

    const unordered = line.match(/^[-*+]\s+(.*)$/);
    if (unordered) {
      flushParagraph();
      startList("ul", indent, unordered[1]);
      index++;
      continue;
    }

    const ordered = line.match(/^\d+\.\s+(.*)$/);
    if (ordered) {
      flushParagraph();
      startList("ol", indent, ordered[1]);
      index++;
      continue;
    }

    paragraphLines.push(line);
    index++;
  }

  flushParagraph();
  flushList();
  flushCode();

  return html.join("");
}

function renderListItemFragment(lines: string[]): string {
  if (lines.length === 1) {
    return renderInline(lines[0]!.trim());
  }

  const html: string[] = [];
  let paragraphLines: string[] = [];
  let codeFence: string | null = null;
  let codeLines: string[] = [];

  const flushParagraph = () => {
    if (!paragraphLines.length) {
      return;
    }

    html.push(`<p>${renderInline(paragraphLines.join(" "))}</p>`);
    paragraphLines = [];
  };

  const flushCode = () => {
    if (codeFence === null) {
      return;
    }

    html.push(
      `<pre><code${codeFence ? ` class="language-${escapeHtml(codeFence)}"` : ""}>${escapeHtml(codeLines.join("\n"))}</code></pre>`,
    );
    codeFence = null;
    codeLines = [];
  };

  for (const rawLine of lines) {
    const trimmedLine = rawLine.trimStart();

    if (codeFence !== null) {
      if (trimmedLine.startsWith("```")) {
        flushCode();
      } else {
        codeLines.push(trimmedLine);
      }

      continue;
    }

    if (trimmedLine.startsWith("```")) {
      flushParagraph();
      codeFence = trimmedLine.slice(3).trim() || "";
      continue;
    }

    if (!trimmedLine) {
      flushParagraph();
      continue;
    }

    paragraphLines.push(trimmedLine);
  }

  flushParagraph();
  flushCode();

  return html.join("");
}

function normalizeNewlines(value: string): string {
  return value.replace(/\r\n?/g, "\n");
}

function renderInline(value: string): string {
  let output = escapeHtml(value);

  output = output.replace(/\[(.+?)\]\((.+?)\)/g, (_, text: string, href: string) => {
    return `<a href="${escapeAttribute(href)}">${text}</a>`;
  });
  output = output.replace(/`([^`]+)`/g, "<code>$1</code>");
  output = output.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  output = output.replace(/\*(.+?)\*/g, "<em>$1</em>");
  output = output.replace(/~~(.+?)~~/g, "<del>$1</del>");

  return output;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttribute(value: string): string {
  return escapeHtml(value).replace(/`/g, "&#96;");
}

export function stripMarkdown(markdown: string): string {
  return normalizeNewlines(markdown)
    .replace(/^\s*---[\s\S]*?---\s*/, "")
    .replace(/^(#{1,6})\s+/gm, "")
    .replace(/(\*\*|__|`|~~)/g, "")
    .replace(/!\[(.*?)\]\((.*?)\)/g, "$1")
    .replace(/\[(.*?)\]\((.*?)\)/g, "$1")
    .replace(/^[-*+]\s+/gm, "")
    .replace(/^\d+\.\s+/gm, "")
    .replace(/\n{2,}/g, " ")
    .trim();
}

export type MarkdownSectionKey =
  | "concept"
  | "visual"
  | "code"
  | "interview"
  | "practice"
  | "pitfalls";

export interface MarkdownSection {
  html: string;
  markdown: string;
}

export type MarkdownSections = Record<MarkdownSectionKey, MarkdownSection>;

function createEmptyMarkdownSection(): MarkdownSection {
  return {
    html: "",
    markdown: "",
  };
}

export function createEmptyMarkdownSections(): MarkdownSections {
  const emptySection = createEmptyMarkdownSection();
  return {
    concept: { ...emptySection },
    visual: { ...emptySection },
    code: { ...emptySection },
    interview: { ...emptySection },
    practice: { ...emptySection },
    pitfalls: { ...emptySection },
  };
}

export function isMarkdownSectionTag(value: string): value is MarkdownSectionKey {
  return ["concept", "visual", "code", "interview", "practice", "pitfalls"].includes(value);
}
