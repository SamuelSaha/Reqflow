"use client";

import Link from "next/link";
import { ArrowRight, Building2, CalendarClock, CircleAlert, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRenewalDesk, allRenewals } from "@/lib/renewal-desk/store";
import { daysLeft, eur, shortDate } from "@/lib/renewal-desk/format";

export default function RenewalDeskPage() {
  const { clients, renewals } = useRenewalDesk();
  const active = allRenewals(renewals);
  const needingReview = active.filter((renewal) => renewal.verification !== "verified");
  const atRisk = needingReview.reduce((sum, renewal) => sum + renewal.matchedAmountEur, 0);
  const soonest = active.reduce(
    (min, renewal) => Math.min(min, daysLeft(renewal.contract.noticeDeadline)),
    Number.POSITIVE_INFINITY
  );

  return (
    <div className="space-y-8">
      <header className="border-b border-slate-200 pb-6">
        <Badge variant="outline" className="border-blue-200 bg-blue-50 text-blue-700">
          Renewal desk · France pilot
        </Badge>
        <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
          Know what your clients will pay for again before it&apos;s too late to change it.
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-slate-600 md:text-base">
          One desk across your clients. See the amount, the last date to cancel, and the exact clause before anyone decides.
        </p>
      </header>

      <section aria-label="Portfolio summary" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-slate-500">Clients</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{clients.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-slate-500">Contracts reviewed</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{active.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-slate-500">Amount needing verification</p>
            <p className="mt-1 text-2xl font-semibold text-amber-700">{eur(atRisk)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-slate-500">Nearest notice deadline</p>
            <p className="mt-1 text-2xl font-semibold text-red-700">
              {Number.isFinite(soonest) ? `${soonest} days` : "None"}
            </p>
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="clients-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="clients-heading" className="text-lg font-semibold text-slate-900">Client portfolio</h2>
          <p className="text-xs text-slate-500">France · human approval before any external action</p>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {clients.map((client) => (
            <Link
              key={client.id}
              href={`/dashboard/renewal-desk/${client.id}`}
              className="group rounded-xl border border-slate-200 bg-white transition-colors hover:border-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <Card className="border-0 shadow-none">
                <CardHeader className="flex flex-row items-start justify-between gap-4">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base text-slate-900">
                      <Building2 className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      {client.name}
                    </CardTitle>
                    <p className="mt-1 text-xs text-slate-500">{client.contact} · {client.jurisdiction}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </CardHeader>
                <CardContent>
                  <dl className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="text-xs text-slate-500">Annual spend</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">{eur(client.annualSpendEur)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Needs verification</dt>
                      <dd className="mt-0.5 font-medium text-amber-700">{eur(client.atRiskEur)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Decisions pending</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">{client.pendingDecisions}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Next deadline</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">{shortDate(client.nearestDeadline)}</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section aria-label="How the desk works" className="grid gap-3 md:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <CircleAlert className="h-5 w-5 text-amber-600" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-slate-900">1. Match contracts to spend</p>
          <p className="mt-1 text-xs text-slate-600">Amounts come from the export. Anything uncertain is flagged, never guessed.</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <CalendarClock className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-slate-900">2. Assign the decision</p>
          <p className="mt-1 text-xs text-slate-600">The person who owns the tool records keep, cut, or renegotiate.</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-slate-900">3. Approve before action</p>
          <p className="mt-1 text-xs text-slate-600">Next steps are drafts. Reqflow never sends externally without human approval.</p>
        </div>
      </section>
    </div>
  );
}
