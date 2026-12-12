import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, Card, EmptyState, ErrorState, IconButton, Input, PillTab, Skeleton, useToast } from "@/components/ui";
import { NumberSlider } from "@/features/public/NumberSlider";
import { goalProjection } from "@/features/public/projection";
import { Stat, ToolPage } from "@/features/public/ToolPage";
import { useAuth, loginPath } from "@/lib/auth";
import { formatInr, formatInrShort } from "@/lib/format";
import { trpc } from "@/lib/trpc";

const KINDS = ["Education", "Wedding", "Home", "Vacation", "Car", "Emergency fund", "Other"] as const;

function plan(g: { targetToday: number; years: number; inflationPct: number; returnPct: number }) {
  try {
    return goalProjection(g.targetToday, g.years, Math.min(g.returnPct, 100), g.inflationPct);
  } catch {
    return null;
  }
}

export default function GoalPlanningPage() {
  const { t } = useTranslation();
  const toast = useToast();
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const goals = trpc.goals.list.useQuery(undefined, { enabled: isAuthenticated, retry: false });
  const add = trpc.goals.add.useMutation({ onSuccess: () => utils.goals.list.invalidate() });
  const remove = trpc.goals.remove.useMutation({ onSuccess: () => utils.goals.list.invalidate(), onError: () => toast.show(t("explore.goals.deleteFailed"), { tone: "error" }) });

  const [name, setName] = useState("");
  const [kind, setKind] = useState<string>(KINDS[0]);
  const [target, setTarget] = useState(1000000);
  const [years, setYears] = useState(10);
  const [inflation, setInflation] = useState(6);
  const [ret, setRet] = useState(12);
  const preview = plan({ targetToday: target, years, inflationPct: inflation, returnPct: ret });
  const list = goals.data ?? [];
  const totalSip = list.reduce((a, g) => a + (plan(g)?.monthlySip ?? 0), 0);

  return (
    <ToolPage title={t("explore.tool.goal-planning.title")} subtitle={t("explore.goals.subtitle")}>
      <div className="pub-split">
        <Card className="pub-pad pub-stack">
          <h2 className="t-title-l">{t("explore.goals.addTitle")}</h2>
          <Input label={t("explore.goals.name")} value={name} maxLength={60} placeholder={t("explore.goals.namePlaceholder")} onChange={(e) => setName(e.target.value)} />
          <div className="pub-chips-row" role="group" aria-label={t("explore.goals.kind")}>
            {KINDS.map((k) => (
              <PillTab key={k} label={t(`explore.goals.kinds.${k}`)} selected={k === kind} onClick={() => setKind(k)} />
            ))}
          </div>
          <NumberSlider label={t("explore.goals.cost")} prefix="₹" value={target} min={1000} max={100000000} step={10000} onChange={setTarget} />
          <NumberSlider label={t("explore.goals.years")} suffix={t("calc.yearsSuffix")} value={years} min={1} max={50} onChange={(v) => setYears(Math.round(v))} />
          <NumberSlider label={t("calc.expectedInflation")} suffix="%" decimals={1} value={inflation} min={0} max={20} step={0.5} onChange={setInflation} />
          <NumberSlider label={t("calc.expectedReturn")} suffix="%" decimals={1} value={ret} min={0} max={25} step={0.5} onChange={setRet} />
          {preview ? (
            <p className="t-body-l" aria-live="polite">
              {t("explore.goals.needs", { sip: formatInr(preview.monthlySip), future: formatInrShort(preview.futureCost) })}
            </p>
          ) : null}
          {isAuthenticated ? (
            <Button
              icon={Plus}
              loading={add.isPending}
              disabled={!name.trim()}
              onClick={() => add.mutate({ name: name.trim(), kind, targetToday: target, years, inflationPct: inflation, returnPct: ret }, { onSuccess: () => { setName(""); toast.show(t("calc.goalAdded", { title: name.trim() })); } })}
            >
              {t("explore.goals.save")}
            </Button>
          ) : (
            <Button variant="outlined" to={loginPath("/explore/goal-planning")}>
              {t("explore.goals.signInToSave")}
            </Button>
          )}
          {add.error ? (
            <p className="t-body-s pub-error" role="alert">
              {t("calc.saveFailed")}
            </p>
          ) : null}
        </Card>

        <Card className="pub-pad pub-stack">
          <h2 className="t-title-l">{t("yourGoals")}</h2>
          {!isAuthenticated ? (
            <EmptyState title={t("explore.goals.signInTitle")} description={t("explore.goals.signInBody")} />
          ) : goals.isLoading ? (
            <Skeleton height={160} radius="var(--radius-md)" />
          ) : goals.error ? (
            <ErrorState onRetry={() => void goals.refetch()} />
          ) : list.length === 0 ? (
            <EmptyState title={t("explore.goals.emptyTitle")} description={t("explore.goals.emptyBody")} />
          ) : (
            <>
              <dl className="pub-callout">
                <Stat label={t("explore.goals.total")} value={formatInr(totalSip)} tone="pos" />
              </dl>
              <ul className="pub-grid pub-grid--2">
                {list.map((g) => {
                  const p = plan(g);
                  return (
                    <li key={g.id} className="pub-goal">
                      <div className="pub-goal__head">
                        <h3 className="t-title-s">{g.name}</h3>
                        <IconButton icon={Trash2} label={t("explore.goals.delete", { name: g.name })} onClick={() => remove.mutate({ id: g.id })} />
                      </div>
                      <p className="t-body-s t-muted">{t("explore.goals.meta", { kind: g.kind, years: g.years, future: formatInrShort(p?.futureCost) })}</p>
                      <p className="t-label-l pub-accent t-num">{t("explore.goals.perMonth", { amount: formatInr(p?.monthlySip) })}</p>
                    </li>
                  );
                })}
              </ul>
              <Button variant="outlined" to="/mutual-funds/sip">
                {t("explore.goals.startSip")}
              </Button>
            </>
          )}
        </Card>
      </div>
    </ToolPage>
  );
}
