"use client";

import Link from "next/link";
import { ExternalLink, FileText, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { VerificationBadge } from "./VerificationBadge";
import { shortDate } from "@/lib/renewal-desk/format";
import type { Renewal } from "@/lib/renewal-desk/types";

function clauseHref(clientId: string, renewal: Renewal): string {
  const anchor = renewal.contract.clause.clauseAnchor ?? "";
  const query = anchor.includes("?") ? anchor.split("?")[1] : anchor.replace(/^#/, "");
  const params = new URLSearchParams(query);
  const requested =
    params.get("clause") ?? params.get("section") ?? renewal.contract.clause.location;
  const documentName = renewal.contract.clause.sourceDocument || renewal.contract.fileName;
  return `/dashboard/renewal-desk/${clientId}/documents/${encodeURIComponent(
    documentName
  )}?clause=${encodeURIComponent(requested)}&renewal=${encodeURIComponent(renewal.id)}`;
}

export function ClauseEvidencePanel({
  clientId,
  renewal,
}: {
  clientId: string;
  renewal: Renewal;
}) {
  const { contract } = renewal;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Clause evidence</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <FileText className="h-3 w-3" aria-hidden="true" />
            <span className="truncate">{contract.clause.sourceDocument}</span>
            <span aria-hidden="true">·</span>
            <span>{contract.clause.location}</span>
          </div>
          <p className="mt-2 text-sm font-medium text-slate-900">{contract.clause.label}</p>
          <blockquote className="mt-2 border-l-2 border-blue-500 pl-3 text-sm leading-relaxed text-slate-700">
            {contract.clause.quote}
          </blockquote>
          <Link
            href={clauseHref(clientId, renewal)}
            className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
          >
            Open exact clause
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </Link>
          <p className="mt-1 text-xs text-slate-400">Opens the clause in the source document viewer</p>
        </div>

        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-xs text-slate-500">Renewal date</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{shortDate(contract.renewalDate)}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Last date to cancel</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{shortDate(contract.noticeDeadline)}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Notice period</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{contract.noticePeriodDays} days</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Auto-renew stated</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{contract.autoRenew ? "Yes" : "Not found"}</dd>
          </div>
        </dl>

        <div className="rounded-lg border border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-900">Verification</p>
            <VerificationBadge state={renewal.verification} />
          </div>
          {renewal.verificationReasons.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {renewal.verificationReasons.map((reason) => (
                <li key={reason} className="flex gap-2 text-xs text-slate-700">
                  <ShieldAlert className="mt-0.5 h-3 w-3 flex-shrink-0 text-amber-600" aria-hidden="true" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-slate-600">
              Vendor, amount, and notice clause all matched from the supplied files.
            </p>
          )}
          <p className="mt-3 text-xs text-slate-500">
            Match confidence: {Math.round(renewal.matchConfidence * 100)}%. Human review required before action.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
