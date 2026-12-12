import { useTranslation } from "react-i18next";
import { Link, NavLink, Outlet, ScrollRestoration, useNavigation } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import "./RootLayout.css";

/** Minimal site shell. The real header/footer is built later. */
export function RootLayout() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { isAuthenticated } = useAuth();

  return (
    <>
      <a className="skip-link" href="#main">
        {t("app.skipToContent")}
      </a>
      <header className="site-header">
        <Link to="/" className="site-header__brand">
          {t("app.name")}
        </Link>
        <nav aria-label="Main">
          <ul className="site-header__nav">
            <li><NavLink to="/explore">{t("nav.explore")}</NavLink></li>
            <li><NavLink to="/funds">{t("nav.funds")}</NavLink></li>
            <li><NavLink to="/calculators">{t("nav.calculators")}</NavLink></li>
            <li><NavLink to="/education">{t("nav.education")}</NavLink></li>
            <li>
              {isAuthenticated ? (
                <NavLink to="/dashboard">{t("nav.dashboard")}</NavLink>
              ) : (
                <NavLink to="/login">{t("nav.login")}</NavLink>
              )}
            </li>
          </ul>
        </nav>
      </header>
      {navigation.state === "loading" ? <div className="route-progress" role="progressbar" aria-label={t("app.loading")} /> : null}
      <main id="main" className="site-main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <nav aria-label="Footer">
          <ul className="site-footer__links">
            <li><Link to="/about">About</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li><Link to="/faqs">FAQs</Link></li>
            <li><Link to="/privacy">Privacy</Link></li>
            <li><Link to="/terms">Terms</Link></li>
            <li><Link to="/risk">Risk disclosure</Link></li>
            <li><Link to="/appearance">{t("settings.appearance")}</Link></li>
            <li><Link to="/language">{t("settings.language")}</Link></li>
          </ul>
        </nav>
      </footer>
      <ScrollRestoration />
    </>
  );
}
