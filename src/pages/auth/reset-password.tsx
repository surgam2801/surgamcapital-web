import { KeyRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import { Button, EmptyState, useToast } from "@/components/ui";
import { AuthCard, DemoNote } from "@/features/investor/components/Sections";
import { OtpField, PasswordField } from "@/features/investor/components/Forms";
import { AUTH_MODE } from "@/features/investor/config";
import { passwordResetRepository, resetChallengeStore } from "@/features/investor/repos/password-reset";
import { validateNewPassword, validateOtp } from "@/features/investor/validators";
import { friendlyError } from "@/lib/mf/errors";

/** Reset password (spec 5.6). Mock only: the API has no passwords. */
export default function ResetPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const challenge = resetChallengeStore.use();
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (AUTH_MODE !== "mock" || !challenge) {
    return (
      <AuthCard backTo="/login">
        <EmptyState icon={KeyRound} title={t("reset.title")} description={AUTH_MODE === "mock" ? t("reset.missing") : t("forgot.unavailable")} action={<Button to="/login">{t("otp.backToSignIn")}</Button>} />
      </AuthCard>
    );
  }

  const otpErr = validateOtp(otp);
  const pwErr = validateNewPassword(password);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    setError(null);
    if (otpErr || pwErr || !challenge) return;
    setBusy(true);
    try {
      await passwordResetRepository.resetPassword({ challengeId: challenge.challengeId, otp, newPassword: password });
      resetChallengeStore.clear();
      toast.show(t("reset.success"), { tone: "success" });
      navigate("/login", { replace: true });
    } catch (err) {
      setError(friendlyError(err, t("reset.error")));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard backTo="/login">
      <h1 className="t-headline-m inv-strong">{t("reset.title")}</h1>
      <p className="t-body-m t-muted inv-gap-sm">{t("reset.subtitle")}</p>
      <form onSubmit={onSubmit} noValidate className="inv-form">
        <OtpField label={t("reset.code")} value={otp} onValueChange={setOtp} error={touched && otpErr ? t(otpErr) : undefined} autoFocus />
        <PasswordField label={t("reset.newPassword")} hint={t("reset.helper")} value={password} onValueChange={setPassword} autoComplete="new-password" error={touched && pwErr ? t(pwErr) : undefined} />
        {error ? (
          <p role="alert" className="inv-error">
            {error}
          </p>
        ) : null}
        <DemoNote compact>{t("demo.passwordReset")}</DemoNote>
        <Button type="submit" block loading={busy}>
          {t("reset.submit")}
        </Button>
      </form>
      <p className="inv-center">
        <Link to="/login" className="inv-link">
          {t("otp.backToSignIn")}
        </Link>
      </p>
    </AuthCard>
  );
}
