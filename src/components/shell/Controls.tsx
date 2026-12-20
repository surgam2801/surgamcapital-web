import { LogOut, Palette, User, BriefcaseBusiness, Bookmark } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LANGUAGES, readPreferredLanguage, type LanguageCode } from "@/i18n/languages";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { useTheme } from "@/theme/context";
import { THEMES } from "@/theme/theme";
import { Menu, type MenuItem } from "./Menu";

const SHORT: Record<LanguageCode, string> = { en: "EN", hi: "हि", mr: "म" };

/** EN | हि (or म) pill. Selecting applies immediately and remembers the non-English choice. */
export function LanguageToggle() {
  const { t, i18n } = useTranslation();
  const current = (i18n.resolvedLanguage ?? "en") as LanguageCode;
  const other = current !== "en" ? current : readPreferredLanguage();
  const options: LanguageCode[] = ["en", other];
  return (
    <div className="shell-langtoggle" role="group" aria-label={t("shell.language")}>
      {options.map((code) => {
        const meta = LANGUAGES.find((l) => l.code === code);
        return (
          <button key={code} type="button" lang={code} className={cn("shell-langtoggle__seg", current === code && "is-current")} aria-pressed={current === code} aria-label={meta?.native} title={meta?.native} onClick={() => void i18n.changeLanguage(code)}>
            {SHORT[code]}
          </button>
        );
      })}
    </div>
  );
}

const SWATCH: Record<(typeof THEMES)[number], string> = {
  light: "linear-gradient(135deg, #0E7C72, #0A6A62)",
  dark: "linear-gradient(135deg, #3FBFB0, #0B3B37)",
  rose: "linear-gradient(135deg, #A3164F, #8E3BB5)",
};

/** Palette icon button opening a Light / Dark / Rose menu. */
export function ThemeMenu() {
  const { t } = useTranslation();
  const { theme, setPreference } = useTheme();
  const names = { light: t("themeLight"), dark: t("themeDark"), rose: t("themeRose") };
  const items: MenuItem[] = THEMES.map((id) => ({
    id,
    label: names[id],
    checked: theme === id,
    onSelect: () => setPreference(id),
    leading: <span className="shell-swatch" style={{ background: SWATCH[id] }} aria-hidden="true" />,
  }));
  return <Menu label={`${t("shell.theme")}: ${names[theme]}`} trigger={<Palette size={22} aria-hidden="true" />} items={items} triggerClassName="ui-iconbtn" />;
}

/** Signed in: investor menu. Signed out: nothing; sign-in and sign-up live on the pages themselves. */
export function AccountControls() {
  const { t } = useTranslation();
  const { isAuthenticated, logout } = useAuth();
  if (!isAuthenticated) return null;
  const items: MenuItem[] = [
    { id: "profile", label: t("navProfile"), icon: User, to: "/investor" },
    { id: "portfolio", label: t("navPortfolio"), icon: BriefcaseBusiness, to: "/investor/portfolio" },
    { id: "watchlist", label: "Watchlist", icon: Bookmark, to: "/investor/watchlist" },
    { id: "out", label: t("shell.signOut"), icon: LogOut, onSelect: () => void logout() },
  ];
  return <Menu label={t("shell.investorMenu")} trigger={<User size={22} aria-hidden="true" />} items={items} triggerClassName="ui-iconbtn" />;
}
