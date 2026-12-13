import { useMutation } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button, Input } from "@/components/ui";
import { firebaseAuthEnabled } from "@/lib/firebase";
import {
  authApi,
  RESEND_SECONDS,
  saveOtpFlow,
  safeNext,
  useAuth,
} from "@/lib/auth";
import { friendlyError } from "@/lib/mf/errors";
import { GoogleSignIn } from "./GoogleSignIn";
import { AuthCard } from "@/features/investor/components/Sections";
import { PasswordField } from "@/features/investor/components/Forms";
import { signedInHome } from "@/features/investor/home-route";

/** Sign in with username and password, then a code sent to the registered mobile, as in the mobile app. */
export default function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState(false);
  const next = params.get("next");
  const login = useMutation({
    mutationFn: authApi.login,
    onSuccess: async (c) => {
      if (c.expiresInSeconds === 0) {
        // Signed in without a code step (Firebase email sign-in).
        navigate(safeNext(next, await signedInHome()), { replace: true });
        return;
      }
      saveOtpFlow({
        challengeId: c.challengeId,
        destination: c.maskedDestination,
        kind: "signin",
        next: next ?? undefined,
        resendAt: Date.now() + RESEND_SECONDS * 1000,
      });
      navigate("/otp");
    },
  });

  useEffect(() => {
    if (isAuthenticated)
      void signedInHome().then((home) =>
        navigate(safeNext(next, home), { replace: true }),
      );
  }, [isAuthenticated, navigate, next]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (username.trim() && password)
      login.mutate({ username: username.trim(), password });
  }

  return (
    <AuthCard>
      <h1 className="t-headline-m">{t("login.title")}</h1>
      <p className="t-body-m t-muted inv-gap-sm">{t("login.subtitle")}</p>
      <form onSubmit={onSubmit} noValidate className="inv-form">
        <Input
          label={
            firebaseAuthEnabled ? t("register.email") : t("register.username")
          }
          placeholder={
            firebaseAuthEnabled ? t("register.email") : t("login.usernameHint")
          }
          type={firebaseAuthEnabled ? "email" : "text"}
          value={username}
          autoComplete={firebaseAuthEnabled ? "email" : "username"}
          onChange={(e) => setUsername(e.target.value)}
          error={
            touched && !username.trim()
              ? t("validation.usernameEmpty")
              : undefined
          }
          autoFocus
        />
        <PasswordField
          label={t("login.password")}
          placeholder={t("login.passwordHint")}
          value={password}
          onValueChange={setPassword}
          autoComplete="current-password"
          error={touched && !password ? t("login.passwordHint") : undefined}
        />
        <p className="inv-right">
          <Link to="/forgot-password" className="inv-link">
            {t("login.forgot")}
          </Link>
        </p>
        {login.error ? (
          <p role="alert" className="inv-error">
            {friendlyError(login.error, t("login.error"))}
          </p>
        ) : null}
        <Button type="submit" block loading={login.isPending}>
          {t("login.submit")}
        </Button>
      </form>
      <GoogleSignIn next={next} />
      <p className="inv-center t-body-m">
        <span className="t-muted">{t("login.newInvestor")}</span>{" "}
        <Link
          to={next ? `/register?next=${encodeURIComponent(next)}` : "/register"}
          className="inv-link"
        >
          {t("login.createAccount")}
        </Link>
      </p>
    </AuthCard>
  );
}
