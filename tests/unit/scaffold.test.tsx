import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

function Placeholder() {
  return <p>Foundation scaffold OK</p>;
}

describe("test infra", () => {
  it("renders a component and finds text", () => {
    render(<Placeholder />);
    expect(screen.getByText("Foundation scaffold OK")).toBeInTheDocument();
  });
});
