import type { Brief } from "./types";
import { SAMPLE_BRIEF } from "./samples";
// Brightwater Logistics and Calloway Clinics are invented names. All text is fictional sample content written for this demo.
export const BRIEF_FOURDAY: Brief = {
  topic: "Is a four-day week worth piloting at Brightwater Logistics?",
  sources: [
    { id: "S1", title: "Brightwater HR pulse survey, Oct 2026 (sample)", text: "In the October pulse survey 71% of the 310 warehouse and office staff said a four-day week would make them more likely to stay. Voluntary attrition ran at 19% over the last twelve months, and each replacement costs about $6,400 in hiring and training. Supervisors worried about coverage on Mondays and Fridays, when 38% of outbound volume ships." },
    { id: "S2", title: "Operations capacity memo (sample)", text: "Dock capacity is fixed at 42 loading slots per day. Moving to four ten-hour days would keep total weekly hours at 40 but would leave 2 of 7 days without scheduled cover unless shifts are staggered. A staggered rota needs roughly 6 extra supervisor hours per week. Overtime already costs the company about $58,000 per quarter." },
    { id: "S3", title: "Industry pilot summary, mid-size freight firm (sample)", text: "A comparable freight firm ran a twelve-week four-day pilot with 120 staff. On-time delivery stayed at 96% against 97% before the pilot. Sick days fell by 22% and resignations during the pilot dropped to zero. The firm noted that customer complaints rose slightly in week two and returned to normal by week five." },
  ],
  hypotheses: ["A four-day week will reduce attrition enough to pay for itself.", "On-time delivery will fall noticeably during a pilot."],
};
export const BRIEF_WHATSAPP: Brief = {
  topic: "Should Calloway Clinics move appointment reminders from SMS to WhatsApp?",
  sources: [
    { id: "S1", title: "Calloway reminder performance report, Q3 2026 (sample)", text: "SMS reminders reach 94% of patients and the no-show rate is 11.5% across 18,000 monthly appointments. SMS costs about $0.04 per message, roughly $2,900 per month for reminders and confirmations. Only 8% of patients reply to confirm." },
    { id: "S2", title: "Patient channel survey, Sept 2026 (sample)", text: "In a survey of 640 patients, 63% said they use WhatsApp daily and 41% preferred it for reminders. 22% of patients aged over 65 said they do not use WhatsApp at all. Patients asked for the ability to reschedule by replying to the message." },
    { id: "S3", title: "WhatsApp Business pricing and policy notes (sample)", text: "Utility messages such as reminders are charged per message at about $0.02 in this region, and patients must opt in before the first message. Message templates need approval before use, which can take up to two working days. Health details must not be sent in message text under the clinic's privacy policy." },
  ],
  hypotheses: ["WhatsApp reminders will cut no-shows by at least a third.", "WhatsApp is cheaper than SMS at our volume."],
};
export const SEED_BRIEFS: { brief: Brief; tags: string[]; status: "draft" | "in review" | "approved"; ageDays: number }[] = [
  { brief: SAMPLE_BRIEF, tags: ["agency", "ai-tools"], status: "approved", ageDays: 12 },
  { brief: BRIEF_FOURDAY, tags: ["people", "operations"], status: "in review", ageDays: 5 },
  { brief: BRIEF_WHATSAPP, tags: ["healthcare", "cost"], status: "draft", ageDays: 1 },
];
