import { TemplateDetail } from "@/components/dashboard/template-detail";
import { DEFAULT_TEMPLATE } from "@/domain/templates/default-template";

export default function NewTemplatePage() {
  return <TemplateDetail template={DEFAULT_TEMPLATE} mode="new-custom" />;
}
