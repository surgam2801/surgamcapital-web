import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, Card, Disclaimer, EmptyState, ErrorState, FactRow, RecordCard, RecordRow, SectionHeading, Skeleton, StatusBadge } from "@/components/ui";
import { RequireAuth } from "@/lib/auth";
import { friendlyError } from "@/lib/mf/errors";
import { Page, ScreenBar } from "@/features/investor/components/Sections";
import { useRiskProfile, useRiskQuestionnaire, useSaveRiskProfile, type RiskProfile, type RiskQuestionnaire } from "@/features/investor/repos/risk";

/** The risk questionnaire and its result. The API scores it; the page only sends answer numbers. */
function RiskProfileScreen() {
  const { t } = useTranslation();
  const profile = useRiskProfile();
  const [retaking, setRetaking] = useState(false);
  const asking = retaking || profile.data === null;

  return (
    <Page width={760}>
      <ScreenBar title={t("rpTitle")} subtitle={t("rpSubtitle")} fallback="/investor" />
      {profile.isPending ? (
        <div className="inv-stack inv-gap-md" aria-busy="true"><Skeleton height={120} radius={16} /><Skeleton height={320} radius={16} /></div>
      ) : profile.error ? (
        <ErrorState title={t("rpError")} description={friendlyError(profile.error)} onRetry={() => void profile.refetch()} />
      ) : asking ? (
        <Questions onDone={() => setRetaking(false)} onCancel={profile.data ? () => setRetaking(false) : undefined} />
      ) : (
        <Result profile={profile.data!} onRetake={() => setRetaking(true)} />
      )}
    </Page>
  );
}

function Questions({ onDone, onCancel }: { onDone: () => void; onCancel?: () => void }) {
  const { t } = useTranslation();
  const q = useRiskQuestionnaire();
  const save = useSaveRiskProfile();
  const [answers, setAnswers] = useState<Record<string, number>>({});

  if (q.isPending) return <Skeleton height={320} radius={16} />;
  if (q.error) return <ErrorState title={t("rpError")} description={friendlyError(q.error)} onRetry={() => void q.refetch()} />;
  const form: RiskQuestionnaire = q.data;
  const all = form.sections.flatMap((s) => s.questions);
  const missing = all.filter((x) => answers[x.code] === undefined).length;

  return (
    <form
      className="inv-stack inv-gap-md"
      onSubmit={(e) => {
        e.preventDefault();
        if (missing) return;
        save.mutate({ version: form.version, answers }, { onSuccess: onDone, onError: () => void q.refetch() });
      }}
    >
      <p className="t-body-m t-muted">{t("rpIntro")}</p>
      {form.sections.map((section) => (
        <section key={section.code} className="inv-gap-md" aria-labelledby={`rp-${section.code}`}>
          <SectionHeading id={`rp-${section.code}`} title={t(`rpSection${section.code}`)} />
          <p className="t-body-s t-muted">{t(`rpSection${section.code}Help`)}</p>
          {section.questions.map((question, i) => (
            <Card key={question.code} className="inv-gap-sm inv-padcard">
              <fieldset className="rp-question">
                <legend className="t-title-s">{`${i + 1}. ${question.text}`}</legend>
                <div className="rp-answers">
                  {question.answers.map((a) => (
                    <label key={a.number} className={`rp-answer${answers[question.code] === a.number ? " is-selected" : ""}`}>
                      <input type="radio" name={question.code} value={a.number} checked={answers[question.code] === a.number} onChange={() => setAnswers((x) => ({ ...x, [question.code]: a.number }))} />
                      <span className="t-body-m">{a.text}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </Card>
          ))}
        </section>
      ))}
      {save.error ? <ErrorState title={t("rpSaveError")} description={friendlyError(save.error)} /> : null}
      <div className="inv-between">
        {onCancel ? <Button variant="text" onClick={onCancel}>{t("rpCancel")}</Button> : <span />}
        <Button type="submit" loading={save.isPending} disabled={missing > 0}>
          {missing ? t("rpLeft", { count: missing }) : t("rpSee")}
        </Button>
      </div>
    </form>
  );
}

const PORTFOLIO_KEY = { SHORT_TERM_GOAL: "rpPortfolioShortTerm", RETIREE: "rpPortfolioRetiree", GROWTH_LITE: "rpPortfolioGrowthLite", GROWTH: "rpPortfolioGrowth" } as const;
const TIER_KEY = { CONSERVATIVE: "rpTierConservative", MODERATE: "rpTierModerate", MODERATELY_AGGRESSIVE: "rpTierModeratelyAggressive", AGGRESSIVE: "rpTierAggressive" } as const;
const COMPOSURE_KEY = { PASSED: "rpComposurePassed", NOT_PASSED: "rpComposureNotPassed", UNTESTED: "rpComposureUntested" } as const;

export const tierLabel = (t: (k: string) => string, tier: keyof typeof TIER_KEY) => t(TIER_KEY[tier]);
export const portfolioLabel = (t: (k: string) => string, p: keyof typeof PORTFOLIO_KEY) => t(PORTFOLIO_KEY[p]);

function Result({ profile, onRetake }: { profile: RiskProfile; onRetake: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="inv-stack inv-gap-md">
      <Card className="inv-gap-sm inv-padcard">
        <div className="inv-between">
          <h2 className="t-title-m">{tierLabel(t, profile.tier)}</h2>
          <StatusBadge tone={profile.expired ? "warning" : "success"} label={profile.expired ? t("rpExpired") : t("rpValidUntil", { date: profile.validUntil })} />
        </div>
        <RecordCard as="dl">
          <FactRow label={t("rpCapacity")} value={tierLabel(t, profile.capacity.tier)} />
          <FactRow label={t("rpTolerance")} value={tierLabel(t, profile.tolerance.tier)} />
          {profile.composure ? <FactRow label={t("rpComposure")} value={t(COMPOSURE_KEY[profile.composure.status])} /> : null}
        </RecordCard>
        <p className="t-body-s t-muted">{t("rpLowerDecides")}</p>
        {profile.sayDoGap ? <Disclaimer title={t("rpSayDoTitle")}>{t("rpSayDoBody")}</Disclaimer> : null}
        {profile.composure?.status === "UNTESTED" ? <Disclaimer>{t("rpUntestedBody")}</Disclaimer> : null}
      </Card>
      <section className="inv-gap-md" aria-labelledby="rp-goals">
        <SectionHeading id="rp-goals" title={t("rpGoals")} />
        {profile.goals.length ? (
          <RecordCard>
            {profile.goals.map((g) => (
              <RecordRow key={g.goalId} title={g.name} subtitle={t("rpGoalYears", { count: g.years })} amount={portfolioLabel(t, g.modelPortfolio)} />
            ))}
          </RecordCard>
        ) : (
          <EmptyState title={t("rpNoGoals")} action={<Button to="/explore/goal-planning">{t("rpAddGoal")}</Button>} />
        )}
      </section>
      <div className="inv-between">
        <span />
        <Button variant="outlined" onClick={onRetake}>{t("rpRetake")}</Button>
      </div>
    </div>
  );
}

export default function RiskProfilePage() {
  return (
    <RequireAuth>
      <RiskProfileScreen />
    </RequireAuth>
  );
}
