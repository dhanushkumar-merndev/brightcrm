import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeToggle } from "./theme-toggle";

const mockSetTheme = jest.fn();
let mockTheme = "light";
jest.mock("next-themes", () => ({ useTheme: () => ({ resolvedTheme: mockTheme, setTheme: mockSetTheme }) }));

describe("theme toggle", () => {
  const animate = jest.fn();

  beforeEach(() => {
    mockSetTheme.mockReset();
    mockTheme = "light";
    animate.mockReset();
    Object.defineProperty(document, "startViewTransition", { configurable: true, value: undefined });
    Object.defineProperty(document.documentElement, "animate", { configurable: true, value: animate });
  });
  it("is an icon-only 44px control with a dynamic label", () => { render(<ThemeToggle />); const button = screen.getByRole("button", { name: "Switch to dark appearance" }); expect(button).toHaveClass("size-11"); expect(button).not.toHaveTextContent(/dark/i); });
  it("falls back immediately when view transitions are unavailable", async () => { render(<ThemeToggle />); await userEvent.click(screen.getByRole("button")); expect(mockSetTheme).toHaveBeenCalledTimes(1); expect(mockSetTheme).toHaveBeenCalledWith("dark"); });
  it("switches back toward light appearance", () => { mockTheme = "dark"; render(<ThemeToggle />); expect(screen.getByRole("button", { name: "Switch to light appearance" })).toBeInTheDocument(); });
  it("starts the circular reveal at the exact pointer position", async () => {
    const startViewTransition = jest.fn((update: () => void) => {
      update();
      return { ready: Promise.resolve(), finished: Promise.resolve() };
    });
    Object.defineProperty(document, "startViewTransition", { configurable: true, value: startViewTransition });
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 1900 });
    Object.defineProperty(window, "innerHeight", { configurable: true, value: 900 });
    render(<ThemeToggle />);

    fireEvent.click(screen.getByRole("button"), { clientX: 1405, clientY: 30, detail: 1 });

    await waitFor(() => expect(animate).toHaveBeenCalledTimes(1));
    const radius = Math.hypot(1405, 870);
    expect(startViewTransition.mock.contexts[0]).toBe(document);
    expect(animate).toHaveBeenCalledWith(
      { clipPath: [`circle(0px at 1405px 30px)`, `circle(${radius}px at 1405px 30px)`] },
      expect.objectContaining({ pseudoElement: "::view-transition-new(root)" }),
    );
  });
});
