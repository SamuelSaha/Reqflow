"use client";

import { AlertTriangle, CheckCircle2, ShieldQuestion } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { verificationClass, verificationLabel } from "@/lib/renewal-desk/format";
import type { Renewal } from "@/lib/renewal-desk/types";

export function VerificationBadge({ state }: { state: Renewal["verification"] }) {
  const Icon = state === "verified" ? CheckCircle2 : state === "needs-review" ? ShieldQuestion : AlertTriangle;
  return (
    <Badge variant="pill" className={cn("gap-1 border font-medium", verificationClass(state))}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      {verificationLabel(state)}
    </Badge>
  );
}
