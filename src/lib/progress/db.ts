import * as fs from "node:fs";
import * as path from "node:path";

export const PROGRESS_DB_FILENAME = "progress.sqlite";
export const PROGRESS_DB_ENV_VAR = "JAVA_COACH_PROGRESS_DB_PATH";

export function getProgressDbPath(baseDir = process.cwd()): string {
  return resolveProgressDbPath(baseDir, process.env[PROGRESS_DB_ENV_VAR]);
}

export function resolveProgressDbPath(
  baseDir: string,
  configuredPath: string | undefined,
): string {
  if (configuredPath && configuredPath.trim().length > 0) {
    return path.isAbsolute(configuredPath)
      ? configuredPath
      : path.resolve(baseDir, configuredPath);
  }

  return path.resolve(baseDir, "data", PROGRESS_DB_FILENAME);
}

export function ensureProgressDbDirectory(dbPath: string): void {
  if (isInMemoryProgressDb(dbPath)) {
    return;
  }

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
}

export function isInMemoryProgressDb(dbPath: string): boolean {
  return dbPath === ":memory:" || dbPath.startsWith("file::memory:");
}
