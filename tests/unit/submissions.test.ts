/* @vitest-environment node */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { existsSyncMock, readFileMock, writeFileMock, mkdirMock } = vi.hoisted(
  () => ({
    existsSyncMock: vi.fn(),
    readFileMock: vi.fn(),
    writeFileMock: vi.fn(),
    mkdirMock: vi.fn(),
  })
);

vi.mock("node:fs", () => ({
  existsSync: existsSyncMock,
}));
vi.mock("node:fs/promises", () => ({
  readFile: readFileMock,
  writeFile: writeFileMock,
  mkdir: mkdirMock,
}));

import { logSubmission } from "@/lib/forms/submissions";
import type { SubmissionRecord } from "@/lib/forms/submissions";

const RECORD: SubmissionRecord = {
  id: "1",
  timestamp: "2026-07-22T00:00:00.000Z",
  formType: "Careers",
  fields: { fullName: "Jane Doe", email: "jane@example.com" },
  routedTo: "talent@ayalamalls.example",
};

describe("logSubmission", () => {
  beforeEach(() => {
    existsSyncMock.mockReset();
    readFileMock.mockReset();
    writeFileMock.mockReset();
    mkdirMock.mockReset();
    vi.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("creates the submissions directory and file when neither exists", async () => {
    existsSyncMock.mockReturnValue(false);
    mkdirMock.mockResolvedValue(undefined);
    writeFileMock.mockResolvedValue(undefined);

    await logSubmission(RECORD);

    expect(mkdirMock).toHaveBeenCalled();
    expect(readFileMock).not.toHaveBeenCalled();
    expect(writeFileMock).toHaveBeenCalledWith(
      expect.stringContaining("submissions.json"),
      JSON.stringify([RECORD], null, 2)
    );
  });

  it("appends to existing records without overwriting them", async () => {
    existsSyncMock.mockReturnValue(true);
    readFileMock.mockResolvedValue(JSON.stringify([RECORD]));
    writeFileMock.mockResolvedValue(undefined);

    const second: SubmissionRecord = { ...RECORD, id: "2" };
    await logSubmission(second);

    expect(mkdirMock).not.toHaveBeenCalled();
    expect(writeFileMock).toHaveBeenCalledWith(
      expect.stringContaining("submissions.json"),
      JSON.stringify([RECORD, second], null, 2)
    );
  });
});
