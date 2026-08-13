import { deleteDB, openDB } from "idb";
import { PROCESSING_SAFETY } from "@/config/processing-safety";
export interface Checkpoint { jobId: string; fileFingerprint: string; templateId: string; batchIndex: number; counts: Record<string, number>; selectedSheet: string; settings: Record<string, unknown>; timestamp: number; }
const database = () => openDB("bright-crm-local", 1, { upgrade(db) { if (!db.objectStoreNames.contains("checkpoints")) db.createObjectStore("checkpoints", { keyPath: "jobId" }); if (!db.objectStoreNames.contains("batches")) db.createObjectStore("batches"); } });
export async function saveCheckpoint(value: Checkpoint) { (await database()).put("checkpoints", value); }
export async function getCheckpoint(jobId: string) { const value = await (await database()).get("checkpoints", jobId) as Checkpoint | undefined; if (value && Date.now() - value.timestamp <= PROCESSING_SAFETY.checkpointTtlMs) return value; if (value) await deleteLocalJob(jobId); return undefined; }
export async function deleteLocalJob(jobId: string) { const db = await database(); await db.delete("checkpoints", jobId); const keys = await db.getAllKeys("batches"); await Promise.all(keys.filter((key) => String(key).startsWith(`${jobId}:`)).map((key) => db.delete("batches", key))); }
export async function clearExpiredCheckpoints(now = Date.now()) { const db = await database(); const values = await db.getAll("checkpoints") as Checkpoint[]; await Promise.all(values.filter((value) => now - value.timestamp > PROCESSING_SAFETY.checkpointTtlMs).map((value) => deleteLocalJob(value.jobId))); }
export async function clearLocalDeviceData() { await deleteDB("bright-crm-local"); }
