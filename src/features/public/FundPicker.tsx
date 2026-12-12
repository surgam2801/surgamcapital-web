import { CircleCheck, Search } from "lucide-react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { Skeleton } from "@/components/ui";
import { trpc } from "@/lib/trpc";
import type { Scheme } from "@/shared/mf/types";

/** Search-as-you-type fund chooser backed by `mf.search`. */
export function FundPicker({ value, onChange }: { value: Scheme | null; onChange: (s: Scheme) => void }) {
  const { t } = useTranslation();
  const id = useId();
  const [q, setQ] = useState("");
  const active = q.trim().length >= 2;
  const res = trpc.mf.search.useQuery({ q, limit: 8 }, { enabled: active, retry: false });
  return (
    <div className="pub-picker">
      <label htmlFor={id} className="t-label-l">
        {t("mf.picker.label")}
      </label>
      {value ? (
        <p className="pub-picker__selected t-title-s">
          <CircleCheck size={20} aria-hidden="true" />
          <span>{value.name}</span>
        </p>
      ) : null}
      <div className="pub-picker__box">
        <Search size={18} aria-hidden="true" />
        <input id={id} className="pub-picker__input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={value ? t("mf.picker.another") : t("mf.picker.placeholder")} autoComplete="off" />
      </div>
      {active ? (
        <div className="pub-picker__results" aria-live="polite">
          {res.isLoading ? <Skeleton height={44} /> : null}
          {res.error ? <p className="t-body-s pub-picker__msg">{t("mf.picker.error")}</p> : null}
          {res.data && res.data.items.length === 0 ? <p className="t-body-s pub-picker__msg">{t("mf.picker.none")}</p> : null}
          {res.data?.items.map((s) => (
            <button
              key={s.code}
              type="button"
              className="pub-picker__option"
              onClick={() => {
                onChange(s);
                setQ("");
              }}
            >
              <span className="t-label-l pub-picker__name">{s.name}</span>
              <span className="t-label-s t-muted">{s.subCategory}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
