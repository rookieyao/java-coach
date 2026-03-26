import { z } from "zod";

import { CONTENT_VAULT_ROOT, FIRST_RELEASE_MODULE_ORDER } from "@/lib/content/content-config";
import { isPathWithinVaultRoot, normalizeVaultPath } from "@/lib/utils/paths";
import { isSlug } from "@/lib/utils/slug";
import type { CourseManifest } from "@/lib/types/course";

const lessonSchema = z.object({
  slug: z.string().min(1).refine(isSlug, "Lesson slug must be kebab-case"),
  title: z.string().min(1),
  sourcePath: z
    .string()
    .min(1)
    .refine((value) => pathLooksAbsoluteWindows(value), "sourcePath must be an absolute Windows path")
    .refine((value) => isPathWithinVaultRoot(value), "sourcePath must live under the configured vault root"),
});

const moduleSchema = z.object({
  slug: z.string().min(1).refine(isSlug, "Module slug must be kebab-case"),
  title: z.string().min(1),
  lessons: z.array(lessonSchema).min(1),
});

export const courseManifestSchema = z
  .object({
    modules: z.array(moduleSchema).min(FIRST_RELEASE_MODULE_ORDER.length),
  })
  .superRefine((manifest, ctx) => {
    if (manifest.modules.length !== FIRST_RELEASE_MODULE_ORDER.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Expected ${FIRST_RELEASE_MODULE_ORDER.length} modules`,
        path: ["modules"],
      });
    }

    manifest.modules.forEach((module, index) => {
      const expectedSlug = FIRST_RELEASE_MODULE_ORDER[index];

      if (module.slug !== expectedSlug) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Expected module ${index + 1} to be ${expectedSlug}`,
          path: ["modules", index, "slug"],
        });
      }

      const lessonSlugs = module.lessons.map((lesson) => lesson.slug);
      const uniqueLessonSlugs = new Set(lessonSlugs);

      if (uniqueLessonSlugs.size !== lessonSlugs.length) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Module ${module.slug} contains duplicate lessons`,
          path: ["modules", index, "lessons"],
        });
      }

      module.lessons.forEach((lesson, lessonIndex) => {
        if (!normalizeVaultPath(lesson.sourcePath).startsWith(normalizeVaultPath(CONTENT_VAULT_ROOT))) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Lesson ${lesson.slug} must stay within the vault root`,
            path: ["modules", index, "lessons", lessonIndex, "sourcePath"],
          });
        }
      });
    });
  });

export function parseCourseManifest(input: unknown): CourseManifest {
  return courseManifestSchema.parse(input);
}

function pathLooksAbsoluteWindows(value: string): boolean {
  return /^[a-zA-Z]:[\\/]/.test(value);
}
