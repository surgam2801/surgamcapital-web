import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button, Disclaimer, PageHeader } from "@/components/ui";

type Faq = { q: string; a: string };

export default function FaqsPage() {
  const { t } = useTranslation();
  const items = t("info.faqs.items", { returnObjects: true }) as Faq[];
  return (
    <div className="info-page">
      <PageHeader title={t("info.faqs.title")} subtitle={t("info.faqs.intro")} />
      <div>
        {items.map((it) => (
          <details key={it.q} className="faq">
            <summary>
              {it.q}
              <ChevronDown size={20} aria-hidden="true" />
            </summary>
            <p className="t-body-l">{it.a}</p>
          </details>
        ))}
      </div>
      <div className="stack" style={{ marginTop: 24 }}>
        <Disclaimer>{t("footer.risk")}</Disclaimer>
        <div>
          <Button to="/contact" variant="outlined">
            {t("footer.contact")}
          </Button>
        </div>
      </div>
    </div>
  );
}
