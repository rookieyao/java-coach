import playwrightConfig from "../../playwright.config";

describe("playwright config", () => {
  it("initializes the review-route database even when the sqlite file is absent", () => {
    expect(playwrightConfig.webServer).toBeDefined();

    const webServer = Array.isArray(playwrightConfig.webServer)
      ? playwrightConfig.webServer[0]
      : playwrightConfig.webServer;

    expect(webServer?.command).toContain(
      "(if exist .playwright\\review-route-progress.sqlite del /f /q .playwright\\review-route-progress.sqlite) && npm run db:init",
    );
    expect(webServer?.command).not.toContain(
      "if exist .playwright\\review-route-progress.sqlite del /f /q .playwright\\review-route-progress.sqlite & npm run db:init",
    );
  });
});
