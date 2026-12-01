export type AgentId = "planner" | "researcher" | "writer" | "critic";
export type Source = { id: string; title: string; text: string };
export type Brief = { topic: string; sources: Source[]; hypotheses: string[] };
export type PlanQuestion = { id: string; question: string; cues: string[] };
export type Plan = { questions: PlanQuestion[] };
export type Finding = { qid: string; quote: string; sourceId: string };
export type Claim = { id: string; text: string; cites: string[]; kind: "finding" | "hypothesis" };
export type Section = { heading: string; claims: Claim[] };
export type Report = { title: string; sections: Section[] };
export type Verdict = { claimId: string; status: "supported" | "weak" | "unsupported"; reason: string; evidence?: string };
export type Engine = "demo" | "live";
export type Step = {
  agent: AgentId;
  status: "pending" | "running" | "done" | "error";
  input: string;
  output: string;
  handoff: string; // what is passed to the next agent
  error?: string;
};
export type RunResult = { engine: Engine; model?: string; plan: Plan; findings: Finding[]; report: Report; verdicts: Verdict[]; steps: Step[] };
