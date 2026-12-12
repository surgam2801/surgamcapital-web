import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui";

export default function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <div className="notfound">
      <p className="notfound__code" aria-hidden="true">
        404
      </p>
      <h1 className="t-headline-s">{t("notFound.title")}</h1>
      <p className="t-body-l t-muted">{t("notFound.body")}</p>
      <Button to="/" variant="primary">
        {t("notFound.home")}
      </Button>
    </div>
  );
}
