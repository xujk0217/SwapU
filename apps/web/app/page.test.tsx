import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";
import HomePage from "./page";

describe("HomePage", () => {
  it("renders the scaffold landing page", () => {
    render(<HomePage />);

    expect(screen.getByRole("heading", { name: "SwapU" })).toBeInTheDocument();
  });
});
