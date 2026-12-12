import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button, Input, PageHeader } from "@/components/ui";
import { saveOtpFlow, useAuth } from "@/lib/auth";
import { friendlyError } from "@/lib/mf/errors";
import { Page } from "@/features/investor/components/Sections";
import { PhoneField } from "@/features/investor/components/Forms";
import { startFlow } from "@/features/investor/repos/auth-flow";
import { validateMobile } from "@/features/investor/validators";

/**
 * Create account (spec 5.7). The API has no password accounts yet (NEEDS NEW BACKEND:
 * `investor.register`), so signing up is a first mobile-OTP sign-in that creates the investor;
 * the name is saved after verification.
 */
export default function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { requestOtp } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [touched, setTouched] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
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
          if (!r.ok) return setMessage(t("login.wait", { seconds: r.retryInSec }));
          saveOtpFlow({ phone, next: params.get("next") ?? undefined, devOtp: r.devOtp });
          startFlow("signup", name.trim() || undefined);
          navigate("/register/verify");
        },
      },
    );
  }

  return (
    <Page width={620}>
      <PageHeader eyebrow={t("register.eyebrow")} title={t("register.title")} subtitle={t("register.subtitle")} />
      <form onSubmit={onSubmit} noValidate className="inv-form inv-form--card">
        <Input label={t("register.name")} hint={t("common.optional")} value={name} maxLength={80} autoComplete="name" onChange={(e) => setName(e.target.value)} />
        <PhoneField label={t("register.mobile")} placeholder={t("register.mobileHint")} value={phone} onValueChange={setPhone} error={touched && invalid ? t(invalid) : undefined} />
        <p className="t-body-s t-muted">{t("register.mobileOnlyNote")}</p>
        <section className="inv-next" aria-labelledby="register-next">
          <h2 id="register-next" className="t-title-s inv-strong">
            {t("register.nextTitle")}
          </h2>
          <ul>
            {(["register.next1", "register.next2", "register.next3"] as const).map((k) => (
              <li key={k} className="t-body-m">
                {t(k)}
              </li>
            ))}
          </ul>
        </section>
        {message ? (
          <p role="status" className="inv-note">
            {message}
          </p>
        ) : null}
        {requestOtp.error ? (
          <p role="alert" className="inv-error">
            {friendlyError(requestOtp.error, t("register.error"))}
          </p>
        ) : null}
        <Button type="submit" block loading={requestOtp.isPending}>
          {t("register.submit")}
        </Button>
        <p className="inv-center">
          <Link to="/login" className="inv-link">
            {t("register.back")}
          </Link>
        </p>
      </form>
    </Page>
  );
}
