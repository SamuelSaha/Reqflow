import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { parseContractFile, parseSpendFile } from "../parse";

const file = (name: string, content: string | ArrayBuffer, type = "text/csv") =>
  new File([content as BlobPart], name, { type });

describe("parseSpendFile", () => {
  it("reads French CSV columns and European amounts", async () => {
    const csv = "Fournisseur;Montant TTC;Cadence\nMiro;1 200,00;mensuel\n";
    const [line] = await parseSpendFile(file("spend.csv", csv));
    expect(line.vendor).toBe("Miro");
    expect(line.amountEur).toBe(1200);
    expect(line.cadence).toBe("monthly");
  });

  it("reads XLSX spend rows", async () => {
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      book,
      XLSX.utils.json_to_sheet([{ vendor: "Notion", amount: 150, cadence: "monthly" }]),
      "Spend"
    );
    const buffer = XLSX.write(book, { bookType: "xlsx", type: "array" });
    const [line] = await parseSpendFile(file("spend.xlsx", buffer as ArrayBuffer));
    expect(line.vendor).toBe("Notion");
    expect(line.amountEur).toBe(150);
    expect(line.cadence).toBe("monthly");
  });

  it("drops rows without a vendor or a usable amount", async () => {
    const csv = "vendor,amount\n,100\nAcme,n/a\nAcme,250\n";
    const lines = await parseSpendFile(file("spend.csv", csv));
    expect(lines).toHaveLength(1);
    expect(lines[0].vendor).toBe("Acme");
  });
});

describe("parseContractFile", () => {
  it("reads a JSON register and supplies defensible defaults", async () => {
    const json = JSON.stringify([
      {
        vendor: "Acme Analytics",
        title: "Acme Team plan",
        "annual value": 2400,
        "renewal date": "2027-01-15",
        "notice deadline": "2026-12-16",
        "clause quote": "Customer may cancel with thirty (30) days written notice.",
        location: "page 3 clause 4.1",
      },
    ]);
    const [contract] = await parseContractFile(file("contracts.json", json, "application/json"));
    expect(contract.vendor).toBe("Acme Analytics");
    expect(contract.annualValueEur).toBe(2400);
    expect(contract.autoRenew).toBe(true);
    expect(contract.noticePeriodDays).toBe(30);
    expect(contract.clause.quote).toContain("thirty (30) days");
    expect(contract.clause.sourceDocument).toBe("contracts.json");
  });

  it("preserves an explicit non-renewal flag and clause location", async () => {
    const csv = "vendor,annual value,autoRenew,clause,location,sourceDocument\nLinear,2448,non,Section 9,page 3,linear.pdf\n";
    const [contract] = await parseContractFile(file("contracts.csv", csv));
    expect(contract.autoRenew).toBe(false);
    expect(contract.clause.sourceDocument).toBe("linear.pdf");
    expect(contract.clause.location).toBe("page 3");
  });

  it("drops rows without a vendor or annual value", async () => {
    const csv = "vendor,annual value\n,100\nAcme,n/a\nAcme,500\n";
    const contracts = await parseContractFile(file("contracts.csv", csv));
    expect(contracts).toHaveLength(1);
    expect(contracts[0].annualValueEur).toBe(500);
  });
});
