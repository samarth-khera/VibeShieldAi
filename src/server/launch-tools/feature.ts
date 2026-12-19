import { z } from "zod";
import type { Evidence, FeatureResult, FeatureSignal } from "@/lib/launch-tools";
import { redactText } from "../scanners/redact";
import { type EvidenceReader, GithubEvidenceError } from "./github";

const supported = /\.[cm]?[jt]sx?$/i;
const excluded = /(?:^|\/)(?:node_modules|vendor|dist|build|coverage|tests?|__tests__|__mocks__|\.\w+)(?:\/|$)|\.(?:test|spec|stories|d)\.[^.]+$/i;
const signals: [FeatureSignal, RegExp][] = [
  ["empty-handler", /on(?:Click|Submit)\s*=\s*\{\s*(?:\([^)]*\)|\w+)\s*=>\s*\{\s*\}/],
  ["mock-data", /\b(?:const|let)\s+(?:mock|demo|sample|placeholder|dummy)\w*\s*=|\b(?:import|from)\b.*['"][^'"]*(?:mocks?|fixtures|demo-data)(?:[/'"]|$)/i],
  ["browser-storage", /\b(?:localStorage|sessionStorage)\s*\.\s*setItem\s*\(/],
  ["backend", /\b(?:fetch\s*\(|axios\s*\.|supabase\s*\.\s*(?:from|rpc)\s*\(|prisma\s*\.\s*\w+\s*\.\s*(?:create|update|find\w*|delete)\s*\()/],
  ["success", /\btoast\s*\.\s*success\s*\(|\b(?:setSuccess|showSuccess)\s*\(/],
];
const wordsToSkip = new Set(["the", "this", "does", "how", "what", "my", "button", "where", "check", "work", "actually", "when", "form", "click"]);

function termsOf(text: string) {
  return [...new Set(text.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().match(/[a-z0-9]{2,}/g)
    ?.filter((word) => !wordsToSkip.has(word)) ?? [])].slice(0, 7);
}

function score(text: string, terms: string[]) {
  const normalized = text.toLowerCase().replace(/[^a-z0-9]/g, "");
  return terms.reduce((count, term) => count + Number(normalized.includes(term)), 0);
}

export function collectEvidence(path: string, source: string, feature: string, explicit: boolean): Evidence[] {
  const terms = termsOf(feature);
  const lines = source.split(/\r?\n/);
  const anchors = lines
    .map((text, index) => ({ index, rank: score(text, terms) }))
    .filter(({ rank }) => rank > 0)
    .sort((a, b) => b.rank - a.rank)
    .slice(0, 8);
  if (!anchors.length && !explicit && score(path, terms) === 0) return [];

  const points = new Map<string, Evidence>();
  const add = (index: number, signal: FeatureSignal) => {
    const text = redactText(lines[index]).trim().slice(0, 200);
    if (text) points.set(`${signal}:${index}`, { path, line: index + 1, text, signal });
  };

  for (const { index } of anchors.slice(0, 2)) add(index, "label");
  const nearby = (index: number) => anchors.some((anchor) => Math.abs(anchor.index - index) <= 34);
  const wholeFile = explicit || (!anchors.length && score(path, terms) > 0);
  for (const [signal, pattern] of signals) {
    const line = lines.findIndex((text, index) => (nearby(index) || wholeFile) && pattern.test(text) && !/^\s*(?:\/\/|\/\*|\*)/.test(text));
    if (line >= 0) add(line, signal);
  }
  return [...points.values()];
}

const treeSchema = z.object({
  truncated: z.boolean().optional(),
  tree: z.array(z.object({ path: z.string(), type: z.string(), size: z.number().optional() })),
});

export async function inspectFeature(
  read: EvidenceReader, repository: string, sha: string, feature: string, filePath?: string,
): Promise<FeatureResult> {
  const { tree, truncated } = treeSchema.parse(await read(`git/trees/${sha}?recursive=1`));
  const eligible = tree.filter(({ path, size, type }) => type === "blob" && supported.test(path) &&
    !excluded.test(path) && (size ?? Infinity) <= 80_000);
  const terms = termsOf(feature);
  const chosen = filePath ? eligible.filter(({ path }) => path === filePath) : eligible
    .sort((a, b) => score(b.path, terms) - score(a.path, terms) ||
      Number(/\.[jt]sx$/.test(b.path)) - Number(/\.[jt]sx$/.test(a.path)))
    .slice(0, 10);
  if (filePath && !chosen.length) throw new GithubEvidenceError(404);

  const results = await Promise.allSettled(chosen.map(async ({ path }) => {
    const encoded = path.split("/").map(encodeURIComponent).join("/");
    const source = await read(`contents/${encoded}?ref=${sha}`, true);
    return collectEvidence(path, String(source), feature, Boolean(filePath));
  }));
  const readCount = results.filter((result) => result.status === "fulfilled").length;
  if (!readCount && results.length) {
    const first = results.find((result) => result.status === "rejected");
    throw first?.reason ?? new GithubEvidenceError(502);
  }
  const evidence = results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
  return {
    repository, sha, evidence: evidence.slice(0, 14), filesRead: readCount,
    partial: Boolean(truncated) || readCount !== chosen.length || (!filePath && eligible.length > chosen.length) || evidence.length > 14,
  };
}
