"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useRenewalDesk } from "@/lib/renewal-desk/store";
import { sourceDocuments, type SourceClause } from "@/lib/renewal-desk/sources";

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export default function SourceDocumentPage({
  params,
  searchParams,
}: {
  params: Promise<{ clientId: string; documentId: string }>;
  searchParams: Promise<{ clause?: string | string[]; renewal?: string | string[] }>;
}) {
  const { clientId, documentId } = use(params);
  const query = use(searchParams);
  const { renewals } = useRenewalDesk();
  const clientRenewals = renewals[clientId] ?? [];
  const renewalId = first(query.renewal);
  const renewal =
    clientRenewals.find((item) => item.id === renewalId) ??
    clientRenewals.find(
      (item) => normalize(item.contract.clause.sourceDocument) === normalize(documentId)
    );

  const document =
    sourceDocuments[documentId] ??
    Object.entries(sourceDocuments).find(([key]) => normalize(key) === normalize(documentId))?.[1];

  const requested = first(query.clause);
  const sections: SourceClause[] = document?.sections ??
    (renewal
      ? [
          {
            id: "uploaded-clause",
            label: renewal.contract.clause.label,
            page: renewal.contract.clause.location,
            quote: renewal.contract.clause.quote,
          },
        ]
      : []);

  const selected =
    sections.find(
      (section) =>
        normalize(section.id) === normalize(requested) ||
        normalize(section.label).includes(normalize(requested)) ||
        normalize(section.page).includes(normalize(requested))
    ) ?? sections[0];

  const backHref = renewal
    ? `/dashboard/renewal-desk/${clientId}/${renewal.id}`
    : `/dashboard/renewal-desk/${clientId}`;

  return (
    <div className="space-y-6">
      <Link href={backHref} className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900">
        <ArrowLeft className="mr-1 h-4 w-4" aria-hidden="true" />
        Back to {renewal ? renewal.contract.vendor : "client audit"}
      </Link>

      <header className="border-b border-slate-200 pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="border-slate-200 text-slate-600">
            Source document
          </Badge>
          {document ? (
            <Badge variant="pill" className="border-emerald-200 bg-emerald-50 text-emerald-700">
              Pilot excerpt
              </Badge>
          ) : (
            <Badge variant="pill" className="border-amber-200 bg-amber-50 text-amber-800">
              Uploaded register
              </Badge>
          )}
        </div>
        <h1 className="mt-3 break-words text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
          {document?.title ?? renewal?.contract.clause.sourceDocument ?? documentId}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {document?.subtitle ?? "Clause text supplied in the client upload. Verify against the signed document."}
        </p>
      </header>

      {!selected ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-lg font-medium text-slate-900">No clause text available</p>
            <p className="mt-2 text-sm text-slate-600">
              The audit has no clause for this document yet. Return to the renewal and add the source text.
            </p>
            <Link href={backHref} className="mt-4 inline-block">
              <Button>Back</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <nav aria-label="Document clauses" className="space-y-1">
            {sections.map((section) => {
              const active = section.id === selected.id;
              return (
                <Link
                  key={section.id}
                  href={`/dashboard/renewal-desk/${clientId}/documents/${encodeURIComponent(
                    documentId
                  )}?clause=${encodeURIComponent(section.id)}&renewal=${encodeURIComponent(renewalId)}`}
                  className={`block rounded-lg border px-3 py-2 text-sm ${
                    active
                      ? "border-blue-500 bg-blue-50 font-medium text-blue-700"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  {section.label}
                  <span className="mt-0.5 block text-xs text-slate-500">{section.page}</span>
                </Link>
              );
            })}
          </nav>

          <Card>
            <CardContent className="space-y-4 p-5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <FileText className="h-3 w-3" aria-hidden="true" />
                <span className="break-all">{document?.fileName ?? documentId}</span>
                <span aria-hidden="true">·</span>
                <span>{selected.page}</span>
              </div>
              <h2 className="text-lg font-semibold text-slate-900">{selected.label}</h2>
              <blockquote className="rounded-lg border-l-2 border-blue-500 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800">
                {selected.quote}
              </blockquote>
              {!document && (
                <div className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  <ShieldAlert className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                  <p>
                    This text came from the upload register, not a parsed PDF. Check it against the signed
                    contract before acting.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
