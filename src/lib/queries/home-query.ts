import { courseManifest } from "@/data/course-manifest";
import { createProgressService } from "@/lib/progress/progress-service";

export interface HomePageModule {
  slug: string;
  title: string;
  label: string;
  lessonCount: number;
  completedLessons: number;
  nextLessonTitle: string | null;
}

export interface HomePageProgressSummary {
  moduleCount: number;
  totalLessons: number;
  completedLessons: number;
  reviewCount: number;
  completionPercent: number;
}

export interface HomePageData {
  modules: HomePageModule[];
  progress: HomePageProgressSummary;
}

export async function getHomePageData(): Promise<HomePageData> {
  const progressService = createProgressService();

  try {
    const modules = courseManifest.modules.map((module) => {
      const lessonCount = module.lessons.length;
      let completedLessons = 0;
      let nextLessonTitle: string | null = null;

      for (const lesson of module.lessons) {
        const progress = progressService.getLessonProgress(lesson.slug);

        if (progress?.completed) {
          completedLessons += 1;
          continue;
        }

        if (nextLessonTitle === null) {
          nextLessonTitle = lesson.title;
        }
      }

      return {
        slug: module.slug,
        title: module.title,
        label: formatModuleLabel(module.slug),
        lessonCount,
        completedLessons,
        nextLessonTitle,
      };
    });

    const totalLessons = modules.reduce((sum, module) => sum + module.lessonCount, 0);
    const completedLessons = modules.reduce(
      (sum, module) => sum + module.completedLessons,
      0,
    );
    const reviewCount = progressService.getReviewItems().length;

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
