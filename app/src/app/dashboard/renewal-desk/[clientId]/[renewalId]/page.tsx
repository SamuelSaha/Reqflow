"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ClauseEvidencePanel } from "@/components/renewal-desk/ClauseEvidencePanel";
import { DecisionPanel } from "@/components/renewal-desk/DecisionPanel";
import { VerificationBadge } from "@/components/renewal-desk/VerificationBadge";
import { useRenewalDesk } from "@/lib/renewal-desk/store";
import { daysLeft, eur, shortDate } from "@/lib/renewal-desk/format";
import { decisionLabel } from "@/lib/renewal-desk/format";

export default function RenewalDetailPage({
  params,
}: {
  params: Promise<{ clientId: string; renewalId: string }>;
}) {
  const { clientId, renewalId } = use(params);
  const { clients, renewals } = useRenewalDesk();
  const client = clients.find((item) => item.id === clientId);
  const renewal = (renewals[clientId] ?? []).find((item) => item.id === renewalId);

  if (!renewal || !client) {
    return (
      <div className="space-y-4">
        <Link href={`/dashboard/renewal-desk/${clientId}`} className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900">
          <ArrowLeft className="mr-1 h-4 w-4" aria-hidden="true" />
          Back to client audit
        </Link>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-lg font-medium text-slate-900">Renewal not found</p>
            <Link href={`/dashboard/renewal-desk/${clientId}`} className="mt-4 inline-block">
              <Button>Back to client audit</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const remaining = daysLeft(renewal.contract.noticeDeadline);

  return (
    <div className="space-y-6">
      <Link href={`/dashboard/renewal-desk/${clientId}`} className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900">
        <ArrowLeft className="mr-1 h-4 w-4" aria-hidden="true" />
        Back to {client.name}
      </Link>

      <header className="border-b border-slate-200 pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="border-slate-200 text-slate-600">{client.name}</Badge>
              <VerificationBadge state={renewal.verification} />
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
              {renewal.contract.vendor}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{renewal.contract.title}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-right">
            <p className="text-xs text-slate-500">Recurring amount</p>
            <p className="text-2xl font-semibold text-slate-900">{eur(renewal.matchedAmountEur)}</p>
            <p className="mt-1 text-xs text-slate-500">
              {remaining < 0 ? "Deadline passed" : `${remaining} days to decide`}
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-600">
          <span>Last date to cancel: <strong className="text-slate-900">{shortDate(renewal.contract.noticeDeadline)}</strong></span>
          <span>Renewal date: <strong className="text-slate-900">{shortDate(renewal.contract.renewalDate)}</strong></span>
          <span>Decision: <strong className="text-slate-900">{decisionLabel(renewal.decision)}</strong></span>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <ClauseEvidencePanel clientId={clientId} renewal={renewal} />
        </div>
        <div className="space-y-6">
          <DecisionPanel
            key={`${renewal.id}:${renewal.decision ?? ""}:${renewal.decisionNotes ?? ""}`}
            renewal={renewal}
          />
        </div>
      </div>
    </div>
  );
}
