import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import { Button, Input } from "@/components/ui";
import { AuthCard } from "@/features/investor/components/Sections";
import { resetChallengeStore } from "@/features/investor/repos/password-reset";
import { authApi } from "@/lib/auth";
import { firebaseAuthEnabled } from "@/lib/firebase";
import { friendlyError } from "@/lib/mf/errors";

/** Forgot password (spec 5.5): sends a code to the account's mobile number. */
export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    setError(null);
    if (!identifier.trim()) return;
    setBusy(true);
    try {
      const c = await authApi.forgotPassword(identifier.trim());
      if (c.expiresInSeconds === 0) {
        // Firebase emails a reset link, so there is no code screen.
        setSentTo(identifier.trim());
        return;
      }
      resetChallengeStore.set({ challengeId: c.challengeId });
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
      <p className="t-body-m t-muted inv-gap-sm">{firebaseAuthEnabled ? t("forgot.subtitleEmail") : t("forgot.subtitle")}</p>
      <form onSubmit={onSubmit} noValidate className="inv-form">
        <Input
          label={firebaseAuthEnabled ? t("forgot.fieldEmail") : t("forgot.field")}
          value={identifier}
          autoComplete="username"
          onChange={(e) => setIdentifier(e.target.value)}
          error={touched && !identifier.trim() ? t("validation.usernameEmpty") : undefined}
          autoFocus
        />
        {error ? (
          <p role="alert" className="inv-error">
            {error}
          </p>
        ) : null}
        {sentTo ? (
          <p role="status" className="t-body-m">
            {t("forgot.sentEmail", { email: sentTo })}
          </p>
        ) : null}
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
