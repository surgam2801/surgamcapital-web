import { BookmarkMinus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Button, Card, EmptyState, IconButton, useToast } from "@/components/ui";
import { RequireAuth } from "@/lib/auth";
import { formatNav } from "@/lib/format";
import { DemoNote, Page, ScreenBar } from "@/features/investor/components/Sections";
import { removeFromWatchlist, useWatchlist } from "@/features/investor/repos/watchlist";

function Watchlist() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const items = useWatchlist();
  return (
    <Page width={760}>
      <ScreenBar title={t("watchlist.title")} fallback="/investor" />
      <div className="inv-gap-sm">
        <DemoNote compact>{t("demo.watchlist")}</DemoNote>
      </div>
      <div className="inv-gap-md">
        {items.length === 0 ? (
          <EmptyState title={t("watchlist.empty")} action={<Button to="/investor/funds">{t("watchlist.explore")}</Button>} />
        ) : (
          <ul className="inv-list">
            {items.map((i) => (
              <li key={i.code}>
                <Card className="inv-watch">
                  <button type="button" className="inv-watch__main" onClick={() => navigate(`/investor/funds/${i.code}`)}>
                    <span className="t-title-s">{i.name}</span>
                    <span className="t-body-m t-muted">{t("watchlist.subtitle", { amc: i.amc, category: i.category, nav: i.nav != null ? formatNav(i.nav) : t("watchlist.na") })}</span>
                  </button>
                  <IconButton
                    icon={BookmarkMinus}
                    label={t("watchlist.remove")}
                    onClick={() => {
                      removeFromWatchlist(i.code);
                      toast.show(t("fund.removedToast"));
                    }}
                  />
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Page>
  );
}

export default function WatchlistPage() {
  return (
    <RequireAuth>
      <Watchlist />
    </RequireAuth>
  );
}
