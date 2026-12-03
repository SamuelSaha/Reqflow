"use client";

import Link from "next/link";
import { ArrowRight, Building2, Clock3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { VerificationBadge } from "./VerificationBadge";
import { daysLeft, decisionLabel, eur, shortDate } from "@/lib/renewal-desk/format";
import type { Renewal } from "@/lib/renewal-desk/types";

function deadlineClass(value: string) {
  const days = daysLeft(value);
  if (days <= 7) return "bg-red-50 text-red-700 border-red-200";
  if (days <= 30) return "bg-amber-50 text-amber-800 border-amber-200";
  return "bg-slate-50 text-slate-600 border-slate-200";
}

export function RenewalRow({ renewal, clientId }: { renewal: Renewal; clientId: string }) {
  const remaining = daysLeft(renewal.contract.noticeDeadline);
  return (
    <Link
      href={`/dashboard/renewal-desk/${clientId}/${renewal.id}`}
      className="grid grid-cols-1 gap-3 border-b border-slate-200 px-4 py-4 transition-colors last:border-b-0 hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 md:grid-cols-[minmax(220px,1.6fr)_repeat(3,minmax(110px,1fr))_auto] md:items-center md:gap-4"
    >
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-slate-900">{renewal.contract.vendor}</p>
        <p className="mt-0.5 truncate text-xs text-slate-500">{renewal.contract.title}</p>
      </div>
      <div>
        <p className="text-sm font-medium text-slate-900">{eur(renewal.matchedAmountEur)}</p>
        <p className="text-xs text-slate-500">
          {renewal.spendLineId ? "Matched to spend export" : "Contract value only"}
        </p>
      </div>
      <div>
        <Badge variant="pill" className={`gap-1 border font-medium ${deadlineClass(renewal.contract.noticeDeadline)}`}>
          <Clock3 className="h-3 w-3" aria-hidden="true" />
          {remaining < 0 ? "Deadline passed" : remaining === 0 ? "Due today" : `${remaining} days`}
        </Badge>
        <p className="mt-1 text-xs text-slate-500">Cancel by {shortDate(renewal.contract.noticeDeadline)}</p>
      </div>
      <div>
        <VerificationBadge state={renewal.verification} />
        <p className="mt-1 text-xs text-slate-500">
          {renewal.decision ? decisionLabel(renewal.decision) : "No decision yet"}
        </p>
      </div>
      <div className="flex items-center justify-between gap-2 md:justify-end">
        <span className="inline-flex items-center gap-1 text-xs text-slate-500 md:hidden">
          <Building2 className="h-3 w-3" aria-hidden="true" />
          Open file
        </span>
        <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
      </div>
    </Link>
  );
}
