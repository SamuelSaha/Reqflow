import { describe, expect, it } from "vitest";
import { buildRenewals, draftNextStep } from "../matching";
import type { ContractDocument, SpendLine } from "../types";

const baseContract: ContractDocument = {
  id: "c1",
  vendor: "Notion",
  title: "Notion Business",
  fileName: "notion.pdf",
  autoRenew: true,
  annualValueEur: 1200,
  renewalDate: "2027-01-01",
  noticeDeadline: "2026-12-01",
  noticePeriodDays: 30,
  clause: {
    label: "Notice",
    quote: "Thirty days notice.",
    sourceDocument: "notion.pdf",
    location: "page 1",
    clauseAnchor: "#page=1",
  },
};

const spend: SpendLine[] = [
  { id: "s1", vendor: "Notion", description: "Notion monthly", amountEur: 100, cadence: "monthly" },
];

describe("buildRenewals", () => {
  it("matches spend to contract and annualizes monthly amounts", () => {
    const [renewal] = buildRenewals("client", [baseContract], spend);
    expect(renewal.spendLineId).toBe("s1");
    expect(renewal.matchedAmountEur).toBe(1200);
    expect(renewal.verification).toBe("verified");
    expect(renewal.verificationReasons).toHaveLength(0);
  });

  it("flags unverifiable renewals when the spend line is missing", () => {
    const [renewal] = buildRenewals("client", [baseContract], []);
    expect(renewal.verification).toBe("unverifiable");
    expect(renewal.verificationReasons.join(" ")).toContain("No matching line");
  });

  it("flags a contract caveat even when amount matches", () => {
    const contract = { ...baseContract, verificationNote: "Email only." };
    const [renewal] = buildRenewals("client", [contract], spend);
    expect(renewal.verification).toBe("unverifiable");
  });
});

describe("draftNextStep", () => {
  it("drafts an internal cut step that is not sent", () => {
    const [renewal] = buildRenewals("client", [baseContract], spend);
    const step = draftNextStep(renewal, "cut");
    expect(step.status).toBe("draft");
    expect(step.external).toBe(true);
    expect(step.action).toContain("non-renewal notice");
  });
});
