import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Button, Card, ErrorState, Input, Modal, Sheet, Skeleton, useToast } from "@/components/ui";
import { RequireAuth } from "@/lib/auth";
import { formatDayMonth, formatInr, ordinal } from "@/lib/format";
import { friendlyError } from "@/lib/mf/errors";
import { DemoNote, Page, ScreenBar } from "@/features/investor/components/Sections";
import { OtpField } from "@/features/investor/components/Forms";
import { useGoals, useInvestSetup } from "@/features/investor/hooks";
import {
  placeOrder,
  sendOrderOtp,
  type Purchase,
  DEFAULT_SIP_DAY,
  investRequestStore,
  MIN_AMOUNT,
  nextMockReference,
  nextSipDate,
  
  SIP_DAYS,
  STEP_UP_PCT,
  type InvestRequest,
} from "@/features/investor/repos/invest";
import { digitsOnly, validateOtp } from "@/features/investor/validators";

type Picker = "goal" | "sipDate" | "pay" | null;

function Invest({ request }: { request: InvestRequest }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const qc = useQueryClient();
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [destination, setDestination] = useState("");
  const setup = useInvestSetup();
  const { goals } = useGoals();
  const isSip = request.mode === "SIP";
  const min = MIN_AMOUNT[request.mode];

  const [amount, setAmount] = useState(request.amount);
  const [goalId, setGoalId] = useState<string | null>(request.goalId ?? null);
  const [sipDay, setSipDay] = useState(DEFAULT_SIP_DAY);
  const [stepUp, setStepUp] = useState(true);
  const [payIdx, setPayIdx] = useState(0);
  const [picker, setPicker] = useState<Picker>(null);
  const [amountOpen, setAmountOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [draftError, setDraftError] = useState(false);
  const [otpOpen, setOtpOpen] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpTouched, setOtpTouched] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const attempt = useRef(crypto.randomUUID());

  const perMonth = isSip ? t("invest.perMonthSuffix") : "";
  const options = setup.data ? (isSip ? setup.data.sipMandates : setup.data.paymentMethods) : [];
  const payment = options[Math.min(payIdx, Math.max(0, options.length - 1))] ?? t("common.noValue");
  const goalName = goals?.find((g) => g.id === goalId)?.name ?? t("invest.noGoal");
  const firstDebit = nextSipDate(sipDay);
  const otpErr = validateOtp(otp);

  // Goal plan lines are demo schemes without an AMFI code: simulated, not sent to the API.
  const order: Purchase = {
    mode: request.mode,
    goalId: goalId && /^\d+$/.test(goalId) ? goalId : null,
    lines: request.lines.flatMap((l) => (l.code ? [{ schemeId: l.code, amount: Math.round(amount * l.share) }] : [])),
    sipDay: isSip ? sipDay : undefined,
    annualStepUpPercent: isSip && stepUp ? STEP_UP_PCT : 0,
    payment,
  };
  const sendCode = useMutation({
    mutationFn: sendOrderOtp,
    onSuccess: (c) => {
      setChallengeId(c.challengeId);
      setDestination(c.maskedDestination);
      setOtpOpen(true);
    },
    onError: (err) => toast.show(friendlyError(err, t("invest.placeError")), { tone: "error" }),
  });

  function openCode() {
    setOtp("");
    setOtpTouched(false);
    setOtpError(null);
    if (order.lines.length) return sendCode.mutate(order);
    setChallengeId(null);
    setDestination("");
    setOtpOpen(true);
  }

  async function confirm() {
    setOtpTouched(true);
    setOtpError(null);
    if (otpErr) return;
    setPlacing(true);
    try {
      const reference = challengeId ? (await placeOrder(order, { otp, challengeId }, attempt.current)).reference : nextMockReference();
      investRequestStore.clear();
      await qc.invalidateQueries();
      toast.show(t(isSip ? "invest.sipConfirmed" : "invest.orderConfirmed", { reference }), { tone: "success" });
      navigate("/investor/portfolio", { replace: true });
    } catch (err) {
      setOtpError(friendlyError(err, t("invest.placeError")));
      attempt.current = crypto.randomUUID();
    } finally {
      setPlacing(false);
    }
  }

  function saveAmount() {
    const n = Number(draft);
    if (!Number.isFinite(n) || n < min) return setDraftError(true);
    setAmount(n);
    setAmountOpen(false);
  }

  const confirmLabel = t("invest.confirm", { amount: formatInr(amount), perMonth });

  return (
    <Page width={640} className="inv-pad-bottom">
      <ScreenBar title={t(isSip ? "invest.titleSip" : "invest.titleLumpsum")} fallback="/investor/funds" />

      {setup.isPending ? (
        <div className="inv-stack inv-gap-md" aria-busy="true">
          <Skeleton height={150} radius={16} />
          <Skeleton height={160} radius={16} />
        </div>
      ) : setup.isError ? (
        <div className="inv-gap-md"><ErrorState description={friendlyError(setup.error)} onRetry={() => void setup.refetch()} /></div>
      ) : (
        <>
          {goals && goals.length ? (
            <div className="inv-between inv-gap-sm">
              <span className="t-body-m">{t("invest.forGoal")}<strong>{goalName}</strong></span>
              <Button variant="text" onClick={() => setPicker("goal")}>{t("invest.change")}</Button>
            </div>
          ) : null}

          <Card className="inv-gap-sm">
            <ul className="inv-lines">
              {request.lines.map((l) => (
                <li key={`${l.code ?? l.schemeName}`}>
                  <span className="inv-lines__main">
                    <span className="t-title-s">{l.schemeName}</span>
                    <span className="t-body-s t-muted">{t("invest.lineSubtitle", { assetClass: l.assetClass, percent: Math.round(l.share * 100) })}</span>
                  </span>
                  <span className="t-title-m t-num">{formatInr(amount * l.share)}</span>
                </li>
              ))}
              <li className="inv-lines__total">
                <span className="t-title-s">{t(isSip ? "invest.monthlyTotal" : "invest.total")}</span>
                <Button variant="text" onClick={() => { setDraft(String(amount)); setDraftError(false); setAmountOpen(true); }}>
                  {t("invest.editAmount", { amount: formatInr(amount), perMonth })}
                </Button>
              </li>
            </ul>
          </Card>

          <Card className="inv-gap-sm">
            <ul className="inv-lines">
              {isSip ? (
                <>
                  <li>
                    <span className="inv-lines__main">
                      <span className="t-title-s">{t("invest.sipDate")}</span>
                      <span className="t-body-s t-muted">{t("invest.sipDateSubtitle")}</span>
                    </span>
                    <Button variant="outlined" onClick={() => setPicker("sipDate")}>{t("invest.dayOfMonth", { ordinal: ordinal(sipDay) })}</Button>
                  </li>
                  <li>
                    <label className="inv-lines__main" htmlFor="stepup">
                      <span className="t-title-s">{t("invest.stepUp")}</span>
                      <span className="t-body-s t-muted">{t("invest.stepUpSubtitle")}</span>
                    </label>
                    <input id="stepup" type="checkbox" role="switch" className="inv-switch" checked={stepUp} onChange={(e) => setStepUp(e.target.checked)} />
                  </li>
                </>
              ) : null}
              <li>
                <span className="inv-lines__main">
                  <span className="t-title-s">{t("invest.payWith")}</span>
                  <span className="t-body-s t-muted">{payment}</span>
                </span>
                <Button variant="text" onClick={() => setPicker("pay")}>{t("invest.change")}</Button>
              </li>
              <li>
                <span className="inv-lines__main">
                  <span className="t-title-s">{t("invest.nominee")}</span>
                  <span className="t-body-s t-muted">{setup.data.nominee}</span>
                </span>
                <Button variant="text" onClick={() => toast.show(t("invest.nomineeUnavailable"))}>{t("invest.edit")}</Button>
              </li>
            </ul>
          </Card>

          <div className="inv-summary inv-gap-sm">
            <p className="t-body-m">
              {isSip ? t("invest.summarySip", { amount: formatInr(amount), date: formatDayMonth(firstDebit) }) : t("invest.summaryLumpsum", { amount: formatInr(amount) })}
              {!isSip ? ` ${t("invest.summaryAdvisor", { name: setup.data.advisorName, arn: setup.data.advisorArn })}` : null}
            </p>
          </div>
          <div className="inv-gap-xs"><DemoNote compact>{t("demo.invest")}</DemoNote></div>
        </>
      )}

      <div className="inv-actionbar">
        <div className="inv-actionbar__inner inv-actionbar__inner--col">
          <Button block disabled={!setup.data || amount < min} loading={sendCode.isPending} onClick={openCode}>
            {confirmLabel}
          </Button>
          <p className="t-body-s t-muted inv-center">{t("invest.risk")}</p>
        </div>
      </div>

      <Modal
        open={amountOpen}
        onClose={() => setAmountOpen(false)}
        title={t(isSip ? "invest.amountTitleSip" : "invest.amountTitle")}
        footer={
          <div className="inv-row">
            <Button variant="outlined" block onClick={() => setAmountOpen(false)}>{t("invest.cancel")}</Button>
            <Button variant="filled" block onClick={saveAmount}>{t("invest.save")}</Button>
          </div>
        }
      >
        <Input label={t("invest.amountTitle")} inputMode="numeric" value={draft} onChange={(e) => { setDraft(digitsOnly(e.target.value, 9)); setDraftError(false); }} hint={t("invest.minimum", { amount: formatInr(min) })} error={draftError ? t("invest.minimum", { amount: formatInr(min) }) : undefined} autoFocus />
      </Modal>

      <Sheet open={picker === "goal"} onClose={() => setPicker(null)} title={t("invest.investFor")}>
        <ul className="inv-picker">
          {[{ id: null as string | null, name: t("invest.noGoal") }, ...(goals ?? [])].map((g) => (
            <li key={g.id ?? "none"}>
              <button type="button" aria-pressed={goalId === g.id} onClick={() => { setGoalId(g.id); setPicker(null); }}>{g.name}</button>
            </li>
          ))}
        </ul>
      </Sheet>
      <Sheet open={picker === "sipDate"} onClose={() => setPicker(null)} title={t("invest.sipDate")}>
        <ul className="inv-picker inv-picker--grid">
          {SIP_DAYS.map((d) => (
            <li key={d}>
              <button type="button" aria-pressed={sipDay === d} onClick={() => { setSipDay(d); setPicker(null); }}>{ordinal(d)}</button>
            </li>
          ))}
        </ul>
      </Sheet>
      <Sheet open={picker === "pay"} onClose={() => setPicker(null)} title={t("invest.payWith")}>
        <ul className="inv-picker">
          {options.map((o, i) => (
            <li key={o}>
              <button type="button" aria-pressed={payIdx === i} onClick={() => { setPayIdx(i); setPicker(null); }}>{o}</button>
            </li>
          ))}
        </ul>
      </Sheet>

      <Sheet open={otpOpen} onClose={() => !placing && setOtpOpen(false)} title={t("invest.otpTitle")}>
        <p className="t-body-m t-muted">{t("invest.otpSentTo", { masked: destination })}</p>
        <form
          className="inv-form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void confirm();
          }}
        >
          <OtpField label={t("invest.otpLabel")} value={otp} onValueChange={setOtp} error={otpError ?? (otpTouched && otpErr ? t(otpErr) : undefined)} autoFocus />
          <Button type="submit" block loading={placing}>{t("invest.otpConfirm")}</Button>
        </form>
        {challengeId ? null : <div className="inv-gap-xs"><DemoNote compact>{t("demo.orderOtp")}</DemoNote></div>}
      </Sheet>
    </Page>
  );
}

function InvestGuard() {
  const location = useLocation();
  const request = (location.state as InvestRequest | null) ?? investRequestStore.get();
  if (!request || !request.lines?.length) return <Navigate to="/investor" replace />;
  return <Invest request={request} />;
}

export default function InvestPage() {
  return (
    <RequireAuth>
      <InvestGuard />
    </RequireAuth>
  );
}
