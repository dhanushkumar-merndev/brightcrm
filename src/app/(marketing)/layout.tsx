import { MarketingHeader } from "@/components/layout/marketing-header";
import { Footer } from "@/components/layout/footer";
import { createServerSupabaseClient } from "@/infrastructure/supabase/server";
export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerSupabaseClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  return <><MarketingHeader authenticated={Boolean(user)} /><main>{children}</main><Footer /></>;
}
