import { TemplateDetail } from "@/components/dashboard/template-detail";
import { DEFAULT_TEMPLATE } from "@/domain/templates/default-template";

export default function DefaultTemplatePage() {
  return <TemplateDetail template={DEFAULT_TEMPLATE} mode="system" />;
}
