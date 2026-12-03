import { addDays, formatISO } from "date-fns";
import type { Client, ContractDocument, Renewal, SpendLine } from "./types";
import { buildRenewals } from "./matching";

const iso = (days: number) => formatISO(addDays(new Date(), days), { representation: "date" });

const contractsFor = (clientId: string): ContractDocument[] => {
  if (clientId === "atelier-martin") {
    return [
      {
        id: "am-c1",
        vendor: "Notion",
        title: "Notion Business, 18 seats",
        fileName: "notion-contract-2026.pdf",
        autoRenew: true,
        annualValueEur: 2124,
        renewalDate: iso(48),
        noticeDeadline: iso(18),
        noticePeriodDays: 30,
        clause: {
          label: "Notice period",
          quote: "Customer may terminate this Subscription at the end of the then-current term by giving written notice at least thirty (30) days prior to the Renewal Date.",
          sourceDocument: "notion-contract-2026.pdf",
          location: "page 4, clause 8.2",
          clauseAnchor: "#page=4&clause=8.2",
        },
      },
      {
        id: "am-c2",
        vendor: "Figma",
        title: "Figma Professional, 12 seats",
        fileName: "figma-order-form.pdf",
        autoRenew: true,
        annualValueEur: 1584,
        renewalDate: iso(75),
        noticeDeadline: iso(45),
        noticePeriodDays: 30,
        clause: {
          label: "Auto-renewal and notice",
          quote: "The subscription renews automatically unless either party provides written notice of non-renewal at least thirty (30) days before the end of the subscription term.",
          sourceDocument: "figma-order-form.pdf",
          location: "page 2, section 4",
          clauseAnchor: "#page=2&section=4",
        },
      },
      {
        id: "am-c3",
        vendor: "Slack",
        title: "Slack Pro, 18 users",
        fileName: "slack-renewal-email.pdf",
        autoRenew: false,
        annualValueEur: 1620,
        renewalDate: iso(32),
        noticeDeadline: iso(2),
        noticePeriodDays: 30,
        clause: {
          label: "Renewal terms",
          quote: "This email confirms the proposed renewal. Notice terms are set out in the online subscription agreement.",
          sourceDocument: "slack-renewal-email.pdf",
          location: "page 1",
          clauseAnchor: "#page=1",
        },
        verificationNote: "Renewal email only. Full signed agreement not supplied, so the notice clause cannot be verified.",
      },
    ];
  }
  if (clientId === "novae-conseil") {
    return [
      {
        id: "nc-c1",
        vendor: "Linear",
        title: "Linear Standard, 24 seats",
        fileName: "linear-invoice-contract.pdf",
        autoRenew: true,
        annualValueEur: 2448,
        renewalDate: iso(62),
        noticeDeadline: iso(32),
        noticePeriodDays: 30,
        clause: {
          label: "Termination",
          quote: "Either party may prevent renewal by written notice received no later than thirty (30) days before the end of the then-current term.",
          sourceDocument: "linear-invoice-contract.pdf",
          location: "page 3, clause 9.1",
          clauseAnchor: "#page=3&clause=9.1",
        },
      },
      {
        id: "nc-c2",
        vendor: "Miro",
        title: "Miro Business, 20 seats",
        fileName: "miro-msa.pdf",
        autoRenew: true,
        annualValueEur: 1920,
        renewalDate: iso(89),
        noticeDeadline: iso(59),
        noticePeriodDays: 30,
        clause: {
          label: "Notice",
          quote: "Customer shall give written notice of non-renewal at least thirty (30) days prior to expiry.",
          sourceDocument: "miro-msa.pdf",
          location: "page 6, section 11",
          clauseAnchor: "#page=6&section=11",
        },
      },
    ];
  }
  return [
    {
      id: "bd-c1",
      vendor: "HubSpot",
      title: "HubSpot Sales Hub, 8 seats",
      fileName: "hubspot-saas-agreement.pdf",
      autoRenew: true,
      annualValueEur: 3600,
      renewalDate: iso(110),
      noticeDeadline: iso(80),
      noticePeriodDays: 30,
      clause: {
        label: "Renewal notice",
        quote: "This Agreement will renew for successive one-year terms unless a party gives written notice at least sixty (60) days before the then-current term expires.",
        sourceDocument: "hubspot-saas-agreement.pdf",
        location: "page 8, clause 12.3",
        clauseAnchor: "#page=8&clause=12.3",
      },
    },
  ];
};

const spendFor = (clientId: string): SpendLine[] => {
  if (clientId === "atelier-martin") {
    return [
      { id: "am-s1", vendor: "Notion", description: "Notion Labs monthly invoice", amountEur: 177, cadence: "monthly" },
      { id: "am-s2", vendor: "Figma", description: "Figma annual subscription", amountEur: 1584, cadence: "annual" },
      { id: "am-s3", vendor: "Slack", description: "Slack Technologies monthly", amountEur: 135, cadence: "monthly" },
    ];
  }
  if (clientId === "novae-conseil") {
    return [
      { id: "nc-s1", vendor: "Linear", description: "Linear annual plan", amountEur: 2448, cadence: "annual" },
      { id: "nc-s2", vendor: "Miro", description: "Miro monthly seats", amountEur: 160, cadence: "monthly" },
    ];
  }
  return [{ id: "bd-s1", vendor: "HubSpot", description: "HubSpot annual", amountEur: 3600, cadence: "annual" }];
};

export const seedClients: Array<{ client: Omit<Client, "contractCount" | "reviewedCount" | "annualSpendEur" | "atRiskEur" | "nearestDeadline" | "pendingDecisions">; renewals: Renewal[] }> = [
  {
    client: { id: "atelier-martin", name: "Atelier Martin", contact: "Claire Martin", jurisdiction: "France" },
    renewals: buildRenewals("atelier-martin", contractsFor("atelier-martin"), spendFor("atelier-martin")),
  },
  {
    client: { id: "novae-conseil", name: "Novae Conseil", contact: "Hugo Bernard", jurisdiction: "France" },
    renewals: buildRenewals("novae-conseil", contractsFor("novae-conseil"), spendFor("novae-conseil")),
  },
  {
    client: { id: "bureau-dupont", name: "Bureau Dupont", contact: "Sophie Dupont", jurisdiction: "France" },
    renewals: buildRenewals("bureau-dupont", contractsFor("bureau-dupont"), spendFor("bureau-dupont")),
  },
];

export const seedSources = Object.fromEntries(
  seedClients.map(({ client, renewals }) => [
    client.id,
    {
      contracts: renewals.map((renewal) => renewal.contract),
      spend: renewals.map((renewal) => ({
        id: renewal.spendLineId ?? `seed-${renewal.id}`,
        vendor: renewal.contract.vendor,
        description: renewal.contract.title,
        amountEur: renewal.matchedAmountEur,
        cadence: "annual" as const,
      })),
    },
  ])
);

export const seedOwners = [
  { id: "claire", name: "Claire Martin", role: "Operations lead" },
  { id: "hugo", name: "Hugo Bernard", role: "Finance manager" },
  { id: "sophie", name: "Sophie Dupont", role: "Office manager" },
];
