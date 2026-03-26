import type { ProgressRecordInput } from "../types/progress";

export const CREATE_PROGRESS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS lesson_progress (
    lesson_slug TEXT PRIMARY KEY,
    module_slug TEXT NOT NULL,
    completed INTEGER NOT NULL,
    quiz_score INTEGER,
    wrong_question_ids TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )
`;

export const UPSERT_PROGRESS_SQL = `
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
    updated_at = excluded.updated_at
`;

type ProgressUpsertParams = {
  lessonSlug: string;
  moduleSlug: string;
  completed: number;
  quizScore: number | null;
  wrongQuestionIds: string;
  updatedAt: string;
};

type ProgressSchemaDatabase = {
  exec(sql: string): unknown;
};

type ProgressSeedDatabase = {
  prepare(sql: string): {
    run(params: ProgressUpsertParams): unknown;
  };
  transaction(
    callback: (records: ProgressRecordInput[]) => void,
  ): (records: ProgressRecordInput[]) => void;
};

export function initializeProgressSchema(database: ProgressSchemaDatabase): void {
  database.exec(CREATE_PROGRESS_TABLE_SQL);
}

export function seedProgressRecords(
  database: ProgressSeedDatabase,
  records: ProgressRecordInput[],
): void {
  const upsertProgress = database.prepare(UPSERT_PROGRESS_SQL);
  const seedProgress = database.transaction((seedRecords) => {
    for (const record of seedRecords) {
      upsertProgress.run(toProgressUpsertParams(record));
    }
  });

  seedProgress(records);
}

export function toProgressUpsertParams(
  record: ProgressRecordInput,
): ProgressUpsertParams {
  return {
    lessonSlug: record.lessonSlug,
    moduleSlug: record.moduleSlug,
    completed: record.completed ? 1 : 0,
    quizScore: record.quizScore,
    wrongQuestionIds: JSON.stringify(record.wrongQuestionIds),
    updatedAt: record.updatedAt,
  };
}
