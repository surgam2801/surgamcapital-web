import { CircleHelp, ShieldAlert, Contact } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button, Card, PageHeader, SectionHeading } from "@/components/ui";

export default function ContactPage() {
  const { t } = useTranslation();
  return (
    <div className="info-page">
      <PageHeader title={t("info.contact.title")} subtitle={t("info.contact.intro")} />
      <div className="info-list">
        <Card className="stack" style={{ padding: 20 }}>
          <SectionHeading as="h2" title={t("info.contact.supportTitle")} />
          <p className="t-body-l">
            <CircleHelp size={18} aria-hidden="true" style={{ display: "inline", verticalAlign: "-3px", marginRight: 8, color: "var(--color-blue)" }} />
            {t("info.contact.supportBody")}
          </p>
          <div>
            <Button to="/faqs" variant="outlined">
              {t("info.contact.faqsLink")}
            </Button>
          </div>
        </Card>
        <Card className="stack" style={{ padding: 20 }}>
          <SectionHeading as="h2" title={t("info.contact.noticeTitle")} />
          <p className="t-body-l">
            <Contact size={18} aria-hidden="true" style={{ display: "inline", verticalAlign: "-3px", marginRight: 8, color: "var(--color-blue)" }} />
            {t("info.contact.noticeBody")}
          </p>
        </Card>
        <div className="note-box">
          <p className="t-body-m">
            <ShieldAlert size={16} aria-hidden="true" style={{ display: "inline", verticalAlign: "-3px", marginRight: 8, color: "var(--color-warning)" }} />
            <strong>{t("info.contact.scamTitle")}. </strong>
            {t("info.contact.scamBody")}
          </p>
        </div>
      </div>
    </div>
  );
}
