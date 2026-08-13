"use client";

import Link from "next/link";
import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  LoaderCircle,
  Pause,
  Play,
  Sparkles,
  X,
} from "lucide-react";
import { initialBatchSize } from "@/config/processing-safety";
import { DEFAULT_TEMPLATE } from "@/domain/templates/default-template";
import { transition, type ColumnMapping, type ProcessingStatus } from "@/domain/processing/engine";
import { normalizeHeader } from "@/lib/masking";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchUsageSnapshot, useUsageStore } from "@/lib/usage-store";
import { ReviewPreviewTable } from "./review-preview-table";
import type { InspectionResult, ProcessResult, WorkerResult } from "@/workers/protocol";

type State = {
  status: ProcessingStatus;
  inspection?: InspectionResult;
  result?: ProcessResult;
  processed: number;
  total: number;
  error?: string;
};

type Action = { status: ProcessingStatus; patch?: Partial<State> };
type AiState = "idle" | "loading" | "success" | "fallback" | "error";
type AiSuggestion = {
  sourceHeader: string;
  destinationKey: string;
  confidence: number;
  manualReview: boolean;
};
type AiResponse = {
  suggestions: AiSuggestion[];
  mode: "groq_masked" | "safe_deterministic_fallback";
  manualMappingAvailable: true;
};
type ReservationResponse = {
  remaining?: number | null;
  reused?: boolean;
  usage?: Parameters<ReturnType<typeof useUsageStore.getState>["hydrate"]>[0];
};

function reducer(state: State, action: Action): State {
  try {
    return { ...state, ...action.patch, status: transition(state.status, action.status) };
  } catch {
    return { ...state, status: "failed", error: "The local workflow entered an unexpected state." };
  }
}

function fileFingerprint(file: File) {
  return `${file.size}:${file.lastModified}:${file.type || "unknown"}`;
}

function safeAliasHints(header: string) {
  const normalizedHeader = normalizeHeader(header);
  return DEFAULT_TEMPLATE.columns.flatMap((column) => {
    const knownNames = [column.key, column.label, ...column.aliases].map(normalizeHeader);
    return knownNames.includes(normalizedHeader) ? [column.key] : [];
  });
}

function isAiResponse(value: unknown): value is AiResponse {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AiResponse>;
  return (
    (candidate.mode === "groq_masked" || candidate.mode === "safe_deterministic_fallback") &&
    candidate.manualMappingAvailable === true &&
    Array.isArray(candidate.suggestions) &&
    candidate.suggestions.every((item) => (
      item &&
      typeof item.sourceHeader === "string" &&
      typeof item.destinationKey === "string" &&
      typeof item.confidence === "number" &&
      typeof item.manualReview === "boolean"
    ))
  );
}

export function ProcessWorkspace() {
  const [state, dispatch] = useReducer(reducer, { status: "idle", processed: 0, total: 0 });
  const [mappings, setMappings] = useState<ColumnMapping[]>([]);
  const [format, setFormat] = useState<"csv" | "xlsx">("csv");
  const [aiState, setAiState] = useState<AiState>("idle");
  const [aiNotice, setAiNotice] = useState<string>();
  const [aiDetails, setAiDetails] = useState<Record<string, AiSuggestion>>({});
  const applyReservation = useUsageStore((store) => store.applyReservation);
  const hydrateUsage = useUsageStore((store) => store.hydrate);
  const fileRef = useRef<File | undefined>(undefined);
  const workerRef = useRef<Worker | undefined>(undefined);
  const downloadUrl = useRef<string | undefined>(undefined);
  const dedupeKeys = useMemo(
    () => DEFAULT_TEMPLATE.columns.filter((column) => column.dedupeEligible).map((column) => column.key),
    [],
  );

  useEffect(() => () => {
    workerRef.current?.terminate();
    if (downloadUrl.current) URL.revokeObjectURL(downloadUrl.current);
  }, []);

  function inspect(file?: File) {
    if (!file) return;
    fileRef.current = file;
    workerRef.current?.terminate();
    setAiState("idle");
    setAiNotice(undefined);
    setAiDetails({});
    dispatch({ status: "inspecting", patch: { error: undefined, result: undefined } });
    const worker = new Worker(new URL("../../workers/parser.worker.ts", import.meta.url));
    workerRef.current = worker;
    worker.onmessage = ({ data }: MessageEvent<WorkerResult>) => {
      if (data.kind === "INSPECTED") {
        setMappings([]);
        dispatch({ status: "ready", patch: { inspection: data } });
        worker.terminate();
      } else if (data.kind === "FAILED") {
        dispatch({ status: "failed", patch: { error: data.message } });
      }
    };
    worker.onerror = () => dispatch({ status: "failed", patch: { error: "The file inspector stopped safely." } });
    worker.postMessage({ kind: "INSPECT", file });
  }

  function beginMapping() {
    dispatch({ status: "mapping" });
  }

  async function requestAiMappings() {
    const inspection = state.inspection;
    if (!inspection || inspection.aiColumns.length === 0) return beginMapping();
    setAiState("loading");
    setAiNotice(undefined);
    try {
      const response = await fetch("/api/ai/map-columns", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          columns: inspection.aiColumns.map((column) => ({
            ...column,
            aliasHints: safeAliasHints(column.header),
          })),
          destinationFields: DEFAULT_TEMPLATE.columns.map((column) => ({
            key: column.key,
            label: column.label,
            type: column.type,
            required: column.required,
          })),
        }),
      });
      const body: unknown = await response.json();
      if (!response.ok || !isAiResponse(body)) throw new Error(response.status === 403 ? "AI_CONSENT_REQUIRED" : "AI_MAPPING_FAILED");

      const sourceLookup = new Map(inspection.headers.map((header) => [normalizeHeader(header), header]));
      const suggestedMappings = body.suggestions.flatMap((suggestion) => {
        const source = sourceLookup.get(suggestion.sourceHeader);
        return source ? [{ source, destination: suggestion.destinationKey }] : [];
      });
      const usedSources = new Set<string>();
      const usedDestinations = new Set<string>();
      const merged = suggestedMappings.filter((mapping) => {
        if (usedSources.has(mapping.source) || usedDestinations.has(mapping.destination)) return false;
        usedSources.add(mapping.source);
        usedDestinations.add(mapping.destination);
        return true;
      });

      setMappings(merged);
      setAiDetails(Object.fromEntries(body.suggestions.map((suggestion) => [suggestion.sourceHeader, suggestion])));
      setAiState(body.mode === "groq_masked" ? "success" : "fallback");
      setAiNotice(body.mode === "groq_masked"
        ? "AI suggestions are ready. Review every mapping before cleaning."
        : "The AI provider was unavailable, so safe deterministic suggestions were used. Manual mapping remains available.");
      dispatch({ status: "mapping" });
    } catch (error) {
      setAiState("error");
      setAiNotice(error instanceof Error && error.message === "AI_CONSENT_REQUIRED"
        ? "AI mapping is not enabled for this account. Review your one-time privacy choice or continue manually."
        : "AI suggestions are temporarily unavailable. Continue with manual mapping.");
    }
  }

  function updateMapping(source: string, destination: string) {
    setMappings((current) => [
      ...current.filter((item) => item.source !== source && item.destination !== destination),
      ...(destination ? [{ source, destination }] : []),
    ]);
  }

  function process() {
    const file = fileRef.current;
    if (!file) return;
    dispatch({ status: "processing", patch: { processed: 0, total: state.inspection?.estimatedRows ?? 0 } });
    const worker = new Worker(new URL("../../workers/processor.worker.ts", import.meta.url));
    workerRef.current = worker;
    worker.onmessage = ({ data }: MessageEvent<WorkerResult>) => {
      if (data.kind === "PROGRESS") {
        dispatch({ status: "checkpointing", patch: { processed: data.processed, total: data.total } });
        queueMicrotask(() => dispatch({ status: "processing" }));
      }
      if (data.kind === "PROCESSED") {
        dispatch({ status: "reviewing", patch: { result: data } });
        worker.terminate();
      }
      if (data.kind === "FAILED") dispatch({ status: "failed", patch: { error: data.message } });
    };
    worker.postMessage({
      kind: "PROCESS",
      file,
      sheet: state.inspection?.selectedSheet,
      mappings,
      columns: DEFAULT_TEMPLATE.columns,
      dedupeKeys,
      batchSize: initialBatchSize({
        mobile: window.innerWidth < 768,
        memoryGb: (navigator as Navigator & { deviceMemory?: number }).deviceMemory,
        hardwareConcurrency: navigator.hardwareConcurrency,
      }),
    });
  }

  function pause() {
    workerRef.current?.terminate();
    dispatch({ status: "paused" });
  }

  function resume() {
    process();
  }

  function cancel() {
    workerRef.current?.terminate();
    fileRef.current = undefined;
    dispatch({ status: "cancelled" });
  }

  function restart() {
    window.location.reload();
  }

  async function exportFile() {
    const file = fileRef.current;
    const count = state.result?.counts.good ?? 0;
    if (!file || count < 1) return;
    dispatch({ status: "reserving_export" });
    const fingerprint = await crypto.subtle
      .digest("SHA-256", new TextEncoder().encode(`${fileFingerprint(file)}:${count}:${format}`))
      .then((buffer) => [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join(""));
    const response = await fetch("/api/exports/reservations", {
      method: "POST",
      headers: { "content-type": "application/json", "Idempotency-Key": crypto.randomUUID() },
      body: JSON.stringify({ rowCount: count, exportFingerprint: fingerprint, format }),
    });
    if (!response.ok) {
      dispatch({ status: "reviewing", patch: { error: response.status === 402 ? "This export exceeds the remaining allowance." : "The export reservation could not be completed." } });
      return;
    }
    const reservation = await response.json() as ReservationResponse;
    applyReservation({ rowCount: count, remaining: reservation.remaining, reused: reservation.reused });
    if (reservation.usage) {
      hydrateUsage(reservation.usage);
    } else {
      const latestUsage = await fetchUsageSnapshot();
      if (latestUsage) hydrateUsage(latestUsage);
    }
    dispatch({ status: "exporting" });
    const worker = new Worker(new URL("../../workers/exporter.worker.ts", import.meta.url));
    workerRef.current = worker;
    worker.onmessage = ({ data }: MessageEvent<WorkerResult>) => {
      if (data.kind === "EXPORTED") {
        if (downloadUrl.current) URL.revokeObjectURL(downloadUrl.current);
        downloadUrl.current = URL.createObjectURL(data.blob);
        const anchor = document.createElement("a");
        anchor.href = downloadUrl.current;
        anchor.download = `bright-crm-export.${data.format}`;
        anchor.click();
        dispatch({ status: "completed" });
        worker.terminate();
      }
      if (data.kind === "FAILED") dispatch({ status: "failed", patch: { error: data.message } });
    };
    worker.postMessage({ kind: "EXPORT", file, sheet: state.inspection?.selectedSheet, mappings, columns: DEFAULT_TEMPLATE.columns, dedupeKeys, batchSize: 5000, format });
  }

  const active = ["processing", "checkpointing"].includes(state.status);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 sm:space-y-8 pb-10">

      {state.status === "idle" && (
        <Card className="border-2 border-dashed border-border/80 bg-card shadow-2xs rounded-2xl overflow-hidden">
          <CardContent className="py-12 sm:py-16 text-center space-y-6">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary border border-primary/20 shadow-2xs">
              <FileSpreadsheet className="size-7" aria-hidden="true" />
            </div>

            <div className="space-y-2 max-w-md mx-auto">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">Choose a supported file</h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Supports CSV, TSV, TXT, XLSX, XLS, or ODS. Selecting a file starts local inspection only—no data is uploaded to any server.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-muted-foreground">
              <span className="rounded-lg bg-muted px-3 py-1 border border-border/60">CSV</span>
              <span className="rounded-lg bg-muted px-3 py-1 border border-border/60">XLSX</span>
              <span className="rounded-lg bg-muted px-3 py-1 border border-border/60">TSV</span>
              <span className="rounded-lg bg-muted px-3 py-1 border border-border/60">TXT</span>
              <span className="rounded-lg bg-muted px-3 py-1 border border-border/60">ODS</span>
            </div>

            <div className="pt-2">
              <label className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-xl bg-primary px-7 text-sm font-bold text-primary-foreground shadow-xs transition-transform hover:scale-[1.01] active:scale-[0.99]">
                <span>Choose file</span>
                <input className="sr-only" type="file" accept=".csv,.tsv,.txt,.xlsx,.xls,.ods" onChange={(event) => inspect(event.target.files?.[0])} />
              </label>
            </div>
          </CardContent>
        </Card>
      )}

      {state.status === "inspecting" && (
        <Card className="mt-8"><CardContent className="flex items-center gap-4 py-10"><LoaderCircle className="size-6 animate-spin text-primary" /><div><h2 className="font-bold">Inspecting file structure</h2><p className="text-sm text-muted-foreground">Reading headers and masking sample patterns locally.</p></div></CardContent></Card>
      )}

      {state.status === "ready" && state.inspection && (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_.8fr]">
          <Card>
            <CardHeader><CardTitle>Inspection summary</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-muted-foreground">Type</p><p className="font-bold">{state.inspection.fileType}</p></div>
              <div><p className="text-muted-foreground">Approximate rows inspected</p><p className="font-bold">{state.inspection.estimatedRows.toLocaleString("en-IN")}</p></div>
              <div><p className="text-muted-foreground">Columns</p><p className="font-bold">{state.inspection.columns}</p></div>
              <div><p className="text-muted-foreground">Device risk</p><p className="font-bold capitalize">{state.inspection.risk}</p></div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Choose mapping mode</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-muted-foreground">AI receives normalized headers, inferred types, and up to three masked patterns from a five-row local inspection. Original values never leave this device.</p>
              <div className="mt-5 grid gap-3">
                <Button onClick={requestAiMappings} disabled={aiState === "loading" || state.inspection.aiColumns.length === 0}>
                  {aiState === "loading" ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : <Sparkles aria-hidden className="size-4" />}
                  {aiState === "loading" ? "Creating safe suggestions" : "Map columns with AI"}
                </Button>
                <Button onClick={beginMapping} variant="outline">Map manually</Button>
              </div>
              {aiNotice && <p role={aiState === "error" ? "alert" : "status"} className="mt-4 text-sm text-muted-foreground">{aiNotice} {aiState === "error" && <Link className="font-semibold text-primary underline" href="/onboarding">Review AI choice</Link>}</p>}
            </CardContent>
          </Card>
        </div>
      )}

      {state.status === "mapping" && state.inspection && (
        <Card className="mt-8">
          <CardHeader><CardTitle>Review every mapping</CardTitle></CardHeader>
          <CardContent>
            {aiNotice && <p role="status" className="mb-4 rounded-xl bg-secondary p-3 text-sm text-secondary-foreground">{aiNotice}</p>}
            <div className="max-h-[480px] space-y-3 overflow-auto pr-1" data-lenis-prevent>
              {state.inspection.headers.map((header) => {
                const detail = aiDetails[normalizeHeader(header)];
                return (
                  <label key={header} className="grid gap-2 rounded-xl border p-3 text-sm sm:grid-cols-2 sm:items-center">
                    <span className="font-semibold">
                      {header}
                      {detail && <span className="mt-1 block text-xs font-normal text-primary">AI {Math.round(detail.confidence * 100)}%{detail.manualReview ? " · review" : ""}</span>}
                    </span>
                    <select className="min-h-11 rounded-lg border bg-background px-3" value={mappings.find((item) => item.source === header)?.destination ?? ""} onChange={(event) => updateMapping(header, event.target.value)}>
                      <option value="">Do not map</option>
                      {DEFAULT_TEMPLATE.columns.map((column) => <option key={column.key} value={column.key}>{column.label}{column.required ? " (required)" : ""}</option>)}
                    </select>
                  </label>
                );
              })}
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end"><Button onClick={cancel} variant="ghost">Cancel</Button><Button onClick={process}>Clean privately</Button></div>
          </CardContent>
        </Card>
      )}

      {active && (
        <Card className="mt-8"><CardContent className="py-10"><div className="flex items-center justify-between"><h2 className="font-bold">Cleaning and classifying rows</h2><span aria-live="polite" className="text-sm">{state.processed.toLocaleString("en-IN")} / {state.total.toLocaleString("en-IN")}</span></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-transform" style={{ transformOrigin: "left", transform: `scaleX(${state.total ? state.processed / state.total : 0})` }} /></div><div className="mt-6 flex gap-3"><Button onClick={pause} variant="outline"><Pause className="size-4" />Pause</Button><Button onClick={cancel} variant="ghost"><X className="size-4" />Cancel</Button></div></CardContent></Card>
      )}

      {state.status === "paused" && <Card className="mt-8"><CardContent className="py-10"><h2 className="font-bold">Processing paused</h2><p className="mt-2 text-sm text-muted-foreground">The worker was released. Resume to restart safely with a conservative batch.</p><div className="mt-5 flex gap-3"><Button onClick={resume}><Play className="size-4" />Resume</Button><Button onClick={cancel} variant="ghost">Cancel</Button></div></CardContent></Card>}

      {state.status === "reviewing" && state.result && (
        <div className="mt-8 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Object.entries(state.result.counts).map(([key, value]) => <Card key={key}><CardContent className="pt-6"><p className="text-sm capitalize text-muted-foreground">{key}</p><p className="mt-2 text-2xl font-extrabold">{value.toLocaleString("en-IN")}</p></CardContent></Card>)}</div>
          <Card>
            <CardHeader><CardTitle>Review rows by status</CardTitle></CardHeader>
            <CardContent>
              <ReviewPreviewTable result={state.result} columns={DEFAULT_TEMPLATE.columns} />
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
                <label className="text-sm font-semibold">
                  Format
                  <select value={format} onChange={(event) => setFormat(event.target.value as "csv" | "xlsx")} className="ml-2 min-h-11 rounded-lg border bg-background px-3" data-lenis-prevent>
                    <option value="csv">CSV</option>
                    <option value="xlsx">XLSX</option>
                  </select>
                </label>
                <Button onClick={exportFile} disabled={!state.result.counts.good}>
                  <Download className="size-4" />
                  Reserve and export {state.result.counts.good.toLocaleString("en-IN")} good rows
                </Button>
              </div>
              {state.error && <p role="alert" className="mt-4 text-sm text-danger">{state.error}</p>}
            </CardContent>
          </Card>
        </div>
      )}

      {["reserving_export", "exporting"].includes(state.status) && <Card className="mt-8"><CardContent className="flex items-center gap-4 py-10"><LoaderCircle className="size-6 animate-spin text-primary" /><div><h2 className="font-bold">{state.status === "reserving_export" ? "Reserving export allowance" : "Creating local export"}</h2><p className="text-sm text-muted-foreground">No row values or file bytes are sent with the reservation.</p></div></CardContent></Card>}
      {state.status === "completed" && <Card className="mt-8"><CardContent className="py-12 text-center"><CheckCircle2 className="mx-auto size-10 text-success" /><h2 className="mt-4 text-xl font-bold">Export created locally</h2><p className="mt-2 text-sm text-muted-foreground">The download was generated on this device.</p><Button onClick={restart} variant="outline" className="mt-6">Process another file</Button></CardContent></Card>}
      {state.status === "failed" && <Card className="mt-8"><CardContent className="py-10"><AlertTriangle className="size-7 text-danger" /><h2 className="mt-4 font-bold">Local processing stopped safely</h2><p role="alert" className="mt-2 text-sm text-muted-foreground">{state.error}</p><ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted-foreground"><li>Choose one sheet or split the file</li><li>Convert a large workbook to CSV</li><li>Retry on desktop or with smaller batches</li></ul><Button onClick={restart} className="mt-6">Start again</Button></CardContent></Card>}
      {state.status === "cancelled" && <Card className="mt-8"><CardContent className="py-10"><h2 className="font-bold">Job cancelled</h2><p className="mt-2 text-sm text-muted-foreground">Workers and file references were released.</p><Button onClick={restart} className="mt-5">Choose another file</Button></CardContent></Card>}
    </div>
  );
}
