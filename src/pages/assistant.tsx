import { MessageCircle, MessagesSquare, PhoneCall, Send } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Button, IconButton, PillTab, Sheet } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { friendlyError } from "@/lib/mf/errors";
import { DemoNote, Page, ScreenBar } from "@/features/investor/components/Sections";
import { PhoneField } from "@/features/investor/components/Forms";
import { CALLBACK_SLOTS, CALLBACK_TOPICS, QUICK_QUESTIONS, requestCallback, sakhiReply, startAdvisorChat, type SakhiAction } from "@/features/investor/repos/assistant";
import { validateMobile } from "@/features/investor/validators";

type Msg = { id: number; from: "user" | "sakhi"; text: string; actions?: SakhiAction[]; team?: boolean };

const TOPIC_KEYS = ["sakhi.topic.start", "sakhi.topic.portfolio", "sakhi.topic.kyc", "sakhi.topic.other"];
const SLOT_KEYS = ["sakhi.slot.today46", "sakhi.slot.tomorrow1012", "sakhi.slot.tomorrow46"];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Sakhi: rule-based FAQ assistant with a human hand-off (spec 5.12). Answers are mock rules, see repos/assistant.ts. */
export default function AssistantPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [messages, setMessages] = useState<Msg[]>(() => [{ id: 0, from: "sakhi", text: "", team: true }]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [topic, setTopic] = useState(0);
  const [slot, setSlot] = useState(0);
  const [phone, setPhone] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [booking, setBooking] = useState(false);
  const nextId = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    endRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "end" });
  }, [messages, typing]);

  const push = (m: Omit<Msg, "id">) => setMessages((all) => [...all, { ...m, id: nextId.current++ }]);

  async function ask(display: string, topicText: string) {
    if (!topicText.trim() || typing) return;
    push({ from: "user", text: display });
    setTyping(true);
    try {
      const r = await sakhiReply(topicText, i18n.language);
      push({ from: "sakhi", text: r.text, actions: r.actions, team: r.offerTeam });
    } catch {
      push({ from: "sakhi", text: t("sakhi.replyError"), team: true });
    } finally {
      setTyping(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const v = input.trim();
    if (!v) return;
    setInput("");
    void ask(v, v);
  }

  async function advisorChat() {
    push({ from: "user", text: t("sakhi.advisorEcho") });
    try {
      const advisor = await startAdvisorChat(t("sakhi.advisorEcho"));
      push({ from: "sakhi", text: t("sakhi.advisorDone", { advisor }) });
    } catch (err) {
      push({ from: "sakhi", text: friendlyError(err, t("sakhi.replyError")) });
    }
  }

  async function bookCallback() {
    setPhoneTouched(true);
    if (!isAuthenticated && validateMobile(phone)) return;
    setBooking(true);
    try {
      const topicLabel = t(TOPIC_KEYS[topic]);
      const slotLabel = t(SLOT_KEYS[slot]);
      const reference = await requestCallback({ topic: topicLabel, slot: slotLabel, mobile: isAuthenticated ? null : phone });
      setSheet(false);
      push({ from: "user", text: t("sakhi.callbackEcho", { topic: topicLabel }) });
      push({ from: "sakhi", text: t("sakhi.callbackDone", { slot: slotLabel, topic: topicLabel, reference }) });
    } catch {
      push({ from: "sakhi", text: t("sakhi.replyError"), team: true });
      setSheet(false);
    } finally {
      setBooking(false);
    }
  }

  const team = (
    <div className="inv-wrap">
      <Button variant="text" icon={PhoneCall} onClick={() => setSheet(true)}>{t("sakhiCallback")}</Button>
      <Button variant="text" icon={MessagesSquare} onClick={() => void advisorChat()}>{t("sakhiAdvisor")}</Button>
    </div>
  );

  return (
    <Page width={760} className="inv-chat">
      <ScreenBar
        title={t("sakhiName")}
        subtitle={t("sakhiSubtitle")}
        fallback="/investor"
        actions={<span className="inv-sakhi-avatar" aria-hidden="true"><MessageCircle size={17} /></span>}
      />
      <div className="inv-gap-xs"><DemoNote compact>{t("demo.assistant")}</DemoNote></div>

      <div className="inv-messages" role="log" aria-live="polite" aria-label={t("sakhiName")}>
        {messages.map((m) => (
          <div key={m.id} className={cn("inv-msg", m.from === "user" ? "inv-msg--user" : "inv-msg--sakhi")}>
            <p className="inv-bubble t-body-m">{m.id === 0 ? t("sakhiIntro") : m.text}</p>
            {m.from === "sakhi" ? (
              <>
                {m.actions?.length ? (
                  <div className="inv-wrap">
                    {m.actions.map((a) => <Button key={a.route} variant="text" onClick={() => navigate(a.route)}>{a.label}</Button>)}
                  </div>
                ) : null}
                {m.team ? team : null}
              </>
            ) : null}
          </div>
        ))}
        {typing ? <p className="t-body-s t-muted" role="status">{t("sakhiTyping")}</p> : null}
        <div ref={endRef} />
      </div>

      <div className="inv-quick" role="group" aria-label={t("sakhi.quick")}>
        {QUICK_QUESTIONS.map((q) => <PillTab key={q.labelKey} label={t(q.labelKey)} onClick={() => void ask(t(q.labelKey), q.topic)} />)}
      </div>

      <form className="inv-chatform" onSubmit={onSubmit}>
        <input className="ui-input" aria-label={t("sakhiHint")} placeholder={t("sakhiHint")} value={input} onChange={(e) => setInput(e.target.value)} maxLength={300} enterKeyHint="send" autoComplete="off" />
        <IconButton icon={Send} label={t("sakhi.send")} type="submit" disabled={typing || !input.trim()} />
      </form>
      <p className="t-body-s t-muted inv-center">{t("sakhiDisclaimer")}</p>

      <Sheet open={sheet} onClose={() => setSheet(false)} title={t("callbackTitle")} footer={<Button block loading={booking} onClick={() => void bookCallback()}>{t("callbackBook")}</Button>}>
        <p className="t-body-s t-muted">{t("callbackAbout")}</p>
        <div className="inv-wrap" role="group" aria-label={t("callbackAbout")}>
          {CALLBACK_TOPICS.map((tp, i) => <PillTab key={tp} label={t(TOPIC_KEYS[i])} selected={i === topic} onClick={() => setTopic(i)} />)}
        </div>
        <p className="t-body-s t-muted inv-gap-sm">{t("callbackWhen")}</p>
        <div className="inv-wrap" role="group" aria-label={t("callbackWhen")}>
          {CALLBACK_SLOTS.map((s, i) => <PillTab key={s} label={cap(t(SLOT_KEYS[i]))} selected={i === slot} onClick={() => setSlot(i)} />)}
        </div>
        {!isAuthenticated ? (
          <div className="inv-gap-sm">
            <PhoneField label={t("mobileNumber")} value={phone} onValueChange={setPhone} error={phoneTouched && validateMobile(phone) ? t(validateMobile(phone) as string) : undefined} />
          </div>
        ) : null}
      </Sheet>
    </Page>
  );
}

