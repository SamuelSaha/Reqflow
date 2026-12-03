"use client";

import { useState } from "react";
import { FileSpreadsheet, FileText, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { parseContractFile, parseSpendFile } from "@/lib/renewal-desk/parse";
import { useRenewalDesk } from "@/lib/renewal-desk/store";
import { shortDate } from "@/lib/renewal-desk/format";

export function UploadPanel({ clientId }: { clientId: string }) {
  const { applyUpload, uploads } = useRenewalDesk();
  const [contractFiles, setContractFiles] = useState<File[]>([]);
  const [spendFile, setSpendFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const clientUploads = uploads.filter((upload) => upload.clientId === clientId);

  async function handleUpload() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const contractGroups = await Promise.all(contractFiles.map(parseContractFile));
      const contracts = contractGroups.flat();
      const spend = spendFile ? await parseSpendFile(spendFile) : [];
      if (contracts.length === 0 && spend.length === 0) {
        throw new Error("No usable rows found. Check the column names and try again.");
      }
      applyUpload(
        clientId,
        contracts,
        spend,
        {
          contracts: contractFiles.map((file) => file.name),
          spend: spendFile?.name,
        }
      );
      setNotice(
        `${contracts.length} contract row${contracts.length === 1 ? "" : "s"} and ${spend.length} spend line${spend.length === 1 ? "" : "s"} now drive this audit.`
      );
      setContractFiles([]);
      setSpendFile(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not read those files.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Upload client files</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="contracts-file">Contract register (CSV, XLSX or JSON)</Label>
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 flex-shrink-0 text-slate-500" aria-hidden="true" />
            <Input
              id="contracts-file"
              type="file"
              accept=".csv,.xlsx,.xls,.json,text/csv,application/json"
              multiple
              onChange={(event) => setContractFiles(Array.from(event.target.files ?? []))}
            />
          </div>
          <p className="text-xs text-slate-500">
            Include vendor, annual value, renewal and notice dates, and the exact clause quote.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="spend-file">Spend export (XLSX or CSV)</Label>
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 flex-shrink-0 text-slate-500" aria-hidden="true" />
            <Input
              id="spend-file"
              type="file"
              accept=".xlsx,.xls,.csv,text/csv"
              onChange={(event) => setSpendFile(event.target.files?.[0] ?? null)}
            />
          </div>
        </div>
        <Button
          className="w-full"
          disabled={busy || (contractFiles.length === 0 && !spendFile)}
          onClick={handleUpload}
        >
          <Upload className="mr-2 h-4 w-4" aria-hidden="true" />
          {busy ? "Reading files..." : "Use files in audit"}
        </Button>
        {error && <p className="text-xs text-red-600">{error}</p>}
        {notice && <p className="text-xs text-emerald-700">{notice}</p>}
        <p className="text-xs text-slate-500">
          Files are parsed in the browser. Nothing is uploaded to a server. PDF clause extraction is not automated.
        </p>
        {clientUploads.length > 0 && (
          <div className="space-y-2 border-t border-slate-200 pt-3">
            <p className="text-xs font-medium text-slate-700">Used in this audit</p>
            {clientUploads.map((upload) => (
              <div key={upload.createdAt} className="rounded-md bg-slate-50 p-2 text-xs text-slate-600">
                <p className="truncate">{upload.contractsFileName || "No contract register"}</p>
                {upload.spendFileName && <p className="truncate">{upload.spendFileName}</p>}
                <p className="text-slate-400">
                  {upload.contractCount} contracts · {upload.spendCount} spend lines · {shortDate(upload.createdAt)}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
