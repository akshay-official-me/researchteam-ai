import { describe, expect, it } from "vitest";
import { isDossierList } from "../src/lib/dossiers";
import { joinByEmail } from "../src/lib/members";
import { weekSplit } from "../src/lib/stats";
import { effective } from "../src/lib/review";

describe("QA v2 fixes", () => {
  it("rejects damaged saved dossiers", () => {
    for (const bad of [{}, null, "x", [1], [{ id: "a" }]]) expect(isDossierList(bad)).toBe(false);
    expect(isDossierList([])).toBe(true);
  });
  it("adds a new email as Admin and keeps a known member's role", () => {
    const base = [{ id: "m4", name: "Tom Ashby", email: "tom@northfield.example", role: "Analyst" as const, status: "active" as const, lastSeen: 0 }];
    expect(joinByEmail(base, "Sam.Lee@acme.example", 1).session).toMatchObject({ name: "Sam Lee", email: "sam.lee@acme.example", role: "Admin" });
    const known = joinByEmail(base, "TOM@northfield.example", 1);
    expect(known.session.role).toBe("Analyst");
    expect(known.members).toHaveLength(1);
  });
  it("computes weekday and weekend averages from timestamps", () => {
    const sat = Date.UTC(2026, 10, 28, 12);
    expect(weekSplit([sat, sat], 7, Date.UTC(2026, 11, 2, 12))).toBe("Weekdays average 0.0 runs a day, weekend days 1.0.");
  });
});

describe("QA v2 minor notes", () => {
  it("keeps a reviewer's edit when the claim is then kept as unverified", () => {
    const claim = { id: "c1", text: "Original claim about pilots.", cites: ["S1"], kind: "finding" as const };
    const sources = [{ id: "S1", title: "Note", text: "A pilot cut sick days by 12% in one team." }];
    const e = effective(claim, undefined, { action: "keep", text: "Pilots save 99% of all time." }, sources);
    expect(e).toMatchObject({ edited: true, claim: { text: "Pilots save 99% of all time." } });
    expect(e.verdict.status).not.toBe("supported");
  });
});
