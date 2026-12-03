/**
 * Renewal desk domain types.
 * The pilot is deliberately client-side: it models the CFO review workflow
 * without a bank connection, payments, or a new procurement pipeline.
 */

export type Decision = "keep" | "cut" | "renegotiate";
export type VerificationState = "verified" | "needs-review" | "unverifiable";

export interface ClauseEvidence {
  label: string;
  quote: string;
  sourceDocument: string;
  location: string;
  clauseAnchor: string;
}

export interface SpendLine {
  id: string;
  vendor: string;
  description: string;
  amountEur: number;
  cadence: "monthly" | "annual";
}

export interface ContractDocument {
  id: string;
  vendor: string;
  title: string;
  fileName: string;
  autoRenew: boolean;
  annualValueEur: number;
  renewalDate: string;
  noticeDeadline: string;
  noticePeriodDays: number;
  clause: ClauseEvidence;
  verificationNote?: string;
}

export interface Renewal {
  id: string;
  clientId: string;
  contract: ContractDocument;
  spendLineId?: string;
  matchedAmountEur: number;
  matchConfidence: number;
  verification: VerificationState;
  verificationReasons: string[];
  ownerId?: string;
  decision?: Decision;
  decisionNotes?: string;
  decidedAt?: string;
  nextStep?: NextStep;
}

export interface NextStep {
  id: string;
  renewalId: string;
  action: string;
  reason: string;
  dueBefore: string;
  status: "draft" | "approved";
  external: boolean;
}

export interface Client {
  id: string;
  name: string;
  contact: string;
  jurisdiction: "France";
  contractCount: number;
  reviewedCount: number;
  annualSpendEur: number;
  atRiskEur: number;
  nearestDeadline: string;
  pendingDecisions: number;
}

export interface AuditUpload {
  clientId: string;
  contractsFileName: string;
  spendFileName: string;
  contractCount: number;
  spendCount: number;
  createdAt: string;
}
