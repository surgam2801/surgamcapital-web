import { useMutation } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import { Button, EmptyState } from "@/components/ui";
import {
  authApi,
  clearOtpFlow,
  readOtpFlow,
  RESEND_SECONDS,
  safeNext,
  saveOtpFlow,
  useAuth,
} from "@/lib/auth";
import { friendlyError } from "@/lib/mf/errors";
import { AuthCard } from "@/features/investor/components/Sections";
import { OtpField } from "@/features/investor/components/Forms";
import { signedInHome } from "@/features/investor/home-route";
import { validateOtp } from "@/features/investor/validators";

/** OTP verification for sign-in (/otp) and sign-up (/register/verify), spec 5.4. */
export default function OtpPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { verifyOtp } = useAuth();
  const [flow, setFlow] = useState(() => readOtpFlow());
  const [otp, setOtp] = useState("");
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const verify = useMutation({ mutationFn: verifyOtp });
  const resend = useMutation({
    mutationFn: authApi.resend,
    onSuccess: (c) => {
      if (!flow) return;
      const next = {
        ...flow,
        challengeId: c.challengeId,
        resendAt: Date.now() + RESEND_SECONDS * 1000,
      };
      saveOtpFlow(next);
      setFlow(next);
    },
    onError: (err) => setError(friendlyError(err, t("otp.errorResend"))),
  });

  if (!flow) {
    return (
      <AuthCard backTo="/login">
        <EmptyState
          title={t("otp.titleSignIn")}
          description={t("otp.missingChallenge")}
          action={<Button to="/login">{t("otp.backToSignIn")}</Button>}
        />
      </AuthCard>
    );
  }

  const kind = flow.kind;
  const secondsLeft = Math.max(0, Math.ceil((flow.resendAt - now) / 1000));
  const invalid = validateOtp(otp);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    setError(null);
    if (invalid || !flow) return;
    try {
      await verify.mutateAsync({ challengeId: flow.challengeId, otp });
      clearOtpFlow();
      navigate(
        kind === "signup"
          ? "/investor/onboarding"
          : safeNext(flow.next, await signedInHome()),
        { replace: true },
      );
    } catch (err) {
      setError(friendlyError(err, t("otp.errorVerify")));
    }
  }

  return (
    <AuthCard backTo={kind === "signup" ? "/register" : "/login"}>
      <h1 className="t-headline-m inv-strong">
        {kind === "signup" ? t("otp.titleSignUp") : t("otp.titleSignIn")}
      </h1>
      <p className="t-body-m t-muted inv-gap-sm">
        {t("otp.description", { destination: flow.destination })}
      </p>
      <form onSubmit={onSubmit} noValidate className="inv-form">
        <OtpField
          label={t("otp.label")}
          value={otp}
          onValueChange={setOtp}
          error={error ?? (touched && invalid ? t(invalid) : undefined)}
          autoFocus
        />
        <Button type="submit" block loading={verify.isPending}>
          {t("otp.verify")}
        </Button>
      </form>
      <div className="inv-center">
        {secondsLeft > 0 ? (
          <p className="t-body-m t-muted" role="timer">
            {t("otp.resendIn", { seconds: secondsLeft })}
          </p>
        ) : (
          <Button
            variant="text"
            onClick={() => resend.mutate(flow.challengeId)}
            loading={resend.isPending}
          >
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
