import type { LessonPageQuiz } from "@/lib/queries/lesson-query";

export const lessonQuizzes: LessonPageQuiz[] = [
  {
    moduleSlug: "concurrency-juc",
    lessonSlug: "aqs-core",
    title: "AQS Checkpoint Quiz",
    passingScore: 70,
    questions: [
      {
        id: "aqs-state",
        prompt: "What is the primary role of AQS state management?",
        correctOptionId: "b",
        explanation: "AQS coordinates acquisition and release by guarding a shared synchronization state.",
        options: [
          { id: "a", label: "A", text: "It stores thread-local variables for worker reuse." },
          { id: "b", label: "B", text: "It represents synchronization state used by acquire/release logic." },
          { id: "c", label: "C", text: "It serializes every thread into a single JVM-wide queue." },
        ],
      },
      {
        id: "aqs-queue",
        prompt: "Why does AQS keep a wait queue?",
        correctOptionId: "c",
        explanation: "The queue tracks contenders so the synchronizer can park and later resume blocked threads in order.",
        options: [
          { id: "a", label: "A", text: "To guarantee all locks become fair locks." },
          { id: "b", label: "B", text: "To cache thread stacks for reuse." },
          { id: "c", label: "C", text: "To manage blocked contenders and unpark them when synchronization state changes." },
        ],
      },
    ],
  },
];
