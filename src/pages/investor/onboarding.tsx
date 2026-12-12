import { BadgeCheck, Camera, Hourglass, RefreshCw, ScanFace, Search } from "lucide-react";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Button, ErrorState, Input, PageHeader, Panel, PillTab, ProgressSteps, SectionHeading, SourceNote, Spinner, StatusBadge, useToast } from "@/components/ui";
import { RequireAuth } from "@/lib/auth";
import { friendlyError } from "@/lib/mf/errors";
import { DemoNote, Page } from "@/features/investor/components/Sections";
import { DigitsField, OtpField } from "@/features/investor/components/Forms";
import { AUTH_MODE } from "@/features/investor/config";
import { signedInHome } from "@/features/investor/home-route";
import { useKyc } from "@/features/investor/hooks";
import { KYC_STATUSES, kycInProgress, kycStep, kycTextKeys, type KycApplication, type KycStatus } from "@/features/investor/repos/kyc";
import { validateAadhaar, validateOtp, validatePan } from "@/features/investor/validators";

const TEST_LABEL: Record<KycStatus, string> = {
  NOT_STARTED: "kyc.test.notStarted",
  OTP_SENT: "kyc.test.otpSent",
  SELFIE_REQUIRED: "kyc.test.selfie",
  READY_TO_SUBMIT: "kyc.test.review",
  UNDER_REVIEW: "kyc.test.inReview",
  COMPLETED: "kyc.test.completed",
  REJECTED: "kyc.test.rejected",
};

/** Downscale a photo to <= 1080px wide JPEG at quality 0.8 before it is uploaded. */
async function toJpeg(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1080 / bmp.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.8));
    return blob ?? file;
  } catch {
    return file;
  }
}

function Details({ app }: { app: KycApplication }) {
  const { t } = useTranslation();
  const d = app.details;
  const rows: [string, string | undefined][] = [
    [t("kyc.name"), d?.fullName],
    [t("kyc.dob"), d?.dateOfBirth],
    [t("kyc.gender"), d?.gender],
    [t("kyc.address"), d?.address],
    [t("kyc.panRow"), app.maskedPan],
    [t("kyc.aadhaarRow"), app.maskedAadhaar],
  ];
  return (
    <dl className="inv-details">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt className="t-body-m t-muted">{k}</dt>
          <dd className="t-body-m">{v ?? t("common.noValue")}</dd>
        </div>
      ))}
    </dl>
  );
}

function Onboarding() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const { query, start, verifyOtp, uploadSelfie, submit, setStatus } = useKyc();
  const app = query.data;
  const [view, setView] = useState<number | null>(null);
  const [pan, setPan] = useState("");
  const [aadhaar, setAadhaar] = useState("");
  const [consent, setConsent] = useState(false);
  const [otp, setOtp] = useState("");
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (query.isPending) {
    return (
      <div className="inv-center-block">
        <Spinner size={32} />
      </div>
    );
  }
  if (query.isError || !app) {
    return <ErrorState title={t("kyc.genericError")} description={friendlyError(query.error)} onRetry={() => void query.refetch()} />;
  }

  const status = app.status;
  const keys = kycTextKeys(status);
  const progress = kycInProgress(status);
  const reached = kycStep(status);
  const step = view ?? reached;
  const busy = start.isPending || verifyOtp.isPending || uploadSelfie.isPending || submit.isPending;
  const fail = (e: unknown) => setError(friendlyError(e, t("kyc.genericError")));
  const panErr = validatePan(pan);
  const aadhaarErr = validateAadhaar(aadhaar);
  const otpErr = validateOtp(otp);

  function onIdentity(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    setError(null);
    if (panErr || aadhaarErr) return;
    if (!consent) return setError(t("kyc.consentError"));
    start.mutate(
      { pan, aadhaar },
      {
        onSuccess: () => {
          setView(null);
          setAadhaar("");
          setTouched(false);
        },
        onError: fail,
      },
    );
  }

  function onOtp(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    setError(null);
    if (otpErr) return;
    verifyOtp.mutate(otp, {
      onSuccess: () => {
        setOtp("");
        setView(null);
        setTouched(false);
      },
      onError: fail,
    });
  }

  async function onSelfie(file: File | undefined) {
    if (!file) return;
    setError(null);
    uploadSelfie.mutate(await toJpeg(file), { onSuccess: () => setView(null), onError: fail });
  }

  let body: ReactNode;
  if (status === "UNDER_REVIEW") {
    body = (
      <>
        <StatusBadge tone="warning" icon={Hourglass} label={t("kyc.underReviewBadge")} />
        <dl className="inv-details inv-gap-md">
          <div>
            <dt className="t-body-m t-muted">{t("kyc.submitted")}</dt>
            <dd className="t-body-m">{app.submittedAt?.slice(0, 10) ?? t("common.noValue")}</dd>
          </div>
          <div>
            <dt className="t-body-m t-muted">{t("kyc.reference")}</dt>
            <dd className="t-body-m">{app.applicationReference}</dd>
          </div>
        </dl>
        <div className="inv-stack inv-gap-lg">
          <Button variant="outlined" icon={RefreshCw} block loading={query.isFetching} onClick={() => void query.refetch()}>
            {t("kyc.refresh")}
          </Button>
          <Button block icon={Search} to="/explore">
            {t("kyc.exploreFunds")}
          </Button>
        </div>
      </>
    );
  } else if (status === "COMPLETED") {
    body = (
      <>
        <StatusBadge tone="success" icon={BadgeCheck} label={t("kyc.completeBadge")} />
        <div className="inv-gap-md">
          <Details app={app} />
        </div>
        <div className="inv-gap-lg">
          <Button block icon={Search} to="/explore">
            {t("kyc.exploreFunds")}
          </Button>
        </div>
      </>
    );
  } else if (step === 1 && progress) {
    body = (
      <form onSubmit={onOtp} noValidate className="inv-form">
        <p className="t-body-m">{t("kyc.otpIntro", { maskedAadhaar: app.maskedAadhaar ?? "", otpSentTo: app.otpSentTo ?? "" })}</p>
        <OtpField label={t("kyc.otpLabel")} value={otp} onValueChange={setOtp} error={touched && otpErr ? t(otpErr) : undefined} autoFocus />
        <Button type="submit" block loading={verifyOtp.isPending}>
          {t("kyc.verifyOtp")}
        </Button>
      </form>
    );
  } else if (step === 2 && progress) {
    body = (
      <div className="inv-center-col">
        <ScanFace size={48} color="var(--color-blue)" aria-hidden="true" />
        <p className="t-body-m inv-center">{t("kyc.selfieIntro")}</p>
        <input ref={fileRef} type="file" accept="image/*" capture="user" className="visually-hidden" tabIndex={-1} aria-hidden="true" onChange={(e) => void onSelfie(e.target.files?.[0])} />
        <Button block icon={Camera} loading={uploadSelfie.isPending} onClick={() => fileRef.current?.click()}>
          {t("kyc.takeSelfie")}
        </Button>
      </div>
    );
  } else if (step === 3 && progress) {
    body = (
      <>
        <SectionHeading as="h2" title={t("kyc.checkDetails")} subtitle={t("kyc.fetchedFrom", { source: app.details?.source ?? "" })} />
        <div className="inv-gap-md">
          <Details app={app} />
        </div>
        <div className="inv-gap-lg">
          <Button block loading={submit.isPending} onClick={() => submit.mutate(undefined, { onError: fail })}>
            {t("kyc.submit")}
          </Button>
        </div>
      </>
    );
  } else {
    body = (
      <form onSubmit={onIdentity} noValidate className="inv-form">
        {status === "REJECTED" ? <SourceNote tone="warning" source={t("kyc.notVerified")} caption={app.rejectionReason ?? t("kyc.rejectedBody")} /> : null}
        <Input
          label={t("kyc.pan")}
          placeholder={t("kyc.panHint")}
          value={pan}
          maxLength={10}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => setPan(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
          error={touched && panErr ? t(panErr) : undefined}
        />
        <DigitsField label={t("kyc.aadhaar")} placeholder={t("kyc.aadhaarHint")} value={aadhaar} onValueChange={setAadhaar} max={12} autoComplete="off" error={touched && aadhaarErr ? t(aadhaarErr) : undefined} />
        <label className="inv-check">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span className="t-body-m">{t("kyc.consent")}</span>
        </label>
        <Button type="submit" block loading={start.isPending}>
          {t("kyc.continue")}
        </Button>
      </form>
    );
  }

  return (
    <Page width={560}>
      <PageHeader eyebrow={t("kyc.eyebrow")} title={t(keys.title)} subtitle={t(keys.body)} />
      {progress ? (
        <div className="inv-gap-md">
          <ProgressSteps labels={[t("kyc.step1"), t("kyc.step2"), t("kyc.step3"), t("kyc.step4")]} current={step} reached={reached} onStepTap={busy ? undefined : (i) => setView(i === reached ? null : i)} />
        </div>
      ) : null}
      <div className="inv-gap-md">
        <Panel>{body}</Panel>
      </div>
      {error ? (
        <p role="alert" className="inv-error inv-gap-sm">
          {error}
        </p>
      ) : null}
      {progress ? (
        <p className="inv-center inv-gap-sm">
          <Button variant="text" onClick={() => void signedInHome().then((h) => navigate(h))}>
            {t("kyc.skip")}
          </Button>
        </p>
      ) : null}
      <div className="inv-gap-sm">
        <SourceNote source={t("kyc.secureSource")} caption={t("kyc.secureCaption")} />
      </div>
      <div className="inv-gap-sm">
        <DemoNote>{t("demo.kyc")}</DemoNote>
      </div>
      {AUTH_MODE === "mock" ? (
        <section className="inv-testpanel" aria-labelledby="kyc-test">
          <h2 id="kyc-test" className="t-title-s">
            {t("kyc.testTitle")}
          </h2>
          <p className="t-body-s t-muted">{t("kyc.testNote")}</p>
          <div className="inv-wrap">
            {KYC_STATUSES.map((s) => (
              <PillTab
                key={s}
                label={t(TEST_LABEL[s])}
                selected={s === status}
                onClick={() => {
                  setView(null);
                  setStatus.mutate(s, { onError: (e) => toast.show(friendlyError(e), { tone: "error" }) });
                }}
              />
            ))}
          </div>
        </section>
      ) : null}
    </Page>
  );
}

export default function OnboardingPage() {
  return (
    <RequireAuth>
      <Onboarding />
    </RequireAuth>
  );
}
