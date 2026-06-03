import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";

// Stub the heavy R3F scene so the test never needs a real WebGL context.
vi.mock("./slime/SlimeScene", () => ({
  SlimeScene: () => <div data-testid="slime-scene" />,
}));

import { isWebGLAvailable } from "./slime/webgl";
vi.mock("./slime/webgl", () => ({ isWebGLAvailable: vi.fn() }));

import App from "./App";

const mockWebGL = isWebGLAvailable as unknown as ReturnType<typeof vi.fn>;

describe("App", () => {
  beforeEach(() => mockWebGL.mockReset());

  it("renders the scene and controls when WebGL is available", () => {
    mockWebGL.mockReturnValue(true);
    render(<App />);
    expect(screen.getByTestId("slime-scene")).toBeInTheDocument();
    expect(screen.getByRole("complementary", { name: "Slime controls" })).toBeInTheDocument();
  });

  it("shows a fallback message when WebGL is unavailable", () => {
    mockWebGL.mockReturnValue(false);
    render(<App />);
    expect(screen.getByRole("alert")).toHaveTextContent(/needs WebGL/i);
    expect(screen.queryByTestId("slime-scene")).not.toBeInTheDocument();
  });
});
