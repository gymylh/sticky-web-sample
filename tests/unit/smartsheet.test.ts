import { describe, it, expect, vi } from "vitest";
import { submitToSmartSheet } from "@/lib/forms/smartsheet";
import type { SubmissionRecord } from "@/lib/forms/submissions";

const RECORD: SubmissionRecord = {
  id: "1",
  timestamp: "2026-07-22T00:00:00.000Z",
  formType: "Space at One Ayala",
  fields: { fullName: "Jane Doe", email: "jane@example.com", company: "Acme Corp" },
  routedTo: "commercial@ayalamalls.example",
};

describe("submitToSmartSheet", () => {
  it("resolves successfully and logs the record", async () => {
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    await expect(submitToSmartSheet(RECORD)).resolves.toBeUndefined();
    expect(logSpy).toHaveBeenCalledWith("SmartSheet stub — would submit:", RECORD);

    logSpy.mockRestore();
  });
});
