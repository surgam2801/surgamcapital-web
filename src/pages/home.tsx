import { ArrowRight, ChevronDown, Layers, PieChart, Receipt, Repeat, Sparkles, Zap, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, Navigate } from "react-router-dom";
import { Button, Card, LinkCard, SectionHeading, StatusBadge } from "@/components/ui";
import { AboutSurgam } from "@/features/public/AboutSurgam";
import { AppPhone } from "@/features/public/AppPreview";
import { ARTICLES, GOAL_TOOLS } from "@/features/public/catalog";
import { FundRow } from "@/features/public/FundList";
import { Glyph } from "@/features/public/icons";
import { SAMPLE_TOP_FUNDS } from "@/features/public/sample-funds";
import { TRUST_FACTS } from "@/features/public/trust";
import { FundDataIllustration, GoalNumberIllustration, PlainWordsIllustration } from "@/features/public/WhyIllustrations";
import { useAuth } from "@/lib/auth";
import "@/features/public/public.css";
import "@/features/public/landing.css";

/** Slugs of /mutual-funds/:way; copy is under landing.ways.<slug>. */
const WAYS: { slug: string; icon: LucideIcon }[] = [
  { slug: "sip", icon: Repeat },
  { slug: "elss", icon: Receipt },
  { slug: "smart-combos", icon: Layers },
  { slug: "asset-allocation", icon: PieChart },
  { slug: "instant", icon: Zap },
  { slug: "gold", icon: Sparkles },
];

const STEPS = [1, 2, 3] as const;

/** Copy is under landing.why.<id>. The first reason is the large one. */
const WHY = [
  { id: "data", Art: FundDataIllustration },
  { id: "plain", Art: PlainWordsIllustration },
  { id: "numbers", Art: GoalNumberIllustration },
] as const;

const GOALS = GOAL_TOOLS.filter((g) => ["retirement", "education", "home", "wedding", "travel", "emergency"].includes(g.id));
const FEATURED_ARTICLES = ARTICLES.slice(0, 3);

type Faq = { q: string; a: string };

function MoreLink({ to, children }: { to: string; children: string }) {
  return (
    <Link to={to} className="pub-textlink t-label-l">
      {children}
      <ArrowRight size={16} aria-hidden="true" />
    </Link>
  );
}

/** Picks out the rupee amount in the headline, wherever it falls in each language. */
function GoldAmount({ text }: { text: string }) {
  return text.split(/(₹[\d,]+)/).map((part, i) =>
    part.startsWith("₹") ? (
      <span key={i} className="land-gold">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

function Hero() {
  const { t } = useTranslation();
  return (
    <div className="land-top">
      <section className="pub-hero" aria-labelledby="landing-title">
        <div className="pub-hero__copy">
          <h1 id="landing-title" className="pub-hero__title">
            <GoldAmount text={t("landing.heroTitle")} />
          </h1>
          <p className="pub-hero__sub">{t("landing.heroSubtitle")}</p>
          <div className="pub-hero__actions">
            <Button variant="hero" to="/register">
              {t("landing.cta")}
            </Button>
            <Button variant="heroOutline" to="/explore">
              {t("landing.exploreFunds")}
            </Button>
          </div>
          <p className="land-hero__signin">
            {t("landing.haveAccount")} <Link to="/login">{t("landing.signIn")}</Link>
          </p>
        </div>
        <AppPhone />
      </section>
      <dl className="land-trust">
        {TRUST_FACTS.map((f) => (
          <div key={f.id}>
            <dt className="t-body-s t-muted">{t(`landing.trust.${f.id}`)}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/**
 * Shows made-up funds for now. To connect the API, replace SAMPLE_TOP_FUNDS with
 * trpc.mf.topList.useQuery({ slug: "top-equity", limit: 3 }) and <FundList ranked>, as in
 * src/pages/mutual-funds/top-list.tsx, then swap the sample badge and note for landing.funds.note.
 */
function TopFunds() {
  const { t } = useTranslation();
  return (
    <section aria-labelledby="landing-funds" className="pub-section">
      <SectionHeading id="landing-funds" title={t("landing.funds.title")} subtitle={t("landing.funds.subtitle")} trailing={<MoreLink to="/mutual-funds/top/top-equity">{t("landing.funds.all")}</MoreLink>} />
      <ul className="pub-stack pub-list">
        {SAMPLE_TOP_FUNDS.map((f, i) => (
          <FundRow key={f.code} fund={f} rank={i + 1} linked={false} />
        ))}
      </ul>
      <p className="t-body-s t-muted land-note">
        <StatusBadge tone="warning" label={t("landing.funds.sample")} /> {t("landing.funds.sampleNote")}
      </p>
    </section>
  );
}

/** Public landing page, built around sign-up. Signed-in investors go straight to their home. */
export default function HomePage() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/investor" replace />;
  const faqs = t("landing.faq.items", { returnObjects: true }) as Faq[];
  return (
    <div className="land">
      <Hero />

      <section aria-labelledby="landing-why" className="pub-section land-feature">
        <SectionHeading id="landing-why" title={t("landing.whyTitle")} subtitle={t("landing.why.subtitle")} />
        <ul className="land-why">
          {WHY.map(({ id, Art }) => (
            <li key={id} className="ui-card land-why__card">
              <div className="land-why__art">
                <Art />
              </div>
              <div className="land-why__text">
                <h3>{t(`landing.why.${id}.title`)}</h3>
                <p className="t-body-m t-muted">{t(`landing.why.${id}.body`)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <AboutSurgam />

      <section aria-labelledby="landing-ways" className="pub-section">
        <SectionHeading id="landing-ways" title={t("landing.ways.title")} subtitle={t("landing.ways.subtitle")} />
        <ul className="pub-grid pub-grid--3 land-ways">
          {WAYS.map(({ slug, icon }) => (
            <li key={slug}>
              <LinkCard icon={icon} title={t(`landing.ways.${slug}.title`)} subtitle={t(`landing.ways.${slug}.body`)} to={`/mutual-funds/${slug}`} />
            </li>
          ))}
        </ul>
      </section>

      <TopFunds />

      <section aria-labelledby="landing-how" className="pub-section land-band land-band--warm">
        <SectionHeading id="landing-how" title={t("landing.how.title")} />
        <ol className="land-steps">
          {STEPS.map((n) => (
            <li key={n} className="land-step">
              <span className="land-step__num" aria-hidden="true">
                {n}
              </span>
              <h3 className="t-title-m">{t(`landing.how.step${n}Title`)}</h3>
              <p className="t-body-m t-muted">{t(`landing.how.step${n}Body`)}</p>
            </li>
          ))}
        </ol>
        <div className="land-steps__cta">
          <Button variant="filled" to="/register">
            {t("landing.cta")}
          </Button>
        </div>
      </section>

      <section aria-labelledby="landing-goals" className="land-split">
        <SectionHeading id="landing-goals" title={t("landing.goalsSection.title")} subtitle={t("landing.goalsSection.subtitle")} trailing={<MoreLink to="/calculators">{t("landing.goalsSection.all")}</MoreLink>} />
        <ul className="pub-grid land-goals">
          {GOALS.map((g) => (
            <li key={g.id}>
              <Link to={`/calculators/${g.id}`} className="ui-card pub-calctile">
                <span className="pub-calctile__icon" aria-hidden="true">
                  <Glyph name={g.lucide} />
                </span>
                <span className="t-label-l">{t(`landing.goalsSection.${g.id}`)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="landing-learn" className="pub-section">
        <SectionHeading id="landing-learn" title={t("landing.learnTitle")} trailing={<MoreLink to="/education">{t("landing.allArticles")}</MoreLink>} />
        <ul className="pub-grid land-learn">
          {FEATURED_ARTICLES.map((a) => (
            <li key={a.slug}>
              <Card className="pub-learncard pub-learncard--lg">
                <Glyph name={a.lucide} className="pub-accent" />
                <h3 className="t-title-m">{a.title}</h3>
                <p className="t-body-m t-muted">{a.summary}</p>
                <Link to={`/education/${a.slug}`} className="pub-textlink t-label-l" aria-label={`${t("landing.readMore")}: ${a.title}`}>
                  {t("landing.readMore")}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="landing-faq" className="land-split">
        <SectionHeading id="landing-faq" title={t("landing.faq.title")} trailing={<MoreLink to="/faqs">{t("landing.faq.all")}</MoreLink>} />
        <div className="land-faq">
          {faqs.map((f) => (
            <details key={f.q} className="faq">
              <summary>
                {f.q}
                <ChevronDown size={20} aria-hidden="true" />
              </summary>
              <p className="t-body-l">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="landing-close" className="land-close">
        <div>
          <h2 id="landing-close">{t("landing.close.title")}</h2>
          <p className="t-body-l">{t("landing.close.body")}</p>
        </div>
        <Button variant="hero" to="/register">
          {t("landing.cta")}
        </Button>
      </section>
    </div>
  );
}
