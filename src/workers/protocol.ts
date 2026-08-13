import type { TemplateColumn } from "@/domain/templates/schema";
import type { ColumnMapping, ProcessingStatus, RowCategory } from "@/domain/processing/engine";
import type { SafeAiColumnMetadata } from "@/domain/processing/inspection-metadata";

export interface InspectionResult { kind: "INSPECTED"; sheets: string[]; selectedSheet: string; headers: string[]; aiColumns: SafeAiColumnMetadata[]; estimatedRows: number; columns: number; fileType: string; bytes: number; risk: "low" | "medium" | "high"; }
export interface WorkerFailure { kind: "FAILED"; code: "UNSUPPORTED_FILE" | "DEVICE_CAPACITY" | "PARSE_FAILED" | "CANCELLED"; message: string; }
export interface PreviewRow { rowNumber: number; category: RowCategory; values: Record<string, string>; missingFields: string[]; }
export interface ProcessResult { kind: "PROCESSED"; counts: Record<RowCategory, number>; previewByCategory: Record<RowCategory, PreviewRow[]>; preview: Array<Record<string, string>>; }
export interface ProgressResult { kind: "PROGRESS"; status: ProcessingStatus; processed: number; total: number; }
export type WorkerResult = InspectionResult | WorkerFailure | ProcessResult | ProgressResult | { kind: "EXPORTED"; blob: Blob; format: "csv" | "xlsx" };

export interface ProcessCommand { kind: "PROCESS"; file: File; sheet?: string; mappings: ColumnMapping[]; columns: TemplateColumn[]; dedupeKeys: string[]; batchSize: number; }
export interface ExportCommand extends Omit<ProcessCommand, "kind"> { kind: "EXPORT"; format: "csv" | "xlsx"; }
