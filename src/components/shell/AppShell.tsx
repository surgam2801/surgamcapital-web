import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useNavigation } from "react-router-dom";
import { Brand, ToastProvider } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { AccountControls, LanguageToggle, ThemeMenu } from "./Controls";
import { hidesBottomNav, navTabs, tabForPath } from "./nav";
import "./shell.css";

function Header({ activeTab, signedIn }: { activeTab: string | null; signedIn: boolean }) {
  const { t } = useTranslation();
  // The logo already links home, so the header leaves the Home tab to the mobile tab bar.
  const tabs = navTabs(signedIn).filter((tab) => tab.id !== "home");
  return (
    <header className="shell-header">
      <div className="shell-header__inner">
        <Brand compact to="/" />
        <nav className="shell-header__nav" aria-label={t("shell.primaryNav")}>
          {tabs.map((tab) => (
            <NavLink key={tab.id} to={tab.to} end className={cn("shell-header__link", activeTab === tab.id && "is-active")} aria-current={activeTab === tab.id ? "page" : undefined}>
              {t(tab.labelKey)}
            </NavLink>
          ))}
        </nav>
        <div className="shell-header__controls">
          <LanguageToggle />
          <ThemeMenu />
          <AccountControls />
        </div>
      </div>
    </header>
  );
}

function BottomNav({ activeTab, signedIn }: { activeTab: string | null; signedIn: boolean }) {
  const { t } = useTranslation();
  return (
    <nav className="shell-tabbar" aria-label={t("shell.mobileNav")}>
      {navTabs(signedIn).map((tab) => {
        const Icon = tab.icon;
        const active = activeTab === tab.id;
        return (
          <Link key={tab.id} to={tab.to} className={cn("shell-tabbar__item", active && "is-active")} aria-current={active ? "page" : undefined}>
            <span className="shell-tabbar__pill">
              <Icon size={24} aria-hidden="true" fill={active && ["home", "profile", "portfolio"].includes(tab.id) ? "currentColor" : "none"} />
            </span>
            <span className="shell-tabbar__label">{t(tab.labelKey)}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function Footer() {
  const { t } = useTranslation();
  const links = [
    ["/about", "footer.about"],
    ["/contact", "footer.contact"],
    ["/faqs", "footer.faqs"],
    ["/privacy", "footer.privacy"],
    ["/terms", "footer.terms"],
    ["/risk", "footer.riskDisclosure"],
  ] as const;
  return (
    <footer className="shell-footer">
      <div className="shell-footer__inner">
        <p className="shell-footer__risk">{t("footer.risk")}</p>
        <nav aria-label={t("shell.footerNav")}>
          <ul className="shell-footer__links">
            {links.map(([to, key]) => (
              <li key={to}>
                <Link to={to}>{t(key)}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="shell-footer__copy">{t("footer.copyright")}</p>
      </div>
    </footer>
  );
}

/** After each navigation: move focus to <main> (without scrolling) and sync the document title. */
function useRouteEffects(mainRef: React.RefObject<HTMLElement | null>) {
  const { pathname, hash } = useLocation();
  const { t } = useTranslation();
  const first = useRef(true);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const h1 = document.querySelector("main h1");
      const name = t("app.name");
      document.title = h1?.textContent ? `${name} | ${h1.textContent}` : name;
      if (first.current) {
        first.current = false;
        return;
      }
      if (hash) return; // let the browser jump to the anchor
      mainRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [pathname, hash, t, mainRef]);
}

/** Site chrome: skip link, header, main, footer, mobile tab bar, toasts. */
export function AppShell() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const navigation = useNavigation();
  const { isAuthenticated } = useAuth();
  const main = useRef<HTMLElement>(null);
  useRouteEffects(main);

  const activeTab = tabForPath(pathname);
  const showTabs = !hidesBottomNav(pathname);

  return (
    <ToastProvider>
      <a className="skip-link" href="#main">
        {t("app.skipToContent")}
      </a>
      <Header activeTab={activeTab} signedIn={isAuthenticated} />
      {navigation.state === "loading" ? <div className="shell-progress" role="progressbar" aria-label={t("app.loading")} /> : null}
      <main id="main" ref={main} className={cn("shell-main", showTabs && "has-tabbar")} tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      {showTabs ? <BottomNav activeTab={activeTab} signedIn={isAuthenticated} /> : null}
      <ScrollRestoration />
    </ToastProvider>
  );
}
