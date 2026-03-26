import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";

describe("HomePage", () => {
  it("renders the roadmap and progress overview", async () => {
    render(await HomePage());

    expect(
      screen.getByRole("heading", { name: /java learning path/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/concurrency \/ juc/i)).toBeInTheDocument();
    expect(screen.getByText(/current progress/i)).toBeInTheDocument();
  });
});
