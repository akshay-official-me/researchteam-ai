import type { Brief, Source } from "./types";

export const LIMITS = { maxSources: 8, maxSourceChars: 60_000, maxTotalChars: 200_000, maxHypotheses: 5, topicMin: 5, topicMax: 200, hypMax: 240 };

const CTRL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
export const clean = (s: string) => s.replace(CTRL, "").replace(/\r\n?/g, "\n");

export function parseHypotheses(raw: string): string[] {
  return clean(raw).split("\n").map((l) => l.trim()).filter(Boolean);
}

/** Returns a list of human-readable problems; empty list means the brief can run. */
export function validateBrief(b: Brief): string[] {
  const errs: string[] = [];
  const t = b.topic.trim();
  if (t.length < LIMITS.topicMin) errs.push(`Topic needs at least ${LIMITS.topicMin} characters.`);
  if (t.length > LIMITS.topicMax) errs.push(`Topic is too long (max ${LIMITS.topicMax} characters).`);
  if (b.sources.length === 0) errs.push("Add at least one source document or note.");
  if (b.sources.length > LIMITS.maxSources) errs.push(`Use at most ${LIMITS.maxSources} sources.`);
  let total = 0;
  for (const s of b.sources) {
    total += s.text.length;
    if (s.text.trim().length < 40) errs.push(`Source "${s.title}" is too short to research (min 40 characters).`);
    if (s.text.length > LIMITS.maxSourceChars) errs.push(`Source "${s.title}" is over ${LIMITS.maxSourceChars.toLocaleString("en-US")} characters.`);
  }
  if (total > LIMITS.maxTotalChars) errs.push(`Sources total more than ${LIMITS.maxTotalChars.toLocaleString("en-US")} characters.`);
  if (b.hypotheses.length > LIMITS.maxHypotheses) errs.push(`Use at most ${LIMITS.maxHypotheses} hypotheses.`);
  if (b.hypotheses.some((h) => h.length > LIMITS.hypMax)) errs.push(`Each hypothesis must be under ${LIMITS.hypMax} characters.`);
  return errs;
}

export function nextSourceId(sources: Source[]): string {
  const used = new Set(sources.map((s) => s.id));
  for (let i = 1; ; i++) if (!used.has(`S${i}`)) return `S${i}`;
}

export function makeSource(sources: Source[], title: string, text: string): Source {
  return { id: nextSourceId(sources), title: clean(title).trim().slice(0, 80) || "Untitled note", text: clean(text).trim() };
}

export const ALLOWED_EXT = /\.(txt|md|markdown|csv)$/i;
export function checkFile(name: string, size: number): string | null {
  if (!ALLOWED_EXT.test(name)) return `"${name}" is not supported. Use .txt, .md or .csv files, or paste the text.`;
  if (size > LIMITS.maxSourceChars * 4) return `"${name}" is too large (limit about ${LIMITS.maxSourceChars.toLocaleString("en-US")} characters).`;
  return null;
}
