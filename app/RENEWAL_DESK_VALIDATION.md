# Renewal Desk Validation Plan

The product is built. Commercial validation is Sam to run. This document records the test and the gate, not evidence of demand.

## Price test

- Offer: one renewal audit for one client, **EUR 250**.
- Start with five fractional CFOs in France.
- Use the existing prototype with manual review behind the scenes. Structured CSV, XLSX, XLS and JSON files are parsed in the browser; PDF clause extraction is not promised.
- Pennylane's fractional-CFO directory is a way to identify firms to contact. It is **not** evidence they will buy.

## Go / no-go rules

- Build the portfolio view in code now (done). The signals below gate **commercial scaling**, not the code.
- Gate 1: at least two of the five CFOs pay for the audit.
- Gate 2: at least one asks to roll the review out to a second client.
- Both gates must pass before investing in sales hiring, broader distribution, or a hosted multi-tenant rollout.

## Approval boundary

Sending contracts, invoices, payment requests, tax filings, or any external legal/finance communication requires explicit human approval. Reqflow drafts next steps and records approvals internally. It sends nothing by itself.

## Current evidence

At the time of writing, no CFO has been contacted and no payment has been received. The validation thesis is untested.
