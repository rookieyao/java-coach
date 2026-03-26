import { render, screen } from "@testing-library/react";

import LessonPage from "@/app/learn/[moduleSlug]/[lessonSlug]/page";

describe("LessonPage", () => {
  it("renders the required lesson sections", async () => {
    const element = await LessonPage({
      params: Promise.resolve({
        moduleSlug: "concurrency-juc",
        lessonSlug: "aqs-core",
      }),
    });

    render(element);

    expect(screen.getByText(/core concept/i)).toBeInTheDocument();
    expect(screen.getByText(/interview perspective/i)).toBeInTheDocument();
    expect(screen.getByText(/common pitfalls/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /submit quiz/i })).toBeInTheDocument();
  });
});
