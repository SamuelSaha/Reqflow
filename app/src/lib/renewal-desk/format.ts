import { differenceInDays, format, parseISO } from "date-fns";
import type { Renewal } from "./types";

export function eur(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function shortDate(value: string): string {
  if (!value) return "Date missing";
  const parsed = parseISO(value);
  return Number.isNaN(parsed.getTime()) ? value : format(parsed, "d MMM yyyy");
}

export function daysLeft(value: string): number {
  if (!value) return Number.POSITIVE_INFINITY;
  const parsed = parseISO(value);
  return Number.isNaN(parsed.getTime()) ? Number.POSITIVE_INFINITY : differenceInDays(parsed, new Date());
}

export function deadlineTone(value: string): "critical" | "soon" | "later" {
  const days = daysLeft(value);
  if (days <= 7) return "critical";
  if (days <= 30) return "soon";
  return "later";
}

export function verificationLabel(state: Renewal["verification"]): string {
  if (state === "verified") return "Verified";
  if (state === "needs-review") return "Needs review";
  return "Cannot verify";
}

export function verificationClass(state: Renewal["verification"]): string {
  if (state === "verified") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (state === "needs-review") return "bg-amber-50 text-amber-800 border-amber-200";
  return "bg-red-50 text-red-700 border-red-200";
}

export function decisionLabel(decision?: Renewal["decision"]): string {
  if (!decision) return "Undecided";
  return decision.charAt(0).toUpperCase() + decision.slice(1);
}
