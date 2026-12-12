import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { isValidPhoneInput, saveOtpFlow, useAuth } from "@/lib/auth";
import { friendlyError } from "@/lib/mf/errors";

/** Step 1 of sign-in: phone number. Minimal working form; real UI comes later. */
export default function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { requestOtp } = useAuth();
  const [phone, setPhone] = useState("");
  const [info, setInfo] = useState<string | null>(null);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    requestOtp.mutate(
      { phone },
      {
        onSuccess: (r) => {
          if (!r.ok) {
            setInfo(`Please wait ${r.retryInSec} seconds before asking for another code.`);
            return;
          }
          saveOtpFlow({ phone, next: params.get("next") ?? undefined, devOtp: r.devOtp });
          navigate("/otp");
        },
      },
    );
  }

  return (
    <section>
      <h1>Sign in or sign up</h1>
      <p>Use your mobile number. We will send you a 6-digit code.</p>
      <form onSubmit={onSubmit}>
        <label htmlFor="phone">Mobile number</label>
        <input
          id="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          maxLength={14}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          autoFocus
        />
        <button type="submit" disabled={!isValidPhoneInput(phone) || requestOtp.isPending}>
          Send code
        </button>
      </form>
      {info ? <p role="status">{info}</p> : null}
      {requestOtp.error ? <p role="alert">{friendlyError(requestOtp.error)}</p> : null}
    </section>
  );
}
