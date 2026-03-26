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
  const normalizedConfiguredPath = configuredPath?.trim();

  if (normalizedConfiguredPath) {
    if (isInMemoryConfiguredProgressDb(normalizedConfiguredPath)) {
      return normalizedConfiguredPath;
    }

    return path.isAbsolute(normalizedConfiguredPath)
      ? normalizedConfiguredPath
      : path.resolve(baseDir, normalizedConfiguredPath);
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

function isInMemoryConfiguredProgressDb(configuredPath: string): boolean {
  return configuredPath === ":memory:" || configuredPath.startsWith("file::memory:");
}
