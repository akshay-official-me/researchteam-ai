// Demo engine: deterministic, rule-based agents that run locally in the browser. No LLM is involved
// and nothing is "generated": the Writer only quotes sentences the Researcher found in the sources.
import type { Claim, Finding, Plan, PlanQuestion, Report, Source, Verdict } from "./types";
import { contentSet, numbers, sentences, stem, tokens } from "./text";

const subj = (t: string) => t.trim().replace(/[?.!\s]+$/, "");
type Angle = { key: string; heading: string; ask: (t: string) => string; cues: string[] };
export const ANGLES: Angle[] = [
  { key: "state", heading: "Where things stand", ask: (t) => `What is the current situation around "${subj(t)}"?`, cues: ["currently", "today", "baseline", "market", "size", "usage", "adoption", "current", "spend", "spent"] },
  { key: "benefit", heading: "Benefits and opportunities", ask: (t) => `What benefits or opportunities do the sources describe for "${subj(t)}"?`, cues: ["save", "saved", "reduce", "reduced", "faster", "improve", "improved", "fell", "reduction", "rated", "equal", "better", "want", "wanted", "clearer", "increase", "gain", "benefit", "opportunity", "growth", "grow", "efficient", "productivity", "revenue", "cut"] },
  { key: "cost", heading: "Costs and effort", ask: (t) => `What does it cost, and what effort is involved in "${subj(t)}"?`, cues: ["cost", "price", "pricing", "fee", "budget", "subscription", "month", "licence", "license", "setup", "training", "invest", "$", "per"] },
  { key: "risk", heading: "Risks and constraints", ask: (t) => `What risks, objections or constraints do the sources raise about "${subj(t)}"?`, cues: ["risk", "concern", "privacy", "compliance", "error", "accuracy", "limit", "challenge", "worry", "worried", "confidential", "legal", "quality", "refuse", "worries", "consent"] },
  { key: "next", heading: "Recommended next steps", ask: (t) => `What do the sources recommend as next steps for "${subj(t)}"?`, cues: ["recommend", "should", "next", "plan", "start", "propose", "suggest", "action", "step", "must", "need", "decide"] },
];

type Scored = { quote: string; sourceId: string; score: number };

function scoreSentences(sources: Source[], topic: string, cues: string[]): Scored[] {
  const topicSet = contentSet(topic);
  const cueSet = new Set(cues.map((c) => stem(c.toLowerCase())));
  const out: Scored[] = [];
  for (const s of sources) {
    for (const sent of sentences(s.text)) {
      const toks = tokens(sent).map(stem);
      const cueHits = new Set(toks.filter((t) => cueSet.has(t))).size + (cues.some((c) => c.length === 1 && sent.includes(c)) ? 1 : 0);
      const topicHits = new Set(toks.filter((t) => topicSet.has(t))).size;
      const num = numbers(sent).length ? 0.5 : 0;
      out.push({ quote: sent, sourceId: s.id, score: cueHits * 2 + topicHits * 0.5 + num });
    }
  }
  return out.sort((a, b) => b.score - a.score);
}

export function demoPlan(topic: string, sources: Source[]): Plan {
  const ranked = ANGLES.map((a) => ({ a, top: scoreSentences(sources, topic, a.cues)[0]?.score ?? 0 }))
    .filter((x) => x.top >= 2)
    .sort((x, y) => y.top - x.top)
    .slice(0, 5);
  const chosen = ranked.length ? ranked.map((x) => x.a) : [ANGLES[0]];
  const questions: PlanQuestion[] = chosen.map((a, i) => ({ id: `Q${i + 1}`, question: a.ask(topic), cues: a.cues }));
  return { questions };
}

export function demoResearch(plan: Plan, topic: string, sources: Source[], perQuestion = 3): Finding[] {
  // Each sentence goes only to the question it fits best, so no passage is used twice.
  const perQ = plan.questions.map((q) => new Map(scoreSentences(sources, topic, q.cues).map((x) => [x.quote + "|" + x.sourceId, x] as const)));
  const findings: Finding[] = [];
  plan.questions.forEach((q, qi) => {
    const mine = [...perQ[qi].values()].filter((x) => {
      if (x.score < 2) return false;
      const k = x.quote + "|" + x.sourceId;
      return perQ.every((m, j) => j === qi || (m.get(k)?.score ?? 0) < x.score || (j > qi && (m.get(k)?.score ?? 0) === x.score));
    }).sort((x, y) => y.score - x.score);
    const perSource = new Map<string, number>();
    let n = 0;
    for (const x of mine) {
      if (n >= perQuestion) break;
      if ((perSource.get(x.sourceId) ?? 0) >= 2 && sources.length > 1) continue;
      perSource.set(x.sourceId, (perSource.get(x.sourceId) ?? 0) + 1);
      findings.push({ qid: q.id, quote: x.quote.slice(0, 320), sourceId: x.sourceId });
      n++;
    }
  });
  return findings;
}

export function bestSourceFor(text: string, sources: Source[]): string[] {
  let best: { id: string; c: number } | null = null;
  for (const s of sources) {
    const c = bestSentence(text, s.text)?.containment ?? 0;
    if (!best || c > best.c) best = { id: s.id, c };
  }
  return best ? [best.id] : [];
}

export function demoWrite(topic: string, plan: Plan, findings: Finding[], hypotheses: string[], sources: Source[]): Report {
  const sections = plan.questions.map((q, qi) => {
    const claims: Claim[] = findings.filter((f) => f.qid === q.id).map((f, i) => ({
      id: `C${qi + 1}.${i + 1}`, text: f.quote, cites: [f.sourceId], kind: "finding" as const,
    }));
    const heading = ANGLES.find((a) => q.question === a.ask(topic))?.heading ?? q.question;
    return { heading, claims };
  }).filter((s) => s.claims.length > 0);
  if (hypotheses.length) {
    sections.push({
      heading: "Hypotheses to test",
      claims: hypotheses.map((h, i) => ({ id: `H${i + 1}`, text: h, cites: bestSourceFor(h, sources), kind: "hypothesis" as const })),
    });
  }
  return { title: `Research brief: ${topic}`, sections };
}

export function bestSentence(claim: string, text: string): { sentence: string; containment: number } | null {
  const cs = contentSet(claim);
  if (cs.size === 0) return null;
  let best: { sentence: string; containment: number } | null = null;
  for (const sent of sentences(text)) {
    const ss = contentSet(sent);
    let hit = 0;
    cs.forEach((t) => { if (ss.has(t)) hit++; });
    const containment = hit / cs.size;
    if (!best || containment > best.containment) best = { sentence: sent, containment };
  }
  return best;
}

export function verifyClaim(claim: Claim, sources: Source[]): Verdict {
  const cited = sources.filter((s) => claim.cites.includes(s.id));
  if (cited.length === 0) return { claimId: claim.id, status: "unsupported", reason: "No source is cited for this claim." };
  let best: { sentence: string; containment: number; src: Source } | null = null;
  for (const s of cited) {
    const b = bestSentence(claim.text, s.text);
    if (b && (!best || b.containment > best.containment)) best = { ...b, src: s };
  }
  if (!best) return { claimId: claim.id, status: "unsupported", reason: "Cited source has no readable text." };
  const srcNums = new Set(cited.flatMap((s) => numbers(s.text)));
  const missing = numbers(claim.text).filter((n) => !srcNums.has(n));
  const evidence = `${best.src.id}: "${best.sentence}"`;
  if (missing.length) return { claimId: claim.id, status: "unsupported", reason: `Figure ${missing.map((m) => `"${m}"`).join(", ")} does not appear in the cited source(s).`, evidence };
  if (best.containment >= 0.75) return { claimId: claim.id, status: "supported", reason: `Closest source sentence covers ${Math.round(best.containment * 100)}% of the claim's key terms.`, evidence };
  if (best.containment >= 0.45) return { claimId: claim.id, status: "weak", reason: `Only ${Math.round(best.containment * 100)}% of the claim's key terms appear in one source sentence; check it.`, evidence };
  return { claimId: claim.id, status: "unsupported", reason: `Best match covers only ${Math.round(best.containment * 100)}% of the claim's key terms.`, evidence };
}

export const demoCritic = (report: Report, sources: Source[]): Verdict[] =>
  report.sections.flatMap((s) => s.claims.map((c) => verifyClaim(c, sources)));
