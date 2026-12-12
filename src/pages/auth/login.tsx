import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui";
import { saveOtpFlow, safeNext, useAuth } from "@/lib/auth";
import { friendlyError } from "@/lib/mf/errors";
import { AuthCard } from "@/features/investor/components/Sections";
import { PhoneField } from "@/features/investor/components/Forms";
import { AUTH_MODE } from "@/features/investor/config";
import { signedInHome } from "@/features/investor/home-route";
import { startFlow } from "@/features/investor/repos/auth-flow";
import { validateMobile } from "@/features/investor/validators";

/**
 * Sign in (spec 5.3, option b): the API signs investors in with a mobile number and a one-time
 * code, so the username/password pair of the mobile app is replaced by a mobile number field.
 */
export default function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { requestOtp, isAuthenticated } = useAuth();
  const [phone, setPhone] = useState("");
  const [touched, setTouched] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const next = params.get("next");

  useEffect(() => {
    if (isAuthenticated) void signedInHome().then((home) => navigate(safeNext(next, home), { replace: true }));
  }, [isAuthenticated, navigate, next]);

  const invalid = validateMobile(phone);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    setMessage(null);
    if (invalid) return;
    requestOtp.mutate(
      { phone },
      {
        onSuccess: (r) => {
          if (!r.ok) {
            setMessage(t("login.wait", { seconds: r.retryInSec }));
            return;
          }
          saveOtpFlow({ phone, next: next ?? undefined, devOtp: r.devOtp });
          startFlow("signin");
          navigate("/otp");
        },
      },
    );
  }

  return (
    <AuthCard>
      <h1 className="t-headline-m">{t("login.title")}</h1>
      <p className="t-body-m t-muted inv-gap-sm">{t("login.subtitle")}</p>
      <form onSubmit={onSubmit} noValidate className="inv-form">
        <PhoneField label={t("register.mobile")} placeholder={t("register.mobileHint")} value={phone} onValueChange={setPhone} error={touched && invalid ? t(invalid) : undefined} autoFocus />
        {AUTH_MODE === "mock" ? (
          <p className="inv-right">
            <Link to="/forgot-password" className="inv-link">
              {t("login.forgot")}
            </Link>
          </p>
        ) : null}
        {message ? (
          <p role="status" className="inv-note">
            {message}
          </p>
        ) : null}
        {requestOtp.error ? (
          <p role="alert" className="inv-error">
            {friendlyError(requestOtp.error, t("login.error"))}
          </p>
        ) : null}
        <Button type="submit" block loading={requestOtp.isPending}>
          {t("login.otpSubmit")}
        </Button>
      </form>
      <p className="inv-center t-body-m">
        <span className="t-muted">{t("login.newInvestor")}</span>{" "}
        <Link to={next ? `/register?next=${encodeURIComponent(next)}` : "/register"} className="inv-link">
          {t("login.createAccount")}
        </Link>
      </p>
    </AuthCard>
  );
}
