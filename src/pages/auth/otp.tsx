import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { clearOtpFlow, displayPhone, readOtpFlow, safeNext, saveOtpFlow, useAuth } from "@/lib/auth";
import { friendlyError } from "@/lib/mf/errors";

/** Step 2 of sign-in: the 6-digit code. Minimal working form; real UI comes later. */
export default function OtpPage() {
  const navigate = useNavigate();
  const [flow, setFlow] = useState(readOtpFlow);
  const { requestOtp, verifyOtp } = useAuth();
  const [otp, setOtp] = useState("");
  const [info, setInfo] = useState<string | null>(null);

  if (!flow) return <Navigate to="/login" replace />;
  const { phone } = flow;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    verifyOtp.mutate(
      { phone, otp },
      {
        onSuccess: () => {
          clearOtpFlow();
          navigate(safeNext(flow?.next), { replace: true });
        },
      },
    );
  }

  function resend() {
    requestOtp.mutate(
      { phone },
      {
        onSuccess: (r) => {
          if (!r.ok) return setInfo(`Please wait ${r.retryInSec} seconds before asking for another code.`);
          const next = { ...flow!, devOtp: r.devOtp };
          saveOtpFlow(next);
          setFlow(next);
          setInfo("We sent a new code.");
        },
      },
    );
  }

  const error = verifyOtp.error ?? requestOtp.error;

  return (
    <section>
      <h1>Enter the code</h1>
      <p>We sent a code to +91 {displayPhone(phone)}.</p>
      {flow.devOtp ? <p role="note">Development mode: no SMS provider is set up, so your code is {flow.devOtp}.</p> : null}
      <form onSubmit={onSubmit}>
        <label htmlFor="otp">6-digit code</label>
        <input
          id="otp"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
          autoFocus
        />
        <button type="submit" disabled={otp.length !== 6 || verifyOtp.isPending}>
          Verify and continue
        </button>
      </form>
      <button type="button" onClick={() => navigate("/login")}>
        Change number
      </button>
      <button type="button" onClick={resend} disabled={requestOtp.isPending}>
        Resend code
      </button>
      {info ? <p role="status">{info}</p> : null}
      {error ? <p role="alert">{friendlyError(error)}</p> : null}
    </section>
  );
}
