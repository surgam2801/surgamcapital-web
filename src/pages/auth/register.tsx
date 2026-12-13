import { GoogleSignIn } from "./GoogleSignIn";
import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button, Input, PageHeader } from "@/components/ui";
import { authApi, RESEND_SECONDS, saveOtpFlow } from "@/lib/auth";
import { friendlyError } from "@/lib/mf/errors";
import { Page } from "@/features/investor/components/Sections";
import {
  PasswordField,
  PhoneField,
} from "@/features/investor/components/Forms";
import {
  validateEmail,
  validateMobile,
  validateNewPassword,
} from "@/features/investor/validators";

/** Create account: the account exists once the mobile number is verified on the next screen. */
export default function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState(false);
  const register = useMutation({
    mutationFn: authApi.register,
    onSuccess: (c) => {
      if (c.expiresInSeconds === 0) {
        // Account created and signed in without a code step (Firebase).
        navigate("/investor/onboarding", { replace: true });
        return;
      }
      saveOtpFlow({
        challengeId: c.challengeId,
        destination: c.maskedDestination,
        kind: "signup",
        next: params.get("next") ?? undefined,
        resendAt: Date.now() + RESEND_SECONDS * 1000,
      });
      navigate("/register/verify");
    },
  });
  const errors = {
    username: /^[a-zA-Z0-9._-]{3,40}$/.test(username.trim())
      ? null
      : "validation.username",
    email: validateEmail(email),
    mobile: validateMobile(phone),
    password: validateNewPassword(password),
  };
  const shown = (key: keyof typeof errors) =>
    touched && errors[key] ? t(errors[key]) : undefined;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (Object.values(errors).every((x) => !x))
      register.mutate({
        username: username.trim(),
        email: email.trim(),
        mobileNumber: phone,
        password,
      });
  }

  return (
    <Page width={620}>
      <PageHeader
        eyebrow={t("register.eyebrow")}
        title={t("register.title")}
        subtitle={t("register.subtitle")}
      />
      <form onSubmit={onSubmit} noValidate className="inv-form inv-form--card">
        <Input
          label={t("register.username")}
          value={username}
          maxLength={40}
          autoComplete="username"
          onChange={(e) => setUsername(e.target.value)}
          error={shown("username")}
        />
        <Input
          label={t("register.email")}
          type="email"
          value={email}
          maxLength={320}
          autoComplete="email"
          onChange={(e) => setEmail(e.target.value)}
          error={shown("email")}
        />
        <PhoneField
          label={t("register.mobile")}
          placeholder={t("register.mobileHint")}
          value={phone}
          onValueChange={setPhone}
          error={shown("mobile")}
        />
        <PasswordField
          label={t("register.password")}
          hint={t("register.passwordHelper")}
          value={password}
          onValueChange={setPassword}
          autoComplete="new-password"
          error={shown("password")}
        />
        <section className="inv-next" aria-labelledby="register-next">
          <h2 id="register-next" className="t-title-s inv-strong">
            {t("register.nextTitle")}
          </h2>
          <ul>
            {(
              ["register.next1", "register.next2", "register.next3"] as const
            ).map((k) => (
              <li key={k} className="t-body-m">
                {t(k)}
              </li>
            ))}
          </ul>
        </section>
        {register.error ? (
          <p role="alert" className="inv-error">
            {friendlyError(register.error, t("register.error"))}
          </p>
        ) : null}
        <Button type="submit" block loading={register.isPending}>
          {t("register.submit")}
        </Button>
        <p className="inv-center">
          <Link to="/login" className="inv-link">
            {t("register.back")}
          </Link>
        </p>
      </form>
      <GoogleSignIn next={params.get("next")} />
    </Page>
  );
}
