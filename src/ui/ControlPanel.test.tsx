import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ControlPanel } from "./ControlPanel";
import { DEFAULT_SETTINGS } from "../slime/types";

describe("ControlPanel", () => {
  it("renders the sliders and color group", () => {
    render(<ControlPanel settings={DEFAULT_SETTINGS} onChange={() => {}} />);
    expect(screen.getByLabelText("Gloss")).toBeInTheDocument();
    expect(screen.getByLabelText("Glitter")).toBeInTheDocument();
    expect(screen.getByLabelText("Translucency")).toBeInTheDocument();
    expect(screen.getByLabelText("Jiggle")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Color" })).toBeInTheDocument();
  });

  it("emits updated settings when a slider changes", () => {
    const onChange = vi.fn();
    render(<ControlPanel settings={DEFAULT_SETTINGS} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Glitter"), { target: { value: "0.2" } });
    expect(onChange).toHaveBeenCalledWith({ ...DEFAULT_SETTINGS, glitter: 0.2 });
  });

  it("emits the picked color when a swatch is clicked", () => {
    const onChange = vi.fn();
    render(<ControlPanel settings={DEFAULT_SETTINGS} onChange={onChange} />);
    fireEvent.click(screen.getByLabelText("Color #ff7ad5"));
    expect(onChange).toHaveBeenCalledWith({ ...DEFAULT_SETTINGS, color: "#ff7ad5" });
  });
});
