import { describe, it, expect } from "vitest";
import { formatEventDate, formatEventDateTime } from "@/components/shared/formatDate";

describe("formatEventDate", () => {
  it("formats an ISO datetime as a long date", () => {
    expect(formatEventDate("2026-08-10T10:00:00Z")).toBe("August 10, 2026");
  });
});

describe("formatEventDateTime", () => {
  it("formats an ISO datetime as a long date with time", () => {
    expect(formatEventDateTime("2026-08-10T10:00:00Z")).toContain("August 10, 2026");
    expect(formatEventDateTime("2026-08-10T10:00:00Z")).toMatch(/\d{1,2}:\d{2}/);
  });
});
