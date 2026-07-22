export const PROCESSING_SAFETY = {
  acceptedExtensions: ["csv", "tsv", "txt", "xlsx", "xls", "ods"] as const,
  maxPreviewRows: 200,
  maxAiColumns: 100,
  maxAiSamplesPerColumn: 3,
  checkpointTtlMs: 24 * 60 * 60 * 1000,
  progressIntervalMs: 100,
  maxZipEntries: 20,
  maxZipExpandedBytes: 250 * 1024 * 1024,
  maxZipCompressionRatio: 100,
} as const;

export interface DeviceProfile {
  memoryGb?: number;
  hardwareConcurrency?: number;
  mobile: boolean;
}

export function initialBatchSize(profile: DeviceProfile): number {
  if (profile.mobile && (profile.memoryGb ?? 0) <= 2) return 250;
  if (profile.mobile) return 750;
  if ((profile.hardwareConcurrency ?? 2) >= 8 && (profile.memoryGb ?? 0) >= 8) return 10_000;
  return 5_000;
}

export function adaptBatchSize(current: number, durationMs: number, failed = false): number {
  if (failed || durationMs > 1_500) return Math.max(250, Math.floor(current / 2));
  if (durationMs < 400) return Math.min(20_000, Math.floor(current * 1.25));
  return current;
}
