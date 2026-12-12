import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button, ErrorState } from "@/components/ui";

/** Router errorElement: failed lazy chunk, thrown loader error, render crash. */
export function RouteError() {
  const { t } = useTranslation();
  const error = useRouteError();
  const message = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : error instanceof Error ? error.message : "Unknown error";
  return (
    <main id="main" className="shell-main" tabIndex={-1}>
      <ErrorState
        description={`${t("common.errorBody")}${import.meta.env.DEV ? ` (${message})` : ""}`}
        onRetry={() => window.location.reload()}
      />
      <div style={{ display: "grid", justifyItems: "center" }}>
        <Button to="/" variant="text">
          {t("common.goHome")}
        </Button>
      </div>
    </main>
  );
}
