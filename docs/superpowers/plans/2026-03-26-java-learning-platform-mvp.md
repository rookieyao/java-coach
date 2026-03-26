# Java Learning Platform MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local-first web application that turns curated Obsidian Java notes into a visual learning map, guided lesson pages, quizzes, and persistent learning progress.

**Architecture:** Use a Next.js App Router application so the server runtime can read local Markdown files directly from `D:\obsidian-workspace` while the client renders an interactive roadmap and lesson experience. Keep content ingestion deterministic through a checked-in course manifest, normalize note data on the server, and persist progress in a local SQLite database accessed through a small repository layer.

**Tech Stack:** Next.js, React, TypeScript, Tailwind CSS, Vitest, React Testing Library, Playwright, better-sqlite3, gray-matter, remark/rehype, zod

---

## Planned File Structure

### Create

- `package.json`
- `tsconfig.json`
- `next.config.ts`
- `postcss.config.js`
- `tailwind.config.ts`
- `.gitignore`
- `.eslintrc.json`
- `.prettierrc`
- `src/app/layout.tsx`
- `src/app/globals.css`
- `src/app/page.tsx`
- `src/app/learn/[moduleSlug]/[lessonSlug]/page.tsx`
- `src/app/review/page.tsx`
- `src/components/layout/app-shell.tsx`
- `src/components/home/hero.tsx`
- `src/components/home/progress-overview.tsx`
- `src/components/map/learning-map.tsx`
- `src/components/map/module-card.tsx`
- `src/components/lesson/lesson-layout.tsx`
- `src/components/lesson/lesson-section-nav.tsx`
- `src/components/lesson/code-example.tsx`
- `src/components/lesson/quiz-card.tsx`
- `src/components/review/review-list.tsx`
- `src/lib/content/content-config.ts`
- `src/lib/content/content-schema.ts`
- `src/lib/content/obsidian-loader.ts`
- `src/lib/content/lesson-builder.ts`
- `src/lib/content/markdown.ts`
- `src/lib/progress/db.ts`
- `src/lib/progress/progress-repository.ts`
- `src/lib/progress/progress-service.ts`
- `src/lib/queries/home-query.ts`
- `src/lib/queries/lesson-query.ts`
- `src/lib/queries/review-query.ts`
- `src/lib/types/course.ts`
- `src/lib/types/progress.ts`
- `src/lib/utils/slug.ts`
- `src/lib/utils/paths.ts`
- `src/server/actions/progress-actions.ts`
- `data/course-manifest.ts`
- `data/quizzes.ts`
- `data/seed-progress.json`
- `scripts/init-db.mjs`
- `scripts/verify-content.mjs`
- `tests/content/content-schema.test.ts`
- `tests/content/lesson-builder.test.ts`
- `tests/progress/progress-repository.test.ts`
- `tests/app/home-page.test.tsx`
- `tests/app/lesson-page.test.tsx`
- `tests/app/review-page.test.tsx`
- `tests/e2e/app.spec.ts`
- `playwright.config.ts`
- `vitest.config.ts`
- `vitest.setup.ts`

### Modify

- `docs/superpowers/specs/2026-03-26-java-learning-platform-mvp-design.md`
  - only if implementation reveals a design mismatch that must be corrected before coding further

## Assumptions Locked In

- The app runs locally during MVP and can read `D:\obsidian-workspace` directly.
- The first release only exposes the five highest-value modules:
  - Collections
  - Concurrency / JUC
  - JVM
  - Spring
  - Database / Transactions
- Obsidian remains the source of truth for raw content.
- The repo stores a curated manifest and quiz definitions, not generated lesson prose.
- SQLite lives in the project directory for local persistence.

### Task 1: Scaffold the App and Tooling Baseline

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `postcss.config.js`
- Create: `tailwind.config.ts`
- Create: `.gitignore`
- Create: `.eslintrc.json`
- Create: `.prettierrc`
- Create: `src/app/layout.tsx`
- Create: `src/app/globals.css`
- Create: `src/app/page.tsx`
- Test: `tests/app/home-page.test.tsx`

- [ ] **Step 1: Write the failing home-page smoke test**

```tsx
import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";

describe("HomePage", () => {
  it("renders the Java learning platform headline", async () => {
    render(await HomePage());

    expect(
      screen.getByRole("heading", { name: /java learning path/i }),
    ).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- tests/app/home-page.test.tsx`
Expected: FAIL with module resolution or missing file errors because the app scaffold does not exist yet.

- [ ] **Step 3: Create the initial project scaffold and root page**

```json
{
  "name": "java-learning-platform",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "db:init": "node scripts/init-db.mjs",
    "content:verify": "node scripts/verify-content.mjs"
  },
  "dependencies": {
    "better-sqlite3": "^11.7.0",
    "gray-matter": "^4.0.3",
    "next": "^15.2.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "rehype-slug": "^6.0.0",
    "rehype-stringify": "^10.0.1",
    "remark-gfm": "^4.0.1",
    "remark-parse": "^11.0.0",
    "remark-rehype": "^11.1.2",
    "unified": "^11.0.5",
    "zod": "^3.24.2"
  },
  "devDependencies": {
    "@playwright/test": "^1.52.0",
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.2.0",
    "@types/node": "^22.13.10",
    "@types/react": "^19.0.10",
    "@types/react-dom": "^19.0.4",
    "autoprefixer": "^10.4.20",
    "eslint": "^9.22.0",
    "eslint-config-next": "^15.2.0",
    "jsdom": "^26.0.0",
    "postcss": "^8.5.3",
    "tailwindcss": "^3.4.17",
    "typescript": "^5.8.2",
    "vitest": "^3.0.8"
  }
}
```

```tsx
// src/app/layout.tsx
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Java Learning Path",
  description: "A local-first Java learning platform backed by Obsidian notes.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
```

```tsx
// src/app/page.tsx
export default async function HomePage() {
  return (
    <main>
      <h1>Java Learning Path</h1>
      <p>Progressive lessons for JVM, concurrency, Spring, and more.</p>
    </main>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- tests/app/home-page.test.tsx`
Expected: PASS with 1 passing test.

- [ ] **Step 5: Commit**

```bash
git add package.json tsconfig.json next.config.ts postcss.config.js tailwind.config.ts .gitignore .eslintrc.json .prettierrc src/app/layout.tsx src/app/globals.css src/app/page.tsx tests/app/home-page.test.tsx vitest.config.ts vitest.setup.ts
git commit -m "chore: scaffold next app baseline"
```

### Task 2: Build the Curated Course Manifest and Content Validation

**Files:**
- Create: `src/lib/content/content-schema.ts`
- Create: `src/lib/content/content-config.ts`
- Create: `src/lib/types/course.ts`
- Create: `src/lib/utils/slug.ts`
- Create: `src/lib/utils/paths.ts`
- Create: `data/course-manifest.ts`
- Create: `scripts/verify-content.mjs`
- Test: `tests/content/content-schema.test.ts`

- [ ] **Step 1: Write the failing manifest validation test**

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- tests/content/content-schema.test.ts`
Expected: FAIL with missing manifest or parser errors.

- [ ] **Step 3: Define the content types, parser, and first-release manifest**

```ts
// src/lib/types/course.ts
export type LessonSectionKey =
  | "concept"
  | "visual"
  | "code"
  | "interview"
  | "practice"
  | "pitfalls";

export interface CourseLesson {
  slug: string;
  title: string;
  sourcePath: string;
  summary: string;
  sections: Partial<Record<LessonSectionKey, string>>;
  quizId: string;
}

export interface CourseModule {
  slug: string;
  title: string;
  description: string;
  order: number;
  lessons: CourseLesson[];
}

export interface CourseManifest {
  modules: CourseModule[];
}
```

```ts
// src/lib/content/content-schema.ts
import { z } from "zod";

const lessonSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  sourcePath: z.string().min(1),
  summary: z.string().min(1),
  sections: z.record(z.string(), z.string()),
  quizId: z.string().min(1),
});

const moduleSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  order: z.number().int().nonnegative(),
  lessons: z.array(lessonSchema).min(1),
});

const courseManifestSchema = z.object({
  modules: z.array(moduleSchema).min(1),
});

export function parseCourseManifest(input: unknown) {
  return courseManifestSchema.parse(input);
}
```

```ts
// data/course-manifest.ts
export const courseManifest = {
  modules: [
    {
      slug: "collections",
      title: "Collections",
      description: "High-value collection internals and concurrent variants.",
      order: 0,
      lessons: [
        {
          slug: "hashmap-internals",
          title: "HashMap Internals",
          sourcePath:
            "D:\\obsidian-workspace\\10_Projects\\14_java-knowledge\\003-面试准备知识库.md",
          summary: "Buckets, resize, collisions, and interview framing.",
          sections: {
            concept: "HashMap fundamentals",
            visual: "Bucket and resize flow",
            code: "put/get example",
            interview: "Why HashMap is not thread-safe",
            practice: "Pre-sizing and common misuse",
            pitfalls: "Infinite resize loop in old JDKs",
          },
          quizId: "quiz-hashmap-internals",
        },
      ],
    },
    {
      slug: "concurrency-juc",
      title: "Concurrency / JUC",
      description: "Locks, AQS, thread pools, and ThreadLocal.",
      order: 1,
      lessons: [
        {
          slug: "aqs-core",
          title: "AQS Core Mechanics",
          sourcePath:
            "D:\\obsidian-workspace\\10_Projects\\14_java-knowledge\\14_02极客时间-文章\\AQS 万字图文全面解析.md",
          summary: "State, queueing, acquire/release, and lock foundations.",
          sections: {
            concept: "AQS state model",
            visual: "Synchronizer queue transitions",
            code: "Minimal custom synchronizer",
            interview: "How ReentrantLock builds on AQS",
            practice: "When to use built-in synchronizers",
            pitfalls: "State handling and fairness confusion",
          },
          quizId: "quiz-aqs-core",
        },
      ],
    },
    {
      slug: "jvm",
      title: "JVM",
      description: "Memory, GC, and troubleshooting.",
      order: 2,
      lessons: [],
    },
    {
      slug: "spring",
      title: "Spring",
      description: "Container lifecycle, circular dependency, MVC, and bootstrapping.",
      order: 3,
      lessons: [],
    },
    {
      slug: "database-transactions",
      title: "Database / Transactions",
      description: "Indexes, isolation, MVCC, and common transaction mistakes.",
      order: 4,
      lessons: [],
    },
  ],
} as const;
```

- [ ] **Step 4: Run test to verify it fails for incomplete module data, then complete the manifest**

Run: `npm run test -- tests/content/content-schema.test.ts`
Expected: FAIL because the `jvm`, `spring`, and `database-transactions` modules have zero lessons.

- [ ] **Step 5: Fill the remaining first-release modules so validation passes**

```ts
// Replace the incomplete manifest entries in data/course-manifest.ts with concrete lessons:
{
  slug: "concurrency-juc",
  title: "Concurrency / JUC",
  description: "Locks, AQS, thread pools, and ThreadLocal.",
  order: 1,
  lessons: [
    {
      slug: "aqs-core",
      title: "AQS Core Mechanics",
      sourcePath:
        "D:\\obsidian-workspace\\10_Projects\\14_java-knowledge\\14_02极客时间-文章\\AQS 万字图文全面解析.md",
      summary: "State, queueing, acquire/release, and lock foundations.",
      sections: {
        concept: "AQS state model",
        visual: "Synchronizer queue transitions",
        code: "Minimal custom synchronizer",
        interview: "How ReentrantLock builds on AQS",
        practice: "When to use built-in synchronizers",
        pitfalls: "State handling and fairness confusion",
      },
      quizId: "quiz-aqs-core",
    },
    {
      slug: "thread-pool-principles",
      title: "Thread Pool Principles",
      sourcePath:
        "D:\\obsidian-workspace\\10_Projects\\14_java-knowledge\\14_02极客时间-文章\\全面了解 JDK 线程池实现原理.md",
      summary: "Lifecycle, queues, sizing, and rejection policies.",
      sections: {
        concept: "ThreadPoolExecutor execution model",
        visual: "Core threads, queue, max threads, rejection",
        code: "Bounded ThreadPoolExecutor configuration",
        interview: "How thread pool parameters interact",
        practice: "Sizing for IO-heavy web services",
        pitfalls: "Unbounded queue and hidden latency",
      },
      quizId: "quiz-thread-pool-principles",
    },
    {
      slug: "threadlocal-pitfalls",
      title: "ThreadLocal Pitfalls",
      sourcePath:
        "D:\\obsidian-workspace\\10_Projects\\14_java-knowledge\\14_02极客时间-文章\\Java中的ThreadLocal.md",
      summary: "Lifecycle, leak risks, and request-scoped usage.",
      sections: {
        concept: "How ThreadLocal stores values",
        visual: "ThreadLocalMap key-value relationship",
        code: "try/finally cleanup example",
        interview: "Why ThreadLocal leaks in thread pools",
        practice: "Trace IDs and request context",
        pitfalls: "Forgetting remove() in pooled threads",
      },
      quizId: "quiz-threadlocal-pitfalls",
    },
  ],
},
{
  slug: "jvm",
  title: "JVM",
  description: "Memory, GC, and troubleshooting.",
  order: 2,
  lessons: [
    {
      slug: "jvm-memory-model",
      title: "JVM Memory Model",
      sourcePath:
        "D:\\obsidian-workspace\\10_Projects\\14_java-knowledge\\14_05ouput\\java技术点canvas图\\JVM内存模型详解.md",
      summary: "Heap, stack, method area, and object allocation paths.",
      sections: {
        concept: "JVM runtime memory areas",
        visual: "Heap, stack, and metaspace map",
        code: "Object allocation sample",
        interview: "Explain stack overflow vs OOM",
        practice: "How memory regions affect tuning",
        pitfalls: "Confusing JMM with runtime memory layout",
      },
      quizId: "quiz-jvm-memory-model",
    },
    {
      slug: "gc-collectors",
      title: "GC Collectors",
      sourcePath:
        "D:\\obsidian-workspace\\10_Projects\\14_java-knowledge\\14_02极客时间-文章\\JVM 垃圾收集器.md",
      summary: "Collector families, trade-offs, and tuning intuition.",
      sections: {
        concept: "Serial, Parallel, CMS, G1, and ZGC",
        visual: "Young and old generation collection flow",
        code: "GC logging parameter example",
        interview: "How to choose a collector",
        practice: "Latency vs throughput trade-offs",
        pitfalls: "Collector selection without workload context",
      },
      quizId: "quiz-gc-collectors",
    },
    {
      slug: "jvm-troubleshooting",
      title: "JVM Troubleshooting",
      sourcePath:
        "D:\\obsidian-workspace\\10_Projects\\14_java-knowledge\\14_04ai-相关的回答\\JVM 性能排查指南：内存泄漏与 CPU 飙高.md",
      summary: "A pragmatic JVM incident entry path for memory and CPU issues.",
      sections: {
        concept: "Heap, GC, and thread troubleshooting flow",
        visual: "Diagnosis decision tree",
        code: "jcmd and jstack command set",
        interview: "How you investigate memory leak vs high CPU",
        practice: "Arthas, MAT, and dump usage",
        pitfalls: "Collecting evidence too late",
      },
      quizId: "quiz-jvm-troubleshooting",
    },
  ],
},
{
  slug: "spring",
  title: "Spring",
  description: "Container lifecycle, circular dependency, MVC, and bootstrapping.",
  order: 3,
  lessons: [
    {
      slug: "bean-lifecycle",
      title: "Bean Lifecycle",
      sourcePath:
        "D:\\obsidian-workspace\\10_Projects\\14_java-knowledge\\14_05ouput\\java技术点canvas图\\Spring中Bean的生命周期详解.md",
      summary: "Bean creation, initialization, post-processors, and destruction.",
      sections: {
        concept: "The full bean lifecycle",
        visual: "Lifecycle stage diagram",
        code: "BeanPostProcessor example",
        interview: "Describe bean initialization order",
        practice: "Initialization hooks in real services",
        pitfalls: "Confusing instantiation with initialization",
      },
      quizId: "quiz-bean-lifecycle",
    },
    {
      slug: "circular-dependency",
      title: "Circular Dependency",
      sourcePath:
        "D:\\obsidian-workspace\\10_Projects\\14_java-knowledge\\14_02极客时间-文章\\Spring 循环依赖及解决方式.md",
      summary: "Singleton exposure,三级缓存, and where it breaks down.",
      sections: {
        concept: "How Spring resolves common circular dependencies",
        visual: "Singleton caches and early reference flow",
        code: "Setter injection example",
        interview: "Why constructor cycles fail",
        practice: "Refactoring coupled service graphs",
        pitfalls: "Assuming every circular dependency is resolvable",
      },
      quizId: "quiz-circular-dependency",
    },
    {
      slug: "boot-auto-configuration",
      title: "Boot Auto Configuration",
      sourcePath:
        "D:\\obsidian-workspace\\10_Projects\\14_java-knowledge\\14_05ouput\\java技术点canvas图\\SpringBoot自动装配原理详解.md",
      summary: "Auto-configuration imports, conditions, and override points.",
      sections: {
        concept: "How auto-configuration is discovered and applied",
        visual: "Boot startup and condition evaluation flow",
        code: "@ConditionalOnClass example",
        interview: "How Boot decides to create beans",
        practice: "Custom starter design",
        pitfalls: "Debugging hidden conditional branches",
      },
      quizId: "quiz-boot-auto-configuration",
    },
  ],
},
{
  slug: "database-transactions",
  title: "Database / Transactions",
  description: "Indexes, isolation, MVCC, and common transaction mistakes.",
  order: 4,
  lessons: [
    {
      slug: "mysql-indexes",
      title: "MySQL Indexes",
      sourcePath:
        "D:\\obsidian-workspace\\10_Projects\\14_java-knowledge\\14_02极客时间-文章\\彻底理解 MySQL 的索引机制.md",
      summary: "B+ trees, covering indexes, and why indexes fail silently.",
      sections: {
        concept: "Primary, secondary, and covering indexes",
        visual: "B+ tree lookup path",
        code: "EXPLAIN example",
        interview: "Why MySQL prefers B+ trees",
        practice: "Indexing an order table",
        pitfalls: "Leftmost prefix misunderstandings",
      },
      quizId: "quiz-mysql-indexes",
    },
    {
      slug: "transaction-isolation",
      title: "Transaction Isolation",
      sourcePath:
        "D:\\obsidian-workspace\\10_Projects\\14_java-knowledge\\14_02极客时间-文章\\MySQL事务_事务隔离级别详解.md",
      summary: "Read phenomena, isolation levels, and lock trade-offs.",
      sections: {
        concept: "Read uncommitted through serializable",
        visual: "Dirty read, non-repeatable read, phantom read map",
        code: "Transaction isolation SQL sample",
        interview: "Default isolation level in InnoDB",
        practice: "Choosing isolation for business flows",
        pitfalls: "Using serializable without throughput awareness",
      },
      quizId: "quiz-transaction-isolation",
    },
    {
      slug: "mvcc",
      title: "MVCC",
      sourcePath:
        "D:\\obsidian-workspace\\10_Projects\\14_java-knowledge\\14_02极客时间-文章\\MySQL中的事务和MVCC.md",
      summary: "Undo logs, read views, and snapshot semantics.",
      sections: {
        concept: "Version chains and read views",
        visual: "Undo log timeline",
        code: "Repeatable read query example",
        interview: "How MVCC avoids reader-writer blocking",
        practice: "Investigating stale reads",
        pitfalls: "Mixing lock-based reads with snapshot reads",
      },
      quizId: "quiz-mvcc",
    },
  ],
}
```

- [ ] **Step 6: Run test to verify it passes**

Run: `npm run test -- tests/content/content-schema.test.ts`
Expected: PASS with the full five-module manifest parsed successfully.

- [ ] **Step 7: Commit**

```bash
git add src/lib/content/content-schema.ts src/lib/content/content-config.ts src/lib/types/course.ts src/lib/utils/slug.ts src/lib/utils/paths.ts data/course-manifest.ts scripts/verify-content.mjs tests/content/content-schema.test.ts
git commit -m "feat: add curated course manifest and validation"
```

### Task 3: Load Obsidian Markdown and Build Normalized Lesson Data

**Files:**
- Create: `src/lib/content/obsidian-loader.ts`
- Create: `src/lib/content/lesson-builder.ts`
- Create: `src/lib/content/markdown.ts`
- Test: `tests/content/lesson-builder.test.ts`

- [ ] **Step 1: Write the failing lesson builder test**

```ts
import { describe, expect, it } from "vitest";
import { buildLessonViewModel } from "@/lib/content/lesson-builder";
import { courseManifest } from "@/data/course-manifest";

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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- tests/content/lesson-builder.test.ts`
Expected: FAIL because the loader and builder do not exist.

- [ ] **Step 3: Implement the filesystem loader and lesson normalizer**

```ts
// src/lib/content/obsidian-loader.ts
import { readFile } from "node:fs/promises";

export async function loadObsidianMarkdown(sourcePath: string) {
  const raw = await readFile(sourcePath, "utf8");
  return raw.replace(/\r\n/g, "\n");
}
```

```ts
// src/lib/content/lesson-builder.ts
import { renderMarkdownSection } from "@/lib/content/markdown";
import type { CourseLesson, CourseModule } from "@/lib/types/course";
import { loadObsidianMarkdown } from "@/lib/content/obsidian-loader";

export async function buildLessonViewModel(
  module: CourseModule,
  lesson: CourseLesson,
) {
  const sourceMarkdown = await loadObsidianMarkdown(lesson.sourcePath);

  return {
    moduleSlug: module.slug,
    lessonSlug: lesson.slug,
    title: lesson.title,
    summary: lesson.summary,
    sourceMarkdown,
    sections: {
      concept: await renderMarkdownSection(
        `## ${lesson.title}\n\n${lesson.sections.concept ?? ""}\n\n${sourceMarkdown}`,
      ),
      visual: await renderMarkdownSection(lesson.sections.visual ?? ""),
      code: await renderMarkdownSection(lesson.sections.code ?? ""),
      interview: await renderMarkdownSection(lesson.sections.interview ?? ""),
      practice: await renderMarkdownSection(lesson.sections.practice ?? ""),
      pitfalls: await renderMarkdownSection(lesson.sections.pitfalls ?? ""),
    },
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- tests/content/lesson-builder.test.ts`
Expected: PASS with rendered lesson HTML sections.

- [ ] **Step 5: Commit**

```bash
git add src/lib/content/obsidian-loader.ts src/lib/content/lesson-builder.ts src/lib/content/markdown.ts tests/content/lesson-builder.test.ts
git commit -m "feat: load obsidian markdown and normalize lesson data"
```

### Task 4: Add Local Progress Persistence and Review State

**Files:**
- Create: `src/lib/types/progress.ts`
- Create: `src/lib/progress/db.ts`
- Create: `src/lib/progress/progress-repository.ts`
- Create: `src/lib/progress/progress-service.ts`
- Create: `scripts/init-db.mjs`
- Create: `data/seed-progress.json`
- Test: `tests/progress/progress-repository.test.ts`

- [ ] **Step 1: Write the failing progress repository test**

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- tests/progress/progress-repository.test.ts`
Expected: FAIL because the SQLite repository does not exist yet.

- [ ] **Step 3: Implement the SQLite repository and schema initialization**

```ts
// src/lib/progress/progress-repository.ts
import Database from "better-sqlite3";

export interface ProgressRecordInput {
  lessonSlug: string;
  moduleSlug: string;
  completed: boolean;
  quizScore: number | null;
  wrongQuestionIds: string[];
  updatedAt: string;
}

export function createProgressRepository(filename: string) {
  const db = new Database(filename);

  db.exec(`
    CREATE TABLE IF NOT EXISTS lesson_progress (
      lesson_slug TEXT PRIMARY KEY,
      module_slug TEXT NOT NULL,
      completed INTEGER NOT NULL,
      quiz_score INTEGER,
      wrong_question_ids TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  return {
    saveLessonProgress(input: ProgressRecordInput) {
      db.prepare(`
        INSERT INTO lesson_progress (
          lesson_slug,
          module_slug,
          completed,
          quiz_score,
          wrong_question_ids,
          updated_at
        ) VALUES (
          @lessonSlug,
          @moduleSlug,
          @completed,
          @quizScore,
          @wrongQuestionIds,
          @updatedAt
        )
        ON CONFLICT(lesson_slug) DO UPDATE SET
          module_slug = excluded.module_slug,
          completed = excluded.completed,
          quiz_score = excluded.quiz_score,
          wrong_question_ids = excluded.wrong_question_ids,
          updated_at = excluded.updated_at;
      `).run({
        ...input,
        completed: input.completed ? 1 : 0,
        wrongQuestionIds: JSON.stringify(input.wrongQuestionIds),
      });
    },
    getLessonProgress(lessonSlug: string) {
      const row = db
        .prepare(`SELECT * FROM lesson_progress WHERE lesson_slug = ?`)
        .get(lessonSlug) as
        | {
            lesson_slug: string;
            module_slug: string;
            completed: number;
            quiz_score: number | null;
            wrong_question_ids: string;
            updated_at: string;
          }
        | undefined;

      if (!row) return null;

      return {
        lessonSlug: row.lesson_slug,
        moduleSlug: row.module_slug,
        completed: row.completed === 1,
        quizScore: row.quiz_score,
        wrongQuestionIds: JSON.parse(row.wrong_question_ids) as string[],
        updatedAt: row.updated_at,
      };
    },
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- tests/progress/progress-repository.test.ts`
Expected: PASS with one passing repository test.

- [ ] **Step 5: Commit**

```bash
git add src/lib/types/progress.ts src/lib/progress/db.ts src/lib/progress/progress-repository.ts src/lib/progress/progress-service.ts scripts/init-db.mjs data/seed-progress.json tests/progress/progress-repository.test.ts
git commit -m "feat: add local progress persistence"
```

### Task 5: Build the Home Page and Visual Learning Map

**Files:**
- Create: `src/components/layout/app-shell.tsx`
- Create: `src/components/home/hero.tsx`
- Create: `src/components/home/progress-overview.tsx`
- Create: `src/components/map/learning-map.tsx`
- Create: `src/components/map/module-card.tsx`
- Create: `src/lib/queries/home-query.ts`
- Modify: `src/app/page.tsx`
- Test: `tests/app/home-page.test.tsx`
- Test: `tests/e2e/app.spec.ts`

- [ ] **Step 1: Extend the failing home-page test to cover modules and progress**

```tsx
import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";

describe("HomePage", () => {
  it("renders the roadmap and progress overview", async () => {
    render(await HomePage());

    expect(
      screen.getByRole("heading", { name: /java learning path/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/concurrency \/ juc/i)).toBeInTheDocument();
    expect(screen.getByText(/current progress/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- tests/app/home-page.test.tsx`
Expected: FAIL because the page still renders only a placeholder heading.

- [ ] **Step 3: Implement the home query and roadmap UI**

```tsx
// src/app/page.tsx
import { AppShell } from "@/components/layout/app-shell";
import { Hero } from "@/components/home/hero";
import { ProgressOverview } from "@/components/home/progress-overview";
import { LearningMap } from "@/components/map/learning-map";
import { getHomePageData } from "@/lib/queries/home-query";

export default async function HomePage() {
  const data = await getHomePageData();

  return (
    <AppShell>
      <Hero nextLesson={data.nextLesson} />
      <ProgressOverview progress={data.progress} />
      <LearningMap modules={data.modules} />
    </AppShell>
  );
}
```

```tsx
// src/components/home/hero.tsx
export function Hero({ nextLesson }: { nextLesson: { title: string } | null }) {
  return (
    <section>
      <h1>Java Learning Path</h1>
      <p>Structured lessons for collections, concurrency, JVM, Spring, and SQL.</p>
      <p>Next recommended lesson: {nextLesson?.title ?? "Start with HashMap Internals"}</p>
    </section>
  );
}
```

- [ ] **Step 4: Run unit test to verify it passes**

Run: `npm run test -- tests/app/home-page.test.tsx`
Expected: PASS with the roadmap and progress assertions.

- [ ] **Step 5: Add an end-to-end smoke test for the home route**

```ts
import { test, expect } from "@playwright/test";

test("home page shows the Java roadmap", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Java Learning Path" }),
  ).toBeVisible();
  await expect(page.getByText("Concurrency / JUC")).toBeVisible();
});
```

- [ ] **Step 6: Run end-to-end test to verify it passes**

Run: `npm run test:e2e -- tests/e2e/app.spec.ts`
Expected: PASS against the local dev server.

- [ ] **Step 7: Commit**

```bash
git add src/components/layout/app-shell.tsx src/components/home/hero.tsx src/components/home/progress-overview.tsx src/components/map/learning-map.tsx src/components/map/module-card.tsx src/lib/queries/home-query.ts src/app/page.tsx tests/app/home-page.test.tsx tests/e2e/app.spec.ts playwright.config.ts
git commit -m "feat: add home page and visual learning map"
```

### Task 6: Build the Lesson Page, Quiz Flow, and Progress Updates

**Files:**
- Create: `src/app/learn/[moduleSlug]/[lessonSlug]/page.tsx`
- Create: `src/components/lesson/lesson-layout.tsx`
- Create: `src/components/lesson/lesson-section-nav.tsx`
- Create: `src/components/lesson/code-example.tsx`
- Create: `src/components/lesson/quiz-card.tsx`
- Create: `src/lib/queries/lesson-query.ts`
- Create: `src/server/actions/progress-actions.ts`
- Create: `data/quizzes.ts`
- Test: `tests/app/lesson-page.test.tsx`

- [ ] **Step 1: Write the failing lesson-page test**

```tsx
import { render, screen } from "@testing-library/react";
import LessonPage from "@/app/learn/[moduleSlug]/[lessonSlug]/page";

describe("LessonPage", () => {
  it("renders the required lesson sections", async () => {
    const element = await LessonPage({
      params: Promise.resolve({
        moduleSlug: "concurrency-juc",
        lessonSlug: "aqs-core",
      }),
    });

    render(element);

    expect(screen.getByText(/core concept/i)).toBeInTheDocument();
    expect(screen.getByText(/interview perspective/i)).toBeInTheDocument();
    expect(screen.getByText(/common pitfalls/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /submit quiz/i })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- tests/app/lesson-page.test.tsx`
Expected: FAIL because the lesson route and components do not exist.

- [ ] **Step 3: Implement the lesson route and quiz UI**

```tsx
// src/app/learn/[moduleSlug]/[lessonSlug]/page.tsx
import { LessonLayout } from "@/components/lesson/lesson-layout";
import { getLessonPageData } from "@/lib/queries/lesson-query";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ moduleSlug: string; lessonSlug: string }>;
}) {
  const { moduleSlug, lessonSlug } = await params;
  const data = await getLessonPageData(moduleSlug, lessonSlug);

  return <LessonLayout lesson={data.lesson} quiz={data.quiz} />;
}
```

```tsx
// src/components/lesson/quiz-card.tsx
"use client";

import { useState } from "react";

export function QuizCard({
  question,
  onSubmit,
}: {
  question: { prompt: string; options: string[] };
  onSubmit: (answerIndex: number) => Promise<void>;
}) {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <section>
      <h2>Short Quiz</h2>
      <p>{question.prompt}</p>
      {question.options.map((option, index) => (
        <label key={option}>
          <input
            checked={selected === index}
            name="quiz"
            onChange={() => setSelected(index)}
            type="radio"
          />
          {option}
        </label>
      ))}
      <button disabled={selected === null} onClick={() => selected !== null && onSubmit(selected)}>
        Submit Quiz
      </button>
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- tests/app/lesson-page.test.tsx`
Expected: PASS with all required lesson sections rendered.

- [ ] **Step 5: Commit**

```bash
git add src/app/learn/[moduleSlug]/[lessonSlug]/page.tsx src/components/lesson/lesson-layout.tsx src/components/lesson/lesson-section-nav.tsx src/components/lesson/code-example.tsx src/components/lesson/quiz-card.tsx src/lib/queries/lesson-query.ts src/server/actions/progress-actions.ts data/quizzes.ts tests/app/lesson-page.test.tsx
git commit -m "feat: add lesson pages and quiz flow"
```

### Task 7: Add Review Page, Recommendation Logic, and Final Verification

**Files:**
- Create: `src/app/review/page.tsx`
- Create: `src/components/review/review-list.tsx`
- Create: `src/lib/queries/review-query.ts`
- Modify: `src/lib/queries/home-query.ts`
- Test: `tests/e2e/app.spec.ts`

- [ ] **Step 1: Write the failing review-page test**

```tsx
import { render, screen } from "@testing-library/react";
import ReviewPage from "@/app/review/page";

describe("ReviewPage", () => {
  it("shows lessons that need review", async () => {
    render(await ReviewPage());

    expect(screen.getByRole("heading", { name: /review queue/i })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- tests/app/review-page.test.tsx`
Expected: FAIL because the review route and component do not exist.

- [ ] **Step 3: Implement review data and recommendation logic**

```tsx
// src/app/review/page.tsx
import { ReviewList } from "@/components/review/review-list";
import { getReviewPageData } from "@/lib/queries/review-query";

export default async function ReviewPage() {
  const data = await getReviewPageData();

  return (
    <main>
      <h1>Review Queue</h1>
      <ReviewList items={data.items} />
    </main>
  );
}
```

```ts
// src/lib/queries/review-query.ts
import { getProgressService } from "@/lib/progress/progress-service";

export async function getReviewPageData() {
  const progressService = getProgressService();
  const items = progressService.getReviewItems();

  return { items };
}
```

- [ ] **Step 4: Run targeted tests to verify they pass**

Run: `npm run test -- tests/app/review-page.test.tsx tests/app/home-page.test.tsx tests/app/lesson-page.test.tsx`
Expected: PASS with all app route tests passing together.

- [ ] **Step 5: Run full verification**

Run: `npm run test`
Expected: PASS for all Vitest suites.

Run: `npm run test:e2e`
Expected: PASS for the home route and lesson-navigation smoke coverage.

Run: `npm run content:verify`
Expected: PASS with all configured Obsidian source paths readable and valid.

Run: `npm run build`
Expected: PASS with a production-ready local build.

- [ ] **Step 6: Commit**

```bash
git add src/app/review/page.tsx src/components/review/review-list.tsx src/lib/queries/review-query.ts src/lib/queries/home-query.ts tests/app/review-page.test.tsx tests/e2e/app.spec.ts
git commit -m "feat: add review queue and final recommendation flow"
```

## Spec Coverage Check

- Visual learning roadmap: covered by Task 5.
- Structured lesson pages with concept, visual, code, interview, practice, pitfalls, quiz: covered by Task 6.
- Local Obsidian content ingestion via curated manifest: covered by Tasks 2 and 3.
- Local progress persistence and review items: covered by Tasks 4 and 7.
- Responsive local-first web app baseline: covered by Task 1 and reinforced in Tasks 5 and 6.
- First-release module boundary: encoded in Task 2 manifest.

## Implementation Notes

- Keep the first manifest small. Do not expand beyond the approved five first-release modules while implementing this plan.
- The review page should derive from wrong answers and incomplete lessons only. Do not add spaced repetition scheduling in MVP.
- If direct source rendering produces noisy Markdown, extract only the approved lesson fragments in the manifest rather than exposing raw note dumps.
- If the filesystem path proves inconvenient on non-Windows environments later, move the Obsidian vault root into a single configuration constant without changing the lesson model.
