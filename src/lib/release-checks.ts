export type ReleaseCheck = {
  id: number;
  name: string;
  source: string;
  state: "passed" | "failed" | "pending" | "skipped" | "neutral";
};

export type ReleaseCheckRun = {
  sha: string;
  checks: ReleaseCheck[];
  truncated: boolean;
};

export type ReleaseChecks = { baseline: ReleaseCheckRun; fix: ReleaseCheckRun | null };
