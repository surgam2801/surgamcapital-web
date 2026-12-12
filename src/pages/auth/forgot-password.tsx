import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import { Button, EmptyState, Input } from "@/components/ui";
import { KeyRound } from "lucide-react";
import { AuthCard, DemoNote } from "@/features/investor/components/Sections";
import { AUTH_MODE } from "@/features/investor/config";
import { passwordResetRepository, resetChallengeStore } from "@/features/investor/repos/password-reset";
import { friendlyError } from "@/lib/mf/errors";

/** Forgot password (spec 5.5). Mock only: the API has no passwords. */
export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (AUTH_MODE !== "mock") {
    return (
      <AuthCard backTo="/login">
        <EmptyState icon={KeyRound} title={t("forgot.title")} description={t("forgot.unavailable")} action={<Button to="/login">{t("otp.backToSignIn")}</Button>} />
      </AuthCard>
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    setError(null);
    if (!identifier.trim()) return;
    setBusy(true);
    try {
      const c = await passwordResetRepository.forgotPassword(identifier.trim());
      resetChallengeStore.set({ challengeId: c.challengeId, maskedDestination: c.maskedDestination });
      navigate("/reset-password");
    } catch (err) {
      setError(friendlyError(err, t("reset.error")));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard backTo="/login">
      <h1 className="t-headline-m">{t("forgot.title")}</h1>
      <p className="t-body-m t-muted inv-gap-sm">{t("forgot.subtitle")}</p>
      <form onSubmit={onSubmit} noValidate className="inv-form">
        <Input label={t("forgot.field")} value={identifier} autoComplete="username" onChange={(e) => setIdentifier(e.target.value)} error={touched && !identifier.trim() ? t("validation.usernameEmpty") : undefined} autoFocus />
        {error ? (
          <p role="alert" className="inv-error">
            {error}
          </p>
        ) : null}
        <DemoNote compact>{t("demo.passwordReset")}</DemoNote>
        <Button type="submit" block loading={busy}>
          {t("forgot.continue")}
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
