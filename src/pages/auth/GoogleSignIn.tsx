import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui";
import { safeNext } from "@/lib/auth";
import { firebaseAuthApi } from "@/lib/auth/firebase-auth";
import { firebaseAuthEnabled } from "@/lib/firebase";
import { signedInHome } from "@/features/investor/home-route";

/** "Continue with Google", shown only when Firebase sign-in is configured. */
export function GoogleSignIn({ next }: { next?: string | null }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!firebaseAuthEnabled) return null;

  async function onClick() {
    setBusy(true);
    setError(null);
    try {
      const { isNewUser } = await firebaseAuthApi.google();
      navigate(
        isNewUser
          ? "/investor/onboarding"
          : safeNext(next ?? null, await signedInHome()),
        { replace: true },
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Google sign-in failed. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <p className="inv-center t-body-m t-muted">or</p>
      <Button
        type="button"
        variant="outlined"
        block
        loading={busy}
        onClick={onClick}
      >
        Continue with Google
      </Button>
      {error ? (
        <p role="alert" className="inv-error">
          {error}
        </p>
      ) : null}
    </>
  );
}
