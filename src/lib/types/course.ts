export interface CourseLesson {
  slug: string;
  title: string;
  sourcePath: string;
}

export interface CourseModule {
  slug: string;
  title: string;
  lessons: CourseLesson[];
}

export interface CourseManifest {
  modules: CourseModule[];
}
