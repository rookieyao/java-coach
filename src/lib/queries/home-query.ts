import { courseManifest } from "@/data/course-manifest";
import { createProgressService } from "@/lib/progress/progress-service";
import { sortProgressReviewItems } from "@/lib/queries/review-order";
import type { HomePageData } from "@/lib/types/home-page";
import type { ProgressService } from "@/lib/progress/progress-service";
import type { ProgressReviewItem } from "@/lib/types/progress";

export async function getHomePageData(): Promise<HomePageData> {
  const progressService = createProgressService();

  try {
    const reviewItems = sortProgressReviewItems(progressService.getReviewItems())
      .filter((item) => hasCuratedLesson(item.moduleSlug, normalizeLessonSlug(item.lessonSlug)));

    const modules = courseManifest.modules.map((module) => {
      const lessonCount = module.lessons.length;
      let completedLessons = 0;
      const reviewItem = findModuleReviewItem(reviewItems, module.slug);
      let nextLessonSlug: string | null = getReviewLessonSlug(reviewItem, module.slug);
      let nextLessonTitle: string | null =
        nextLessonSlug === null ? null : getReviewLessonTitle(reviewItem, module.slug);

      for (const lesson of module.lessons) {
        const progress = getLessonProgressWithLegacyFallback(
          progressService,
          module.slug,
          lesson.slug,
        );

        if (progress?.completed) {
          completedLessons += 1;
          continue;
        }

        if (nextLessonSlug === null) {
          nextLessonSlug = lesson.slug;
          nextLessonTitle = lesson.title;
        }
      }

      if (nextLessonSlug === null && module.lessons.length > 0) {
        nextLessonSlug = module.lessons[0].slug;
      }

      return {
        slug: module.slug,
        title: module.title,
        label: formatModuleLabel(module.slug),
        lessonCount,
        completedLessons,
        nextLessonTitle,
        nextLessonHref: `/learn/${module.slug}/${nextLessonSlug ?? module.lessons[0]?.slug ?? ""}`,
      };
    });

    const totalLessons = modules.reduce((sum, module) => sum + module.lessonCount, 0);
    const completedLessons = modules.reduce(
      (sum, module) => sum + module.completedLessons,
      0,
    );
    const reviewCount = reviewItems.length;

    return {
      modules,
      progress: {
        moduleCount: modules.length,
        totalLessons,
        completedLessons,
        reviewCount,
        completionPercent:
          totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100),
      },
    };
  } finally {
    progressService.close();
  }
}

function formatModuleLabel(slug: string): string {
  return slug
    .split("-")
    .map((segment) => segment.toUpperCase() === "JUC" ? "JUC" : capitalize(segment))
    .join(" / ");
}

function capitalize(value: string): string {
  if (value.length === 0) {
    return value;
  }

  return value[0].toUpperCase() + value.slice(1);
}

function findModuleReviewItem(
  reviewItems: ProgressReviewItem[],
  moduleSlug: string,
): ProgressReviewItem | undefined {
  return reviewItems.find((item) => item.moduleSlug === moduleSlug);
}

function buildLessonProgressKey(moduleSlug: string, lessonSlug: string): string {
  return `${moduleSlug}::${lessonSlug}`;
}

function getLessonProgressWithLegacyFallback(
  progressService: Pick<ProgressService, "getLessonProgress">,
  moduleSlug: string,
  lessonSlug: string,
) {
  const compositeKey = buildLessonProgressKey(moduleSlug, lessonSlug);
  const progress = progressService.getLessonProgress(compositeKey);

  if (progress || lessonSlug === compositeKey) {
    return progress;
  }

  const legacyProgress = progressService.getLessonProgress(lessonSlug);

  if (legacyProgress?.moduleSlug !== moduleSlug) {
    return undefined;
  }

  return legacyProgress;
}

function getReviewLessonTitle(
  reviewItem: ProgressReviewItem | undefined,
  moduleSlug: string,
): string | null {
  if (!reviewItem) {
    return null;
  }

  const lessonSlug = normalizeLessonSlug(reviewItem.lessonSlug);
  const courseModule = courseManifest.modules.find((entry) => entry.slug === moduleSlug);
  const lesson = courseModule?.lessons.find((entry) => entry.slug === lessonSlug);

  return lesson?.title ?? capitalizeFallbackLabel(lessonSlug);
}

function getReviewLessonSlug(
  reviewItem: ProgressReviewItem | undefined,
  moduleSlug: string,
): string | null {
  if (!reviewItem) {
    return null;
  }

  const lessonSlug = normalizeLessonSlug(reviewItem.lessonSlug);
  const courseModule = courseManifest.modules.find((entry) => entry.slug === moduleSlug);
  const lesson = courseModule?.lessons.find((entry) => entry.slug === lessonSlug);

  return lesson?.slug ?? null;
}

function hasCuratedLesson(moduleSlug: string, lessonSlug: string): boolean {
  const courseModule = courseManifest.modules.find((entry) => entry.slug === moduleSlug);

  if (!courseModule) {
    return false;
  }

  return courseModule.lessons.some((entry) => entry.slug === lessonSlug);
}

function normalizeLessonSlug(value: string): string {
  const separatorIndex = value.indexOf("::");

  if (separatorIndex === -1) {
    return value;
  }

  return value.slice(separatorIndex + 2);
}

function capitalizeFallbackLabel(value: string): string {
  return value
    .split("-")
    .filter(Boolean)
    .map(capitalize)
    .join(" ");
}
