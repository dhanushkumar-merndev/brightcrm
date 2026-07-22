/// <reference lib="webworker" />
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { processRow, type SourceRow } from "@/domain/processing/engine";
import type { ProcessCommand, WorkerResult } from "./protocol";
const scope: DedicatedWorkerGlobalScope = self as unknown as DedicatedWorkerGlobalScope;

async function readRows(file: File, sheet?: string): Promise<SourceRow[]> {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (["csv", "tsv", "txt"].includes(extension ?? "")) return new Promise((resolve, reject) => Papa.parse<SourceRow>(file, { header: true, skipEmptyLines: false, delimiter: extension === "tsv" ? "\t" : "", complete: ({ data }) => resolve(data), error: reject }));
  const workbook = XLSX.read(await file.arrayBuffer(), { type: "array", dense: true, cellDates: true });
  return XLSX.utils.sheet_to_json<SourceRow>(workbook.Sheets[sheet && workbook.SheetNames.includes(sheet) ? sheet : workbook.SheetNames[0]], { defval: "", blankrows: true });
}

scope.onmessage = async (event: MessageEvent<ProcessCommand>) => { if (event.data.kind !== "PROCESS") return; const command = event.data; try { const rows = await readRows(command.file, command.sheet); const counts = { good: 0, missing: 0, skipped: 0, duplicate: 0 }; const preview: Array<Record<string, string>> = []; const seen = new Set<string>(); for (let start = 0; start < rows.length; start += command.batchSize) { const end = Math.min(rows.length, start + command.batchSize); for (let index = start; index < end; index++) { const result = processRow(rows[index], command.mappings, command.columns, seen, command.dedupeKeys); counts[result.category]++; if (result.category !== "skipped" && preview.length < 25) preview.push(result.values); } post({ kind: "PROGRESS", status: "processing", processed: end, total: rows.length }); await new Promise((resolve) => setTimeout(resolve, 0)); } post({ kind: "PROCESSED", counts, preview }); } catch { post({ kind: "FAILED", code: "PARSE_FAILED", message: "Processing stopped safely. Try a smaller sheet or CSV conversion." }); } };
function post(message: WorkerResult) { scope.postMessage(message); }
