import { LogOut, Palette, User, UserPlus, LogIn, BriefcaseBusiness, Bookmark } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui";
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
  light: "linear-gradient(135deg, #168568, #066B63)",
  dark: "linear-gradient(135deg, #3CC29A, #0B3B37)",
  rose: "linear-gradient(135deg, #C2185B, #8E3BB5)",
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

/** Signed out: Sign in / Sign up buttons (>= 600px) or one icon menu (small). Signed in: investor menu. */
export function AccountControls() {
  const { t } = useTranslation();
  const { isAuthenticated, logout } = useAuth();
  if (isAuthenticated) {
    const items: MenuItem[] = [
      { id: "profile", label: t("navProfile"), icon: User, to: "/investor" },
      { id: "portfolio", label: t("navPortfolio"), icon: BriefcaseBusiness, to: "/investor/portfolio" },
      { id: "watchlist", label: "Watchlist", icon: Bookmark, to: "/investor/watchlist" },
      { id: "out", label: t("shell.signOut"), icon: LogOut, onSelect: () => void logout() },
    ];
    return <Menu label={t("shell.investorMenu")} trigger={<User size={22} aria-hidden="true" />} items={items} triggerClassName="ui-iconbtn" />;
  }
  const items: MenuItem[] = [
    { id: "in", label: t("shell.signIn"), icon: LogIn, to: "/login" },
    { id: "up", label: t("shell.signUp"), icon: UserPlus, to: "/register" },
  ];
  return (
    <>
      <span className="shell-auth-buttons">
        <Button to="/login" variant="text">{t("shell.signIn")}</Button>
        <Button to="/register" variant="text">{t("shell.signUp")}</Button>
      </span>
      <span className="shell-auth-icon">
        <Menu label={t("shell.authMenuTooltip")} trigger={<User size={22} aria-hidden="true" />} items={items} triggerClassName="ui-iconbtn" />
      </span>
    </>
  );
}
