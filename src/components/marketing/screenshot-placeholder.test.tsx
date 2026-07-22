import { render, screen } from "@testing-library/react";
import { ScreenshotPlaceholder } from "./screenshot-placeholder";
describe("ScreenshotPlaceholder", () => { it("reserves a stable accessible product asset", () => { const { container } = render(<ScreenshotPlaceholder id="review-table" />); expect(screen.getByLabelText("Future clean-row review screenshot")).toHaveClass("aspect-[16/10]"); expect(container.querySelector("[data-future-path='/placeholders/review-table.webp']")).toBeInTheDocument(); }); });
