import { useTranslation } from "react-i18next";
import { EmptyState, PageHeader } from "@/components/ui";
import { Info } from "lucide-react";

/** Placeholder: About content is supplied separately. */
export default function AboutPage() {
  const { t } = useTranslation();
  return (
    <div className="info-page">
      <PageHeader title={t("info.about.title")} />
      <EmptyState icon={Info} title={t("info.about.title")} description={t("info.about.placeholder")} />
    </div>
  );
}
