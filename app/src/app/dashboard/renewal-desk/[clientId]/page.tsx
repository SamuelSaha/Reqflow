"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RenewalRow } from "@/components/renewal-desk/RenewalRow";
import { UploadPanel } from "@/components/renewal-desk/UploadPanel";
import { useRenewalDesk } from "@/lib/renewal-desk/store";
import { eur } from "@/lib/renewal-desk/format";

export default function ClientAuditPage({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = use(params);
  const { clients, renewals } = useRenewalDesk();
  const client = clients.find((item) => item.id === clientId);
  const clientRenewals = renewals[clientId] ?? [];

  if (!client) {
    return (
      <div className="space-y-4">
        <Link href="/dashboard/renewal-desk" className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900">
          <ArrowLeft className="mr-1 h-4 w-4" aria-hidden="true" />
          Back to portfolio
        </Link>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-lg font-medium text-slate-900">Client not found</p>
            <Link href="/dashboard/renewal-desk" className="mt-4 inline-block">
              <Button>Back to portfolio</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/dashboard/renewal-desk" className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900">
        <ArrowLeft className="mr-1 h-4 w-4" aria-hidden="true" />
        Back to portfolio
      </Link>

      <header className="border-b border-slate-200 pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Badge variant="outline" className="border-blue-200 bg-blue-50 text-blue-700">Client audit</Badge>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">{client.name}</h1>
            <p className="mt-1 text-sm text-slate-600">{client.contact} · {client.jurisdiction}</p>
          </div>
          <div className="flex gap-6 text-right">
            <div>
              <p className="text-xs text-slate-500">Annual spend</p>
              <p className="text-lg font-semibold text-slate-900">{eur(client.annualSpendEur)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Needs verification</p>
              <p className="text-lg font-semibold text-amber-700">{eur(client.atRiskEur)}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-labelledby="renewals-heading" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 id="renewals-heading" className="text-lg font-semibold text-slate-900">
              Renewal review ({clientRenewals.length})
            </h2>
            <p className="text-xs text-slate-500">Select a contract to see the clause and decide</p>
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="hidden grid-cols-[minmax(220px,1.6fr)_repeat(3,minmax(110px,1fr))_auto] gap-4 border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-500 md:grid">
              <span>Tool / contract</span>
              <span>Amount</span>
              <span>Notice window</span>
              <span>Verification</span>
              <span className="sr-only">Open</span>
            </div>
            {clientRenewals.map((renewal) => (
              <RenewalRow key={renewal.id} renewal={renewal} clientId={clientId} />
            ))}
          </div>
        </section>

        <aside aria-label="Upload client files">
          <UploadPanel clientId={clientId} />
        </aside>
      </div>
    </div>
  );
}
