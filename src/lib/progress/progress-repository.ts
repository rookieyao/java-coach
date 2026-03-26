import Database from "better-sqlite3";

import { ensureProgressDbDirectory } from "@/lib/progress/db";
import {
  initializeProgressSchema,
  UPSERT_PROGRESS_SQL,
  toProgressUpsertParams,
} from "@/lib/progress/progress-schema";
import type {
  ProgressRecord,
  ProgressRecordInput,
  ProgressReviewItem,
} from "@/lib/types/progress";
export type {
  ProgressRecordInput,
} from "@/lib/types/progress";

const SELECT_PROGRESS_BY_LESSON_SQL = `
  SELECT
    lesson_slug,
    module_slug,
    completed,
    quiz_score,
    wrong_question_ids,
    updated_at
  FROM lesson_progress
  WHERE lesson_slug = ?
`;

const SELECT_ALL_PROGRESS_SQL = `
  SELECT
    lesson_slug,
    module_slug,
    completed,
    quiz_score,
    wrong_question_ids,
    updated_at
  FROM lesson_progress
  ORDER BY updated_at DESC, lesson_slug ASC
`;

const SELECT_PROGRESS_BY_MODULE_SQL = `
  SELECT
    lesson_slug,
    module_slug,
    completed,
    quiz_score,
    wrong_question_ids,
    updated_at
  FROM lesson_progress
  WHERE module_slug = ?
  ORDER BY updated_at DESC, lesson_slug ASC
`;

type ProgressRow = {
  lesson_slug: string;
  module_slug: string;
  completed: number;
  quiz_score: number | null;
  wrong_question_ids: string;
  updated_at: string;
};

export interface ProgressRepository {
  saveLessonProgress(input: ProgressRecordInput): void;
  getLessonProgress(lessonSlug: string): ProgressRecord | undefined;
  listReviewItems(moduleSlug?: string): ProgressReviewItem[];
  close(): void;
}

export function createProgressRepository(dbPath: string): ProgressRepository {
  ensureProgressDbDirectory(dbPath);

  const database = new Database(dbPath);
  initializeProgressSchema(database);

  const saveProgressStatement = database.prepare(UPSERT_PROGRESS_SQL);
  const getProgressByLessonStatement = database.prepare(SELECT_PROGRESS_BY_LESSON_SQL);
  const getAllProgressStatement = database.prepare(SELECT_ALL_PROGRESS_SQL);
  const getProgressByModuleStatement = database.prepare(SELECT_PROGRESS_BY_MODULE_SQL);

  return {
    saveLessonProgress(input) {
      saveProgressStatement.run(toProgressUpsertParams(input));
    },
    getLessonProgress(lessonSlug) {
      const row = getProgressByLessonStatement.get(lessonSlug) as ProgressRow | undefined;

      return row ? mapRowToProgressRecord(row) : undefined;
    },
    listReviewItems(moduleSlug) {
      const rows = moduleSlug
        ? (getProgressByModuleStatement.all(moduleSlug) as ProgressRow[])
        : (getAllProgressStatement.all() as ProgressRow[]);

      return dedupeReviewRows(rows)
        .map(mapRowToReviewItem)
        .filter((item) => item.needsReview);
    },
    close() {
      database.close();
    },
  };
}

function mapRowToProgressRecord(row: ProgressRow): ProgressRecord {
  return {
    lessonSlug: row.lesson_slug,
    moduleSlug: row.module_slug,
    completed: row.completed === 1,
    quizScore: row.quiz_score,
    wrongQuestionIds: parseWrongQuestionIds(row.wrong_question_ids),
    updatedAt: row.updated_at,
  };
}

function mapRowToReviewItem(row: ProgressRow): ProgressReviewItem {
  const record = mapRowToProgressRecord(row);

  return {
    ...record,
    needsReview: !record.completed || record.wrongQuestionIds.length > 0,
  };
}

function parseWrongQuestionIds(value: string): string[] {
  try {
    const parsed = JSON.parse(value);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

function dedupeReviewRows(rows: ProgressRow[]): ProgressRow[] {
  const deduped = new Map<string, ProgressRow>();

  for (const row of rows) {
    const normalizedLessonSlug = normalizeLessonSlug(row.lesson_slug);
    const dedupeKey = `${row.module_slug}::${normalizedLessonSlug}`;
    const existing = deduped.get(dedupeKey);

    if (!existing || shouldReplaceReviewRow(existing, row)) {
      deduped.set(dedupeKey, row);
    }
  }

  return [...deduped.values()].sort((left, right) => {
    const updatedAtOrder = right.updated_at.localeCompare(left.updated_at);

    if (updatedAtOrder !== 0) {
      return updatedAtOrder;
    }

    return left.lesson_slug.localeCompare(right.lesson_slug);
  });
}

function shouldReplaceReviewRow(current: ProgressRow, candidate: ProgressRow): boolean {
  const currentIsComposite = isCompositeLessonSlug(current.lesson_slug);
  const candidateIsComposite = isCompositeLessonSlug(candidate.lesson_slug);

  if (currentIsComposite !== candidateIsComposite) {
    return candidateIsComposite;
  }

  return candidate.updated_at.localeCompare(current.updated_at) > 0;
}

function isCompositeLessonSlug(value: string): boolean {
  return value.includes("::");
}

function normalizeLessonSlug(value: string): string {
  const separatorIndex = value.indexOf("::");

  if (separatorIndex === -1) {
    return value;
  }

  return value.slice(separatorIndex + 2);
}
