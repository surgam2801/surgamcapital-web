import { Bookmark, BookOpen, BadgeCheck, Calculator, IdCard, LogOut, Palette, Search, Languages, ArrowRight, Gauge } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Button, ErrorState, LinkCard, PageHeader, SectionHeading, Skeleton, SpotlightPanel, useToast } from "@/components/ui";
import { RequireAuth, useAuth } from "@/lib/auth";
import { friendlyError } from "@/lib/mf/errors";
import { DemoNote, Page, SakhiFab } from "@/features/investor/components/Sections";
import { useKyc } from "@/features/investor/hooks";
import { kycTextKeys, type KycStatus } from "@/features/investor/repos/kyc";

const KYC_BUTTON: Record<KycStatus, string> = {
  NOT_STARTED: "home.kycStart",
  OTP_SENT: "home.kycContinue",
  SELFIE_REQUIRED: "home.kycContinue",
  READY_TO_SUBMIT: "home.kycContinue",
  UNDER_REVIEW: "home.kycViewStatus",
  COMPLETED: "home.kycViewDetails",
  REJECTED: "home.kycContinue",
};

function InvestorHome() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const { investor, logout } = useAuth();
  const { query } = useKyc();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    try {
      await logout();
    } catch (err) {
      toast.show(friendlyError(err, t("home.signedOutDevice")));
    } finally {
      setBusy(false);
      navigate("/", { replace: true });
    }
  }

  const status = query.data?.status;
  const keys = kycTextKeys(status ?? "NOT_STARTED");

  return (
    <Page>
      <PageHeader
        eyebrow={t("home.eyebrow")}
        title={investor?.fullName ? t("home.titleNamed", { name: investor.fullName }) : t("home.title")}
        subtitle={t("home.subtitle")}
        trailing={
          <Button variant="outlined" icon={LogOut} onClick={() => void signOut()} loading={busy}>
            {busy ? t("home.signingOut") : t("home.signOut")}
          </Button>
        }
      />
      {investor ? <p className="t-body-m t-muted inv-gap-xs">{t("home.signedInAs", { phone: investor.maskedMobile })}</p> : null}

      <div className="inv-gap-md">
        {query.isPending ? (
          <Skeleton height={140} radius={20} />
        ) : query.isError ? (
          <ErrorState title={t("kyc.genericError")} description={friendlyError(query.error)} onRetry={() => void query.refetch()} />
        ) : (
          <SpotlightPanel
            compact
            eyebrow={t("home.kycEyebrow")}
            title={t(keys.title)}
            description={t(keys.body)}
            icon={status === "COMPLETED" ? BadgeCheck : IdCard}
            trailing={
              <div className="inv-wrap">
                <Button variant="hero" icon={ArrowRight} to="/investor/onboarding">
                  {t(KYC_BUTTON[status ?? "NOT_STARTED"])}
                </Button>
                <Button variant="heroAccentOutline" icon={Search} to="/explore">
                  {t("home.exploreFunds")}
                </Button>
              </div>
            }
          />
        )}
      </div>
      <div className="inv-gap-xs">
        <DemoNote compact>{t("demo.kyc")}</DemoNote>
      </div>

      <div className="inv-gap-lg">
        <SectionHeading title={t("home.platformTitle")} subtitle={t("home.platformSubtitle")} />
        <div className="inv-links inv-gap-sm">
          <LinkCard icon={Languages} title={t("languageLink")} subtitle={t("languageLinkSubtitle")} to="/language" />
          <LinkCard icon={Palette} title={t("appearanceLink")} subtitle={t("appearanceLinkSubtitle")} to="/appearance" />
          <LinkCard icon={Gauge} title={t("rpTitle")} subtitle={t("rpSubtitle")} to="/investor/risk-profile" />
          <LinkCard icon={Bookmark} title={t("home.watchlistTitle")} subtitle={t("home.watchlistSubtitle")} to="/investor/watchlist" />
          <LinkCard icon={Calculator} title={t("home.planTitle")} subtitle={t("home.planSubtitle")} to="/calculators" />
          <LinkCard icon={BookOpen} title={t("home.learnTitle")} subtitle={t("home.learnSubtitle")} to="/education" />
        </div>
      </div>
      <p className="t-body-s t-muted inv-gap-lg">{t("home.footnote")}</p>
      <SakhiFab />
    </Page>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <InvestorHome />
    </RequireAuth>
  );
}
