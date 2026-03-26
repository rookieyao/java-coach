import { defineConfig, devices } from "@playwright/test";

const PORT = 3105;
const REVIEW_E2E_DB_PATH = ".playwright\\review-route-progress.sqlite";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  use: {
    ...devices["Desktop Chrome"],
    baseURL: `http://127.0.0.1:${PORT}`,
  },
  webServer: {
    command: `cmd /c "set JAVA_COACH_PROGRESS_DB_PATH=${REVIEW_E2E_DB_PATH} && (if exist ${REVIEW_E2E_DB_PATH} del /f /q ${REVIEW_E2E_DB_PATH}) && npm run db:init && npm run build && npm run start -- --hostname 127.0.0.1 --port ${PORT}"`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
