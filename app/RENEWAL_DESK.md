# Reqflow Renewal Desk

The renewal desk is a product layer on top of the existing Reqflow prototype. It serves one job: a fractional CFO reviews several clients and sees which software contracts are about to become unavoidable costs, who decides, and what must happen before the notice deadline.

## Positioning

> Know what your clients will pay for again before it's too late to change it.

The wedge is the portfolio, not the reminder. Spendesk already has renewal alerts and approvals, and Cubbie already does agent-native procurement. Neither serves one CFO managing many clients across their existing payment and accounting setup. This pilot does not change how a client pays or books their accounts.

## Design direction

Source of truth: the existing Reqflow design tokens (`src/lib/design/tokens.ts`): blue primary, slate neutrals, warm dashboard background.

The renewal desk is an operator console, not a marketing page. It follows three grounded references:

- [Contra job list](https://mobbin.com/screens/390c7089-c134-4797-bbff-865d7ebd9a9d?utm_source=other&utm_medium=ai-assistant&utm_source_platform=mcp): compact left nav, filter chips, dense table-like rows with an owner and a row action.
- [Spellbook contract review](https://mobbin.com/screens/0997d813-6c21-471c-b0e9-052164e62fab?utm_source=other&utm_medium=ai-assistant&utm_source_platform=mcp): a single focused clause/prompt surface with verbatim source language.
- [Upwork Direct Contracts](https://mobbin.com/screens/96e1fe4d-806c-4784-9b6d-0c694810d4ac?utm_source=other&utm_medium=ai-assistant&utm_source_platform=mcp): status tabs and one unmistakable primary action.

Anti-reference: generic AI dashboard slop. No gradient hero, no glassmorphism, no glow blobs, no fake proof badges. Risk states use semantic amber/red and carry explicit reasons.

treg was consulted for a design-reference endpoint. Its catalog returned only generic screenshot APIs (`verdict: closest`), so paid calls were skipped and Mobbin was used directly. No third-party API spend was incurred.

## User flow (end to end)

1. **Portfolio** (`/dashboard/renewal-desk`): CFO sees clients, annual spend, amount needing verification, pending decisions, and the nearest notice deadline. The positioning line is the page headline.
2. **Client audit** (`/dashboard/renewal-desk/[clientId]`): CFO supplies a contract register and a spend export. The files are parsed in the browser and the resulting rows feed the renewal list: amount, last date to cancel, verification state, decision state.
3. **Renewal detail** (`/dashboard/renewal-desk/[clientId]/[renewalId]`): CFO or tool owner reads the verbatim notice clause with its source filename and location, opens the exact clause in a document viewer, sees what could not be verified, assigns an owner, records keep/cut/renegotiate with a reason, and gets a drafted next step.
4. **Approval gate**: the next step is a draft. `Approve internally` marks it approved. External sending stays disabled; Reqflow never emails the vendor, cancels a contract, or moves money.

## File handling and verification model

Matching is pure, deterministic logic in `src/lib/renewal-desk/matching.ts`. A renewal is `verified` only when a spend line matched, the contract states auto-renewal, a notice deadline exists, and no document caveat was recorded. Anything else is `needs-review` or `unverifiable`, with the exact reasons shown to the CFO. Match confidence is displayed but never treated as proof.

`src/lib/renewal-desk/parse.ts` reads CSV, XLSX, XLS and JSON files in the browser. Spend exports provide vendor, amount and cadence. Contract registers provide vendor, annual value, renewal and notice dates, and the exact clause quote. Headers can be English or French. Parsed rows replace the sample sources for that client and are passed to `buildRenewals`, so upload results are visible immediately. PDF text extraction is not automated; a PDF clause must be transcribed into the register with its source filename and location.

Clause links open `/dashboard/renewal-desk/[clientId]/documents/[documentId]`. The bundled pilot documents in `src/lib/renewal-desk/sources.ts` contain verbatim excerpts and several clauses each. Uploaded registers without a bundled document open a viewer that shows the supplied clause text and warns that the full PDF was not parsed.

Decisions, owners, approvals, uploads and parsed sources persist in browser `localStorage` under `reqflow-renewal-desk-v1`. Reset restores the sample audit. No data is transmitted to a server.

## France / legal boundary

Jurisdiction for the pilot is France. Clause quotes, amounts, and notice deadlines are evidence for human review, not legal or financial advice. Where the source document is incomplete (for example, a renewal email without the signed agreement), the product says it cannot verify rather than inferring terms.

## Files

- `src/lib/renewal-desk/types.ts`: domain model.
- `src/lib/renewal-desk/matching.ts`: vendor/spend matching, verification states, next-step drafting.
- `src/lib/renewal-desk/parse.ts`: browser parsing for spend exports and contract registers.
- `src/lib/renewal-desk/sources.ts`: bundled source-document excerpts for the clause viewer.
- `src/lib/renewal-desk/seed.ts`: representative French client data.
- `src/lib/renewal-desk/store.tsx`: parsed sources, decisions, approvals and persistence.
- `src/components/renewal-desk/`: row, badges, clause evidence, decision panel, upload panel.
- `src/app/dashboard/renewal-desk/`: portfolio, client audit, detail and source-document routes.
