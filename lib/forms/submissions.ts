import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import type { FormType } from "@/sanity/lib/queries";

export type SubmissionRecord = {
  id: string;
  timestamp: string;
  formType: FormType;
  fields: Record<string, string>;
  routedTo: string | null;
};

const SUBMISSIONS_PATH = resolve(process.cwd(), "data", "submissions.json");

export async function logSubmission(record: SubmissionRecord): Promise<void> {
  console.log("Form submission:", record);

  let existing: SubmissionRecord[] = [];

  if (existsSync(SUBMISSIONS_PATH)) {
    const raw = await readFile(SUBMISSIONS_PATH, "utf-8");
    existing = raw.trim() ? JSON.parse(raw) : [];
  } else {
    await mkdir(dirname(SUBMISSIONS_PATH), { recursive: true });
  }

  existing.push(record);
  await writeFile(SUBMISSIONS_PATH, JSON.stringify(existing, null, 2));
}
