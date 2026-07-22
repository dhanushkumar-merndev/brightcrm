import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
export function SectionState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description: string; action?: React.ReactNode }) { return <Card><CardContent className="py-12 text-center"><Icon className="mx-auto size-9 text-muted-foreground" /><h2 className="mt-4 text-lg font-bold">{title}</h2><p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">{description}</p>{action && <div className="mt-6">{action}</div>}</CardContent></Card>; }
