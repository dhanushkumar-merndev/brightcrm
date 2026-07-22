import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthCard } from "./auth-card";

const mockSignInWithOAuth = jest.fn();
jest.mock("@/infrastructure/supabase/browser", () => ({
  createBrowserSupabaseClient: () => ({ auth: { signInWithOAuth: mockSignInWithOAuth } }),
}));

describe("Google authentication card", () => {
  beforeEach(() => mockSignInWithOAuth.mockReset().mockResolvedValue({ error: null }));
  it("starts Google OAuth with account selection and the allowed callback", async () => {
    render(<AuthCard />);
    await userEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    expect(mockSignInWithOAuth).toHaveBeenCalledWith({ provider: "google", options: { redirectTo: "http://localhost/auth/callback?next=/dashboard", queryParams: { prompt: "select_account" } } });
    expect(screen.getByRole("link", { name: "Terms" })).toHaveAttribute("href", "/terms");
  });
  it("shows a safe provider error", async () => {
    mockSignInWithOAuth.mockResolvedValue({ error: new Error("secret provider detail") });
    render(<AuthCard />);
    await userEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("could not start");
    expect(screen.getByRole("alert")).not.toHaveTextContent("secret provider detail");
  });
});
