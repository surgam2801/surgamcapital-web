import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import { Button, EmptyState } from "@/components/ui";
import { clearOtpFlow, displayPhone, readOtpFlow, safeNext, saveOtpFlow, useAuth } from "@/lib/auth";
import { friendlyError } from "@/lib/mf/errors";
import { trpc } from "@/lib/trpc";
import { AuthCard } from "@/features/investor/components/Sections";
import { OtpField } from "@/features/investor/components/Forms";
import { signedInHome } from "@/features/investor/home-route";
import { authFlowStore, RESEND_SECONDS, startFlow } from "@/features/investor/repos/auth-flow";
import { validateOtp } from "@/features/investor/validators";

/** OTP verification for sign-in (/otp) and sign-up (/register/verify), spec 5.4. */
export default function OtpPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { requestOtp, verifyOtp } = useAuth();
  const updateName = trpc.investor.updateName.useMutation();
  const [flow] = useState(() => readOtpFlow());
  const extra = authFlowStore.use();
  const kind = extra?.kind ?? "signin";
  const [otp, setOtp] = useState("");
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!flow) {
    return (
      <AuthCard backTo="/login">
        <EmptyState title={t("otp.titleSignIn")} description={t("otp.missingChallenge")} action={<Button to="/login">{t("otp.backToSignIn")}</Button>} />
      </AuthCard>
    );
  }

  const phone10 = displayPhone(flow.phone);
  const masked = `******${phone10.slice(-4)}`;
  const secondsLeft = Math.max(0, Math.ceil(((extra?.resendAt ?? 0) - now) / 1000));
  const invalid = validateOtp(otp);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    setError(null);
    if (invalid || !flow) return;
    try {
      await verifyOtp.mutateAsync({ phone: flow.phone, otp });
      if (kind === "signup" && extra?.name) await updateName.mutateAsync({ name: extra.name }).catch(() => undefined);
      clearOtpFlow();
      authFlowStore.clear();
      navigate(kind === "signup" ? "/investor/onboarding" : safeNext(flow.next, await signedInHome()), { replace: true });
    } catch (err) {
      setError(friendlyError(err, t("otp.errorVerify")));
    }
  }

  function resend() {
    if (!flow) return;
    setError(null);
    requestOtp.mutate(
      { phone: flow.phone },
      {
        onSuccess: (r) => {
          if (r.ok) {
            saveOtpFlow({ ...flow, devOtp: r.devOtp });
            startFlow(kind, extra?.name, RESEND_SECONDS);
          } else startFlow(kind, extra?.name, r.retryInSec);
        },
        onError: (err) => setError(friendlyError(err, t("otp.errorResend"))),
      },
    );
  }

  return (
    <AuthCard backTo={kind === "signup" ? "/register" : "/login"}>
      <h1 className="t-headline-m inv-strong">{kind === "signup" ? t("otp.titleSignUp") : t("otp.titleSignIn")}</h1>
      <p className="t-body-m t-muted inv-gap-sm">{t("otp.description", { destination: masked })}</p>
      <form onSubmit={onSubmit} noValidate className="inv-form">
        <OtpField label={t("otp.label")} value={otp} onValueChange={setOtp} error={error ?? (touched && invalid ? t(invalid) : undefined)} autoFocus />
        {flow.devOtp ? (
          <p className="inv-note" role="note">
            {t("otp.devNote", { otp: flow.devOtp })}
          </p>
        ) : null}
        <Button type="submit" block loading={verifyOtp.isPending}>
          {t("otp.verify")}
        </Button>
      </form>
      <div className="inv-center">
        {secondsLeft > 0 ? (
          <p className="t-body-m t-muted" role="timer">
            {t("otp.resendIn", { seconds: secondsLeft })}
          </p>
        ) : (
          <Button variant="text" onClick={resend} loading={requestOtp.isPending}>
            {t("otp.resend")}
          </Button>
        )}
      </div>
      <p className="inv-center">
        <Link to="/login" className="inv-link">
          {t("otp.backToSignIn")}
        </Link>
      </p>
    </AuthCard>
  );
}
