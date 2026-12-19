export const modes = ["checklist", "feature", "debug", "deploy"] as const;
export type LaunchMode = (typeof modes)[number];

export const checkLibrary = {
  normal: ["Try it with normal input", "Use fresh test data and complete the action. Check that the expected result appears."],
  empty: ["Try with missing input", "Leave a required field blank. Check that the app tells you what to complete and keeps what you entered."],
  retry: ["Try again after a temporary failure", "In a test environment, simulate a failed request. Check that the app lets you retry and clears any loading state."],
  refresh: ["Check that changes survive a refresh", "Save a distinctive test value, then reload the page. Confirm you still see that same value."],
  duplicate: ["Check that one action creates one result", "Submit once, then try quickly clicking twice with test data. Confirm you see only one new record."],
  noData: ["Check the empty state", "Open the page with a test account that has no records. Confirm the page explains what to do next."],
  realData: ["Check against a known record", "Create a distinctive test record through the usual workflow and verify that the displayed value matches it."],
  destination: ["Check the destination", "Follow the link or button and confirm the intended page loads with the expected content."],
  back: ["Check Back and refresh", "After navigating, use the browser’s Back button and reload. Confirm both pages remain usable."],
  mobile: ["Try on a narrow screen", "Repeat the action on a phone-sized viewport. Confirm controls and feedback remain visible."],
  signIn: ["Use a fresh test account", "Sign up or sign in with a dedicated test account. Confirm you reach the expected screen."],
  signOut: ["Check sign-out feedback", "Sign out through the UI. Confirm the page returns to the signed-out state and shows the expected navigation."],
} as const;

export type CheckId = keyof typeof checkLibrary;
type ChecklistFocus = "save" | "data" | "navigation" | "account" | "general";

export const checklistFocuses: Record<ChecklistFocus, { label: string; checks: CheckId[] }> = {
  general: { label: "General feature", checks: ["normal", "empty", "retry", "mobile"] },
  save: { label: "Save a form", checks: ["normal", "refresh", "empty", "duplicate", "retry"] },
  data: { label: "Show real data", checks: ["realData", "noData", "refresh", "retry"] },
  navigation: { label: "Link or navigation", checks: ["destination", "back", "mobile"] },
  account: { label: "Sign up or sign in", checks: ["signIn", "empty", "signOut", "retry"] },
};

export type ChecklistResult = { checks: CheckId[]; source: "template" | "ai"; note?: string };
export type FeatureSignal = "label" | "backend" | "browser-storage" | "success" | "mock-data" | "empty-handler";
export type Evidence = { path: string; line: number; text: string; signal: FeatureSignal };
export type FeatureResult = {
  repository: string;
  sha: string;
  filesRead: number;
  evidence: Evidence[];
  partial: boolean;
};

export type DebugResult = {
  repository: string;
  sha: string;
  category: string;
  nextStep: string;
  repeated: boolean;
  failedChecks: string[] | null;
  commits: { sha: string; message: string }[] | null;
};

export type Deployment = { sha: string; state: string; updatedAt: string };
export type DeployResult = {
  repository: string;
  branch: string;
  headSha: string;
  scannedSha: string;
  attempt: Deployment | null;
  successful: Deployment | null;
  inSync: boolean | null;
  evidence: "github" | "reported" | "missing";
  observedSha?: string;
  note?: string;
};

export type LaunchRequest =
  | { mode: "checklist"; feature: string; focus: ChecklistFocus }
  | { mode: "feature"; feature: string; path?: string }
  | { mode: "debug"; error: string; previous?: string }
  | { mode: "deploy"; environment: string; observedSha?: string };

export function templateChecklist(focus: ChecklistFocus): ChecklistResult {
  return { checks: checklistFocuses[focus].checks, source: "template" };
}
