import { Eye, EyeOff } from "lucide-react";
import { useState, type InputHTMLAttributes } from "react";
import { useTranslation } from "react-i18next";
import { Field } from "@/components/ui";
import { digitsOnly } from "../validators";

type Base = { label: string; hint?: string; error?: string; value: string; onValueChange: (v: string) => void } & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "size">;

/** +91 prefix, digits only, max 10. */
export function PhoneField({ label, hint, error, value, onValueChange, ...rest }: Base) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(a11y) => (
        <div className="inv-affix">
          <span className="inv-affix__pre" aria-hidden="true">
            +91
          </span>
          <input
            className="ui-input inv-affix__input"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            value={value}
            onChange={(e) => onValueChange(digitsOnly(e.target.value, 10))}
            {...a11y}
            {...rest}
          />
        </div>
      )}
    </Field>
  );
}

/** Six-digit code: numeric keypad, one-time-code autofill, wide letter-spacing. */
export function OtpField({ label, hint, error, value, onValueChange, ...rest }: Base) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(a11y) => (
        <input
          className="ui-input inv-otp"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={value}
          onChange={(e) => onValueChange(digitsOnly(e.target.value, 6))}
          {...a11y}
          {...rest}
        />
      )}
    </Field>
  );
}

/** Digits-only field of any length (PAN is handled by TextField with upper-casing). */
export function DigitsField({ label, hint, error, value, onValueChange, max, prefix, ...rest }: Base & { max: number; prefix?: string }) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(a11y) => (
        <div className="inv-affix">
          {prefix ? (
            <span className="inv-affix__pre" aria-hidden="true">
              {prefix}
            </span>
          ) : null}
          <input className="ui-input inv-affix__input" type="text" inputMode="numeric" maxLength={max} value={value} onChange={(e) => onValueChange(digitsOnly(e.target.value, max))} {...a11y} {...rest} />
        </div>
      )}
    </Field>
  );
}

export function PasswordField({ label, hint, error, value, onValueChange, ...rest }: Base) {
  const { t } = useTranslation();
  const [show, setShow] = useState(false);
  return (
    <Field label={label} hint={hint} error={error}>
      {(a11y) => (
        <div className="inv-affix">
          <input className="ui-input inv-affix__input" type={show ? "text" : "password"} value={value} onChange={(e) => onValueChange(e.target.value)} {...a11y} {...rest} />
          <button type="button" className="inv-affix__btn" onClick={() => setShow((s) => !s)} aria-label={show ? t("auth.hidePassword") : t("auth.showPassword")} aria-pressed={show}>
            {show ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        </div>
      )}
    </Field>
  );
}
