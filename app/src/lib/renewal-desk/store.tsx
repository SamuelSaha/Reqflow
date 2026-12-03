"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { buildClients, buildRenewals, draftNextStep } from "./matching";
import { seedClients, seedOwners, seedSources } from "./seed";
import type {
  AuditUpload,
  Client,
  ContractDocument,
  Decision,
  NextStep,
  Renewal,
  SpendLine,
} from "./types";

const STORAGE_KEY = "reqflow-renewal-desk-v1";

interface DeskSources {
  contracts: ContractDocument[];
  spend: SpendLine[];
}

interface DeskData {
  renewals: Record<string, Renewal[]>;
  sources: Record<string, DeskSources>;
  uploads: AuditUpload[];
}

interface RenewalDeskState {
  clients: Client[];
  renewals: Record<string, Renewal[]>;
  owners: typeof seedOwners;
  uploads: AuditUpload[];
  sources: Record<string, DeskSources>;
  hydrated: boolean;
  assignOwner: (renewalId: string, ownerId: string) => void;
  recordDecision: (renewalId: string, decision: Decision, notes: string) => void;
  approveStep: (stepId: string) => void;
  applyUpload: (
    clientId: string,
    contracts: ContractDocument[],
    spend: SpendLine[],
    fileNames: { contracts: string[]; spend?: string }
  ) => void;
  reset: () => void;
}

const RenewalDeskContext = createContext<RenewalDeskState | null>(null);

const cloneSeedRenewals = () =>
  Object.fromEntries(
    seedClients.map(({ client, renewals }) => [
      client.id,
      renewals.map((renewal) => ({ ...renewal })),
    ])
  ) as Record<string, Renewal[]>;

const cloneSeedSources = () =>
  Object.fromEntries(
    Object.entries(seedSources).map(([clientId, source]) => [
      clientId,
      {
        contracts: source.contracts.map((contract) => ({ ...contract })),
        spend: source.spend.map((line) => ({ ...line })),
      },
    ])
  ) as Record<string, DeskSources>;

const seedData: DeskData = {
  renewals: cloneSeedRenewals(),
  sources: cloneSeedSources(),
  uploads: [],
};

function restoreState(): DeskData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DeskData;
    if (
      !parsed ||
      typeof parsed.renewals !== "object" ||
      typeof parsed.sources !== "object" ||
      !Array.isArray(parsed.uploads)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

let snapshot: DeskData =
  typeof window === "undefined" ? seedData : restoreState() ?? seedData;

const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => snapshot;
const getServerSnapshot = () => seedData;

function update(updater: (current: DeskData) => DeskData): void {
  const next = updater(snapshot);
  snapshot = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Private browsing can block storage. The in-memory state still works.
    }
  }
  listeners.forEach((listener) => listener());
}

const ownerKey = (vendor: string) =>
  vendor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

function carryDecisions(next: Renewal[], previous: Renewal[]): Renewal[] {
  return next.map((renewal, index) => {
    const old =
      previous[index] ??
      previous.find((item) => ownerKey(item.contract.vendor) === ownerKey(renewal.contract.vendor));
    if (!old) return renewal;
    return {
      ...renewal,
      ownerId: old.ownerId,
      decision: old.decision,
      decisionNotes: old.decisionNotes,
      decidedAt: old.decidedAt,
      nextStep: old.nextStep?.renewalId === renewal.id ? old.nextStep : undefined,
    };
  });
}

export function RenewalDeskProvider({ children }: { children: React.ReactNode }) {
  const data = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const value = useMemo<RenewalDeskState>(() => {
    const findRenewal = (id: string) => {
      for (const list of Object.values(data.renewals)) {
        const found = list.find((renewal) => renewal.id === id);
        if (found) return found;
      }
      return undefined;
    };

    const updateRenewal = (id: string, updater: (renewal: Renewal) => Renewal) =>
      update((current) => ({
        ...current,
        renewals: Object.fromEntries(
          Object.entries(current.renewals).map(([clientId, list]) => [
            clientId,
            list.map((renewal) => (renewal.id === id ? updater(renewal) : renewal)),
          ])
        ),
      }));

    return {
      ...data,
      hydrated: true,
      owners: seedOwners,
      clients: buildClients(
        seedClients.map(({ client }) => ({
          client,
          renewals: data.renewals[client.id] ?? [],
        }))
      ),
      assignOwner: (renewalId, ownerId) =>
        updateRenewal(renewalId, (renewal) => ({ ...renewal, ownerId })),
      recordDecision: (renewalId, decision, notes) => {
        const renewal = findRenewal(renewalId);
        if (!renewal) return;
        updateRenewal(renewalId, (current) => ({
          ...current,
          decision,
          decisionNotes: notes,
          decidedAt: new Date().toISOString(),
          nextStep: draftNextStep(current, decision),
        }));
      },
      approveStep: (stepId) => {
        const match = Object.values(data.renewals)
          .flat()
          .find((renewal) => renewal.nextStep?.id === stepId);
        if (match) {
          updateRenewal(match.id, (renewal) => ({
            ...renewal,
            nextStep: { ...renewal.nextStep!, status: "approved" as const },
          }));
        }
      },
      applyUpload: (clientId, contracts, spend, fileNames) =>
        update((current) => {
          const existing = current.sources[clientId] ?? { contracts: [], spend: [] };
          const sources: DeskSources = {
            contracts: contracts.length ? contracts : existing.contracts,
            spend: spend.length ? spend : existing.spend,
          };
          return {
            renewals: {
              ...current.renewals,
              [clientId]: carryDecisions(
                buildRenewals(clientId, sources.contracts, sources.spend),
                current.renewals[clientId] ?? []
              ),
            },
            sources: { ...current.sources, [clientId]: sources },
            uploads: [
              {
                clientId,
                contractsFileName: fileNames.contracts.join(", "),
                spendFileName: fileNames.spend ?? "",
                contractCount: contracts.length,
                spendCount: spend.length,
                createdAt: new Date().toISOString(),
              },
              ...current.uploads,
            ],
          };
        }),
      reset: () =>
        update(() => ({
          renewals: cloneSeedRenewals(),
          sources: cloneSeedSources(),
          uploads: [],
        })),
    };
  }, [data]);

  return <RenewalDeskContext.Provider value={value}>{children}</RenewalDeskContext.Provider>;
}

export function useRenewalDesk() {
  const context = useContext(RenewalDeskContext);
  if (!context) throw new Error("useRenewalDesk must be used inside RenewalDeskProvider");
  return context;
}

export function allRenewals(renewals: Record<string, Renewal[]>): Renewal[] {
  return Object.values(renewals).flat();
}

export function nextSteps(renewals: Record<string, Renewal[]>): NextStep[] {
  return allRenewals(renewals)
    .map((renewal) => renewal.nextStep)
    .filter((step): step is NextStep => Boolean(step));
}
