"use client";

import { useState } from "react";
import { CheckCircle2, LockKeyhole, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useRenewalDesk } from "@/lib/renewal-desk/store";
import { shortDate } from "@/lib/renewal-desk/format";
import type { Decision, Renewal } from "@/lib/renewal-desk/types";

const decisions: Array<{ value: Decision; label: string; help: string }> = [
  { value: "keep", label: "Keep", help: "Renew as agreed and record the price change." },
  { value: "cut", label: "Cut", help: "Stop the renewal before the notice deadline." },
  { value: "renegotiate", label: "Renegotiate", help: "Ask for better terms before the deadline." },
];

export function DecisionPanel({ renewal }: { renewal: Renewal }) {
  const { owners, assignOwner, recordDecision, approveStep } = useRenewalDesk();
  const [decision, setDecision] = useState<Decision>(renewal.decision ?? "keep");
  const [notes, setNotes] = useState(renewal.decisionNotes ?? "");

  const canRecord = notes.trim().length >= 10;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Decision and next step</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="owner">Who owns this tool?</Label>
          <Select
            value={renewal.ownerId ?? ""}
            onValueChange={(value) => assignOwner(renewal.id, value)}
          >
            <SelectTrigger id="owner">
              <SelectValue placeholder="Assign a decision owner" />
            </SelectTrigger>
            <SelectContent>
              {owners.map((owner) => (
                <SelectItem key={owner.id} value={owner.id}>
                  {owner.name} - {owner.role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-slate-900">What should happen?</legend>
          <div className="grid gap-2">
            {decisions.map((option) => (
              <label
                key={option.value}
                className={`flex cursor-pointer gap-3 rounded-lg border p-3 transition-colors ${
                  decision === option.value
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <input
                  type="radio"
                  name={`decision-${renewal.id}`}
                  className="mt-1 accent-blue-600"
                  checked={decision === option.value}
                  onChange={() => setDecision(option.value)}
                />
                <span>
                  <span className="block text-sm font-medium text-slate-900">{option.label}</span>
                  <span className="block text-xs text-slate-600">{option.help}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="space-y-2">
          <Label htmlFor="decision-notes">Why this decision?</Label>
          <Textarea
            id="decision-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={3}
            placeholder="Record the reason and any context the CFO should keep."
          />
          <p className="text-xs text-slate-500">Minimum 10 characters. Kept in the audit trail.</p>
        </div>

        <Button
          className="w-full"
          disabled={!canRecord}
          onClick={() => recordDecision(renewal.id, decision, notes.trim())}
        >
          {renewal.decision ? "Update decision" : "Record decision"}
        </Button>

        {renewal.nextStep && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2">
              <LockKeyhole className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-900">Drafted next step</p>
              <span className="ml-auto text-xs text-slate-500">
                Due {shortDate(renewal.nextStep.dueBefore)}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-800">{renewal.nextStep.action}</p>
            <p className="mt-1 text-xs text-slate-600">{renewal.nextStep.reason}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {renewal.nextStep.status === "draft" ? (
                <Button size="sm" onClick={() => approveStep(renewal.nextStep!.id)}>
                  <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
                  Approve internally
                </Button>
              ) : (
                <BadgeApproved />
              )}
              {renewal.nextStep.external && (
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Send className="h-3 w-3" aria-hidden="true" />
                  External sending stays disabled
                </span>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function BadgeApproved() {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
      Approved internally
    </span>
  );
}
