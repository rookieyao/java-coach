import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const Database = require("better-sqlite3");

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDirectory, "..");
const seedPath = path.resolve(repoRoot, "data", "seed-progress.json");
const databasePath = getProgressDbPath();

const CREATE_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS lesson_progress (
    lesson_slug TEXT PRIMARY KEY,
    module_slug TEXT NOT NULL,
    completed INTEGER NOT NULL,
    quiz_score INTEGER,
    wrong_question_ids TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )
`;

const UPSERT_PROGRESS_SQL = `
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

const seedRecords = JSON.parse(fs.readFileSync(seedPath, "utf8"));

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const database = new Database(databasePath);
database.exec(CREATE_TABLE_SQL);

const upsertProgress = database.prepare(UPSERT_PROGRESS_SQL);
const seedProgress = database.transaction((records) => {
  for (const record of records) {
    upsertProgress.run({
      lessonSlug: record.lessonSlug,
      moduleSlug: record.moduleSlug,
      completed: record.completed ? 1 : 0,
      quizScore: record.quizScore,
      wrongQuestionIds: JSON.stringify(record.wrongQuestionIds),
      updatedAt: record.updatedAt,
    });
  }
});

seedProgress(seedRecords);
database.close();

console.log(`Initialized progress database at ${databasePath}`);

function getProgressDbPath() {
  const configuredPath = process.env.JAVA_COACH_PROGRESS_DB_PATH;

  if (configuredPath && configuredPath.trim().length > 0) {
    return path.isAbsolute(configuredPath)
      ? configuredPath
      : path.resolve(repoRoot, configuredPath);
  }

  return path.resolve(repoRoot, "data", "progress.sqlite");
}
