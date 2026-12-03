import Papa from "papaparse";
import * as XLSX from "xlsx";
import type { ContractDocument, SpendLine } from "./types";

/**
 * Parses the files a CFO actually uploads. Nothing is sent anywhere.
 * CSV and XLSX spend exports become SpendLine[]. Contract registers
 * (CSV, XLSX or JSON) and contract text exports become ContractDocument[].
 */

type Row = Record<string, string>;

const norm = (key: string) =>
  key
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

function pick(row: Row, keys: string[]): string {
  const wanted = keys.map(norm);
  for (const [key, value] of Object.entries(row)) {
    if (wanted.includes(norm(key))) return String(value ?? "").trim();
  }
  return "";
}

function number(value: string): number {
  const cleaned = value.replace(/[^0-9.,-]/g, "").replace(/\s/g, "");
  if (!cleaned) return Number.NaN;
  const euroStyle = cleaned.includes(",") && cleaned.lastIndexOf(",") > cleaned.lastIndexOf(".");
  return Number.parseFloat(euroStyle ? cleaned.replace(/\./g, "").replace(",", ".") : cleaned.replace(/,/g, ""));
}

function bool(value: string): boolean {
  return ["true", "oui", "yes", "1", "vrai"].includes(norm(value));
}

async function rowsFromFile(file: File): Promise<Row[]> {
  const buffer = await file.arrayBuffer();
  const name = file.name.toLowerCase();
  if (name.endsWith(".json")) {
    const parsed = JSON.parse(new TextDecoder().decode(buffer));
    const list = Array.isArray(parsed) ? parsed : parsed.contracts ?? [];
    return list.map((item: Row) =>
      Object.fromEntries(Object.entries(item).map(([k, v]) => [k, String(v ?? "")]))
    );
  }
  if (name.endsWith(".xlsx") || name.endsWith(".xls")) {
    const book = XLSX.read(buffer, { type: "array" });
    const sheet = book.Sheets[book.SheetNames[0]];
    return XLSX.utils.sheet_to_json<Row>(sheet, { defval: "" });
  }
  const text = new TextDecoder().decode(buffer);
  const parsed = Papa.parse<Row>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim(),
  });
  return parsed.data;
}

export async function parseSpendFile(file: File): Promise<SpendLine[]> {
  const rows = await rowsFromFile(file);
  return rows
    .map((row, index) => {
      const vendor = pick(row, ["vendor", "fournisseur", "supplier", "name"]);
      const amountEur = number(pick(row, ["amount", "amountEur", "montant", "montantttc"]));
      const cadenceRaw = norm(pick(row, ["cadence", "frequency", "frequence", "period"]));
      const cadence = cadenceRaw === "monthly" || cadenceRaw === "mensuel" || cadenceRaw === "mois" ? "monthly" : "annual";
      return {
        id: `upload-spend-${index + 1}`,
        vendor,
        description: pick(row, ["description", "libelle", "label", "invoice"]) || vendor,
        amountEur,
        cadence,
      } as SpendLine;
    })
    .filter((line) => line.vendor && Number.isFinite(line.amountEur));
}

export async function parseContractFile(file: File): Promise<ContractDocument[]> {
  const rows = await rowsFromFile(file);
  return rows
    .map((row, index) => {
      const vendor = pick(row, ["vendor", "fournisseur", "supplier"]);
      const sourceDocument = pick(row, ["sourceDocument", "document", "fichier", "filename"]) || file.name;
      const location = pick(row, ["location", "emplacement", "page"]) || "page 1";
      const autoRenewRaw = pick(row, ["autoRenew", "autorenew", "reconduction"]);
      return {
        id: `upload-contract-${index + 1}`,
        vendor,
        title: pick(row, ["title", "titre", "intitule", "plan"]) || vendor,
        fileName: sourceDocument,
        autoRenew: autoRenewRaw ? bool(autoRenewRaw) : true,
        annualValueEur: number(pick(row, ["annualValue", "annualValueEur", "montantannuel", "montant"])),
        renewalDate: pick(row, ["renewalDate", "dateRenouvellement", "datederenouvellement"]),
        noticeDeadline: pick(row, ["noticeDeadline", "dateLimite", "datelimiteresiliation", "deadline"]),
        noticePeriodDays: number(pick(row, ["noticeDays", "noticePeriodDays", "delaiPreavis", "preavis"])) || 30,
        clause: {
          label: pick(row, ["clauseLabel", "libelleClause", "clause"]) || "Notice",
          quote: pick(row, ["clauseQuote", "citation", "extrait", "quote"]) || "Clause text not supplied in the upload.",
          sourceDocument,
          location,
          clauseAnchor: pick(row, ["clauseAnchor", "anchor", "url"]),
        },
        verificationNote: pick(row, ["verificationNote", "note", "remarque"]) || undefined,
      } as ContractDocument;
    })
    .filter((contract) => contract.vendor && Number.isFinite(contract.annualValueEur));
}
