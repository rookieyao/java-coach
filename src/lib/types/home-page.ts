export interface HomePageModule {
  slug: string;
  title: string;
  label: string;
  lessonCount: number;
  completedLessons: number;
  nextLessonTitle: string | null;
  nextLessonHref: string;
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
