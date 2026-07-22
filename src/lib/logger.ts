type SafeLog = { requestId: string; route: string; userHash?: string; planCode?: string; count?: number; durationMs?: number; status: number };
export function logSafeStatus(event: SafeLog) { if (process.env.NODE_ENV !== "test") console.info(JSON.stringify(event)); }
