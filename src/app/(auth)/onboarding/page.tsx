import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { Brand } from "@/components/brand/brand";
import { Card, CardContent } from "@/components/ui/card";
import { AiConsentChoice } from "@/components/auth/ai-consent-choice";
import { createServerSupabaseClient } from "@/infrastructure/supabase/server";
export default async function OnboardingPage() { const supabase = await createServerSupabaseClient(); if (!supabase || !(await supabase.auth.getUser()).data.user) redirect("/login"); return <main className="subtle-grid flex min-h-screen items-center p-4"><Card className="mx-auto max-w-2xl"><CardContent className="p-8 sm:p-11"><Brand /><h1 className="mt-8 text-3xl font-extrabold">Welcome. Your private workspace is ready.</h1><p className="mt-4 leading-7 text-muted-foreground">Bright CRM will inspect and clean supported spreadsheets on this device. You decide when to export and whether eligible cleaned data is ever saved to Analytics.</p><ul className="mt-7 space-y-3">{["Original files are never saved", "Manual mapping is always available", "Only completed export rows use your allowance"].map((item) => <li key={item} className="flex gap-3"><CheckCircle2 className="size-5 text-success" />{item}</li>)}</ul><AiConsentChoice /></CardContent></Card></main>; }
