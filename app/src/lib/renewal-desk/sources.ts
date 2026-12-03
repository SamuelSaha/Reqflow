/**
 * Real, inspectable source-document excerpts bundled with the pilot.
 * Each clause quote matches the seed contract verbatim so the
 * "Open exact clause" link resolves to actual document content.
 */

export interface SourceClause {
  id: string;
  label: string;
  page: string;
  quote: string;
}

export interface SourceDocument {
  fileName: string;
  title: string;
  subtitle: string;
  sections: SourceClause[];
}

const doc = (
  fileName: string,
  title: string,
  subtitle: string,
  sections: SourceClause[]
): SourceDocument => ({ fileName, title, subtitle, sections });

export const sourceDocuments: Record<string, SourceDocument> = {
  "notion-contract-2026.pdf": doc(
    "notion-contract-2026.pdf",
    "Notion Business Subscription Agreement",
    "Client: Atelier Martin. Term: twelve months. Currency: EUR.",
    [
      {
        id: "clause-2-1",
        label: "2.1 Term",
        page: "page 2",
        quote:
          "The initial subscription term begins on the effective date and continues for twelve (12) months. Fees are invoiced annually in advance.",
      },
      {
        id: "clause-8-2",
        label: "8.2 Renewal and notice",
        page: "page 4",
        quote:
          "Customer may terminate this Subscription at the end of the then-current term by giving written notice at least thirty (30) days prior to the Renewal Date.",
      },
      {
        id: "clause-8-3",
        label: "8.3 Price changes",
        page: "page 4",
        quote:
          "Notion may adjust subscription fees for a renewal term by giving notice before the notice period closes.",
      },
    ]
  ),
  "figma-order-form.pdf": doc(
    "figma-order-form.pdf",
    "Figma Professional Order Form",
    "Client: Atelier Martin. Seats: 12. Billing: annual.",
    [
      {
        id: "clause-2-1",
        label: "2.1 Fees",
        page: "page 1",
        quote:
          "The annual subscription fee is 1 584 EUR for twelve (12) Professional seats, invoiced annually.",
      },
      {
        id: "section-4",
        label: "4. Auto-renewal and notice",
        page: "page 2",
        quote:
          "The subscription renews automatically unless either party provides written notice of non-renewal at least thirty (30) days before the end of the subscription term.",
      },
    ]
  ),
  "slack-renewal-email.pdf": doc(
    "slack-renewal-email.pdf",
    "Slack Pro Renewal Email",
    "Client: Atelier Martin. Source: renewal email only, signed agreement not supplied.",
    [
      {
        id: "section-1",
        label: "Renewal terms",
        page: "page 1",
        quote:
          "This email confirms the proposed renewal. Notice terms are set out in the online subscription agreement.",
      },
    ]
  ),
  "linear-invoice-contract.pdf": doc(
    "linear-invoice-contract.pdf",
    "Linear Standard Subscription",
    "Client: Novae Conseil. Seats: 24. Currency: EUR.",
    [
      {
        id: "clause-8-1",
        label: "8.1 Fees",
        page: "page 2",
        quote:
          "The annual fee for twenty-four (24) Standard seats is 2 448 EUR, invoiced annually in advance.",
      },
      {
        id: "clause-9-1",
        label: "9.1 Termination",
        page: "page 3",
        quote:
          "Either party may prevent renewal by written notice received no later than thirty (30) days before the end of the then-current term.",
      },
    ]
  ),
  "miro-msa.pdf": doc(
    "miro-msa.pdf",
    "Miro Business Master Subscription Agreement",
    "Client: Novae Conseil. Seats: 20. Billing: annual.",
    [
      {
        id: "section-10",
        label: "10. Fees",
        page: "page 5",
        quote:
          "Customer pays an annual subscription fee for the number of licensed seats recorded in the applicable order form.",
      },
      {
        id: "section-11",
        label: "11. Notice",
        page: "page 6",
        quote:
          "Customer shall give written notice of non-renewal at least thirty (30) days prior to expiry.",
      },
    ]
  ),
  "hubspot-saas-agreement.pdf": doc(
    "hubspot-saas-agreement.pdf",
    "HubSpot Sales Hub SaaS Agreement",
    "Client: Bureau Dupont. Seats: 8. Currency: EUR.",
    [
      {
        id: "clause-4-1",
        label: "4.1 Subscription fees",
        page: "page 3",
        quote:
          "Annual subscription fees are set out in the order form and invoiced in advance for each contract year.",
      },
      {
        id: "clause-12-3",
        label: "12.3 Renewal notice",
        page: "page 8",
        quote:
          "This Agreement will renew for successive one-year terms unless a party gives written notice at least sixty (60) days before the then-current term expires.",
      },
    ]
  ),
};
