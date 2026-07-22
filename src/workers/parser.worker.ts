/// <reference lib="webworker" />
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { PROCESSING_SAFETY } from "@/config/processing-safety";
import { buildSafeInspectionMetadata } from "@/domain/processing/inspection-metadata";
import type { WorkerResult } from "./protocol";

const scope: DedicatedWorkerGlobalScope = self as unknown as DedicatedWorkerGlobalScope;
scope.onmessage = async (event: MessageEvent<{ kind: "INSPECT"; file: File }>) => {
  const file = event.data.file;
  const extension = file.name.split(".").pop()?.toLocaleLowerCase("en-IN") ?? "";
  if (!(PROCESSING_SAFETY.acceptedExtensions as readonly string[]).includes(extension)) return post({ kind: "FAILED", code: "UNSUPPORTED_FILE", message: "Choose a CSV, TSV, TXT, XLSX, XLS, or ODS file." });
  try {
    if (["csv", "tsv", "txt"].includes(extension)) {
      Papa.parse<string[]>(file, { preview: 250, skipEmptyLines: true, delimiter: extension === "tsv" ? "\t" : "", complete: ({ data, errors }) => {
        if (errors.some((error) => error.type === "Delimiter")) return post({ kind: "FAILED", code: "PARSE_FAILED", message: "The delimiter could not be identified safely." });
        const { headers, aiColumns } = buildSafeInspectionMetadata(data[0] ?? [], data.slice(1));
        post({ kind: "INSPECTED", sheets: ["Data"], selectedSheet: "Data", headers, aiColumns, estimatedRows: Math.max(0, data.length - 1), columns: headers.length, fileType: extension.toUpperCase(), bytes: file.size, risk: file.size > 100_000_000 ? "high" : file.size > 25_000_000 ? "medium" : "low" });
      }, error: () => post({ kind: "FAILED", code: "PARSE_FAILED", message: "This delimited file could not be inspected." }) });
    } else {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: "array", dense: true, sheetRows: 300 });
      const firstSheet = workbook.SheetNames[0];
      const rows = XLSX.utils.sheet_to_json<unknown[]>(workbook.Sheets[firstSheet], { header: 1, blankrows: false });
      const { headers, aiColumns } = buildSafeInspectionMetadata(rows[0] ?? [], rows.slice(1));
      post({ kind: "INSPECTED", sheets: workbook.SheetNames, selectedSheet: firstSheet, headers, aiColumns, estimatedRows: Math.max(0, rows.length - 1), columns: headers.length, fileType: extension.toUpperCase(), bytes: file.size, risk: file.size > 75_000_000 ? "high" : file.size > 20_000_000 ? "medium" : "low" });
    }
  } catch { post({ kind: "FAILED", code: file.size > 150_000_000 ? "DEVICE_CAPACITY" : "PARSE_FAILED", message: file.size > 150_000_000 ? "This device could not inspect the file safely." : "The spreadsheet could not be inspected." }); }
};
function post(message: WorkerResult) { scope.postMessage(message); }
