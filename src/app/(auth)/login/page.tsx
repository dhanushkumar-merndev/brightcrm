import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthCard } from "@/components/auth/auth-card";
import { Card } from "@/components/ui/card";
export const metadata: Metadata = { title: "Log in" };
export default function LoginPage() { return <main className="subtle-grid flex min-h-screen flex-col p-4"><Link href="/" className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl px-3 text-sm font-semibold"><ArrowLeft className="size-4" />Back home</Link><Card className="m-auto w-full max-w-md"><AuthCard /></Card></main>; }
