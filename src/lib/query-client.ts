"use client";
import { QueryClient } from "@tanstack/react-query";
export function makeQueryClient() { return new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: (count, error) => { const status = (error as { status?: number }).status; return !status || ![400, 401, 403, 404, 429].includes(status) ? count < 2 : false; } } } }); }
