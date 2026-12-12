import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import { Button, Sheet, useToast } from "@/components/ui";
import { useAuth, loginPath } from "@/lib/auth";
import { friendlyError } from "@/lib/mf/errors";
import { kycRepository, kycTextKeys, type KycStatus } from "../repos/kyc";

/**
 * KYC gate (spec 5.15): `gate(proceed)` runs `proceed` once KYC is complete; otherwise a sheet sends
 * the investor to /investor/onboarding. Signed-out visitors are sent to sign in first.
 */
export function useKycGate() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { isAuthenticated } = useAuth();
  const [status, setStatus] = useState<KycStatus | null>(null);
  const [checking, setChecking] = useState(false);

  const gate = useCallback(
    async (proceed: () => void) => {
      if (!isAuthenticated) {
        navigate(loginPath(location.pathname + location.search));
        return;
      }
      setChecking(true);
      try {
        const app = await kycRepository.get();
        if (app.status === "COMPLETED") proceed();
        else setStatus(app.status);
      } catch (err) {
        toast.show(friendlyError(err, t("kyc.genericError")), { tone: "error" });
      } finally {
        setChecking(false);
      }
    },
    [isAuthenticated, navigate, location.pathname, location.search, toast, t],
  );

  const keys = kycTextKeys(status ?? "NOT_STARTED");
  const sheet = (
    <Sheet open={status != null} onClose={() => setStatus(null)} title={t(keys.title)}>
      <p className="t-body-m t-muted">{t(keys.body)}</p>
      <div className="inv-gap-lg">
        <Button
          block
          onClick={() => {
            setStatus(null);
            navigate("/investor/onboarding");
          }}
        >
          {status === "UNDER_REVIEW" ? t("kycGate.viewStatus") : t("kycGate.complete")}
        </Button>
      </div>
    </Sheet>
  );

  return { gate, checking, sheet };
}
