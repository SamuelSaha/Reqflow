import { addDays, formatISO } from "date-fns";
import type {
  Client,
  ContractDocument,
  Decision,
  NextStep,
  Renewal,
  SpendLine,
  VerificationState,
} from "./types";

/**
 * Pure matching logic. It takes the documents and spend export a CFO uploads
 * and returns renewals with an evidence trail. Nothing here sends anything.
 */

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 12);

function matchSpendLine(contract: ContractDocument, lines: SpendLine[]) {
  const key = normalize(contract.vendor);
  const candidates = lines.filter(
    (line) => normalize(line.vendor) === key || key.includes(normalize(line.vendor))
  );
  return candidates[0];
}

function verificationFor(
  contract: ContractDocument,
  line: SpendLine | undefined
): { state: VerificationState; reasons: string[] } {
  const reasons: string[] = [];

  if (!line) {
    reasons.push("No matching line in the spend export. Amount needs review.");
  } else if (
    line.cadence === "monthly" &&
    Math.abs(line.amountEur * 12 - contract.annualValueEur) > contract.annualValueEur * 0.2
  ) {
    reasons.push("Spend cadence and contract value differ by more than 20%.");
  }

  if (!contract.autoRenew) {
    reasons.push("Auto-renewal not stated in the uploaded file. Confirm manually.");
  }
  if (!contract.noticeDeadline) {
    reasons.push("No notice deadline found in the uploaded file.");
  }
  if (contract.verificationNote) {
    reasons.push(contract.verificationNote);
  }

  const state: VerificationState =
    reasons.length === 0
      ? "verified"
      : contract.verificationNote || !line || !contract.noticeDeadline
        ? "unverifiable"
        : "needs-review";

  return { state, reasons };
}

export function buildRenewals(
  clientId: string,
  contracts: ContractDocument[],
  spend: SpendLine[]
): Renewal[] {
  return contracts.map((contract, index) => {
    const line = matchSpendLine(contract, spend);
    const { state, reasons } = verificationFor(contract, line);
    const matchedAmountEur = line
      ? line.cadence === "monthly"
        ? line.amountEur * 12
        : line.amountEur
      : contract.annualValueEur;

    return {
      id: `${clientId}-r${index + 1}`,
      clientId,
      contract,
      spendLineId: line?.id,
      matchedAmountEur,
      matchConfidence: line ? (normalize(contract.vendor) === normalize(line.vendor) ? 0.96 : 0.73) : 0.42,
      verification: state,
      verificationReasons: reasons,
    };
  });
}

export function draftNextStep(renewal: Renewal, decision: Decision): NextStep {
  const vendor = renewal.contract.vendor;
  const deadline = renewal.contract.noticeDeadline;

  const byDecision: Record<Decision, Pick<NextStep, "action" | "reason">> = {
    keep: {
      action: `Confirm ${vendor} renewal and file the accepted price change.`,
      reason: "The owner decided to keep the tool. Capture the renewal so the next notice window is not missed.",
    },
    cut: {
      action: `Prepare the non-renewal notice for ${vendor} and route it to the tool owner.`,
      reason: `A cancellation must land before ${deadline}. The draft stays internal until a human approves it.`,
    },
    renegotiate: {
      action: `Draft a renegotiation brief for ${vendor} with target price and walk-away terms.`,
      reason: "The owner wants better terms. Negotiation positions need human sign-off before any message leaves Reqflow.",
    },
  };

  return {
    id: `step-${renewal.id}`,
    renewalId: renewal.id,
    ...byDecision[decision],
    dueBefore: deadline,
    status: "draft",
    external: decision !== "keep",
  };
}

export function clientAtRisk(renewals: Renewal[]): number {
  return renewals
    .filter((renewal) => renewal.verification !== "verified" && !renewal.decision)
    .reduce((total, renewal) => total + renewal.matchedAmountEur, 0);
}

export function nearestDeadline(renewals: Renewal[]): string {
  return renewals
    .map((renewal) => renewal.contract.noticeDeadline)
    .filter(Boolean)
    .sort()[0] ?? formatISO(addDays(new Date(), 60), { representation: "date" });
}

export function buildClients(
  data: Array<{ client: Omit<Client, "contractCount" | "reviewedCount" | "annualSpendEur" | "atRiskEur" | "nearestDeadline" | "pendingDecisions">; renewals: Renewal[] }>
): Client[] {
  return data.map(({ client, renewals }) => ({
    ...client,
    contractCount: renewals.length,
    reviewedCount: renewals.filter((r) => r.verification === "verified").length,
    annualSpendEur: renewals.reduce((total, r) => total + r.matchedAmountEur, 0),
    atRiskEur: clientAtRisk(renewals),
    nearestDeadline: nearestDeadline(renewals),
    pendingDecisions: renewals.filter((r) => !r.decision).length,
  }));
}
