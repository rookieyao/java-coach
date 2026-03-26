import { render, screen } from "@testing-library/react";

import ReviewPage from "@/app/review/page";

describe("ReviewPage", () => {
  it("shows lessons that need review", async () => {
    render(await ReviewPage());

    expect(
      screen.getByRole("heading", { name: /review queue/i }),
    ).toBeInTheDocument();
  });
});
