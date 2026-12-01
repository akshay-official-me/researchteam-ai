import type { Brief } from "./types";

// Northfield & Pike and Lumen Reports are invented names. All sample content is fictional and written for this demo. It is not real client data or real market research.
export const SAMPLE_BRIEF: Brief = {
  topic: "Should Northfield & Pike adopt AI-assisted client reporting?",
  sources: [
    {
      id: "S1",
      title: "Northfield & Pike time-tracking summary, Q3 2026 (sample)",
      text: "Account managers currently spend about 11 hours per client each month assembling performance reports. Across 24 retainer clients this adds up to 264 hours of reporting work every month. A six-week pilot on 4 clients used an AI drafting tool for the first version of each report. Reporting time on those clients fell from 11 hours to 7 hours per month, a 36% reduction. Senior staff still reviewed every pilot report before it was sent to the client.",
    },
    {
      id: "S2",
      title: "Pilot client feedback notes, Sept 2026 (sample)",
      text: "Clients said they want faster monthly reports and clearer explanations of what changed. Three of the 4 pilot clients rated the AI-assisted reports as equal to or better than the old format. One client worried that sensitive campaign data might be shared with an outside AI vendor. Two clients asked for a plain statement of how their data is handled. Nobody objected to AI being used as long as a person signs off the final report.",
    },
    {
      id: "S3",
      title: "Lumen Reports pricing sheet (sample)",
      text: "Lumen Reports costs $30 per user per month for the team plan. Northfield & Pike would need 8 seats for account managers, which is $240 per month in total. Setup and template training is estimated at 12 hours of staff time. The vendor offers a monthly contract with no minimum term, so the agency can stop at any time.",
    },
    {
      id: "S4",
      title: "Northfield & Pike risk and compliance memo (sample)",
      text: "Client contracts require written consent before campaign data leaves the agency's systems. The vendor states that customer data is not used to train its models, but the agency has not yet reviewed the vendor's data processing agreement. AI drafts can contain errors, so a named reviewer must check figures against the source dashboards. We recommend extending the pilot to 8 more clients, adding a data-handling statement to every contract, and keeping human sign-off on every report.",
    },
  ],
  hypotheses: [
    "AI-assisted reporting will cut reporting time by 80% across all clients.",
    "Clients are worried about sensitive campaign data being shared with an outside AI vendor.",
  ],
};
