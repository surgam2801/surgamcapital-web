import type { ComponentType } from "react";
import { createBrowserRouter, Navigate, useLocation, useParams, type RouteObject } from "react-router-dom";
import { AppShell } from "@/components/shell/AppShell";
import { RouteError } from "@/components/RouteError";

/** Lazy route: each page is its own chunk and exports a default component. */
const page = (load: () => Promise<{ default: ComponentType }>): Pick<RouteObject, "lazy"> => ({
  lazy: async () => ({ Component: (await load()).default }),
});

/** Redirect that keeps the query string and hash (e.g. /sign-in?next=/x -> /login?next=/x). */
function Redirect({ to }: { to: string }) {
  const { search, hash } = useLocation();
  return <Navigate to={`${to}${search}${hash}`} replace />;
}

/** Redirect to a path template whose `:param` segments are filled from the current route. */
function RedirectWithParams({ to }: { to: string }) {
  const params = useParams();
  const path = to.replace(/:(\w+)/g, (_, k: string) => params[k] ?? "");
  return <Redirect to={path} />;
}

export const routes: RouteObject[] = [
  {
    path: "/",
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      { index: true, ...page(() => import("@/pages/home")) },

      // Explore tools
      { path: "explore", ...page(() => import("@/pages/explore/index")) },
      { path: "explore/performance", ...page(() => import("@/pages/explore/performance")) },
      { path: "explore/nfo", ...page(() => import("@/pages/explore/nfo")) },
      { path: "explore/return-analyzer", ...page(() => import("@/pages/explore/return-analyzer")) },
      { path: "explore/industry-analyzer", ...page(() => import("@/pages/explore/industry-analyzer")) },
      { path: "explore/debt-analyzer", ...page(() => import("@/pages/explore/debt-analyzer")) },
      { path: "explore/goal-planning", ...page(() => import("@/pages/explore/goal-planning")) },
      { path: "explore/tax-harvesting", ...page(() => import("@/pages/explore/tax-harvesting")) },

      // Calculators and education
      { path: "calculators", ...page(() => import("@/pages/calculators/index")) },
      { path: "calculators/:type", ...page(() => import("@/pages/calculators/calculator")) },
      { path: "education", ...page(() => import("@/pages/education/index")) },
      { path: "education/:slug", ...page(() => import("@/pages/education/article")) },

      // Mutual-fund discovery (mobile paths: /investor/funds, /investor/compare)
      { path: "investor/funds", ...page(() => import("@/pages/funds/index")) },
      { path: "investor/funds/:code", ...page(() => import("@/pages/funds/fund")) },
      { path: "investor/compare", ...page(() => import("@/pages/compare")) },
      { path: "mutual-funds", ...page(() => import("@/pages/mutual-funds/index")) },
      { path: "mutual-funds/top/:list", ...page(() => import("@/pages/mutual-funds/top-list")) },
      { path: "mutual-funds/:way", ...page(() => import("@/pages/mutual-funds/way")) },

      // Investor area (same paths as the mobile app)
      { path: "investor", ...page(() => import("@/pages/dashboard")) },
      { path: "investor/portfolio", ...page(() => import("@/pages/portfolio/index")) },
      { path: "investor/portfolio/holding/:id", ...page(() => import("@/pages/portfolio/holding")) },
      { path: "investor/portfolio/goal/:id", ...page(() => import("@/pages/portfolio/goal")) },
      { path: "investor/portfolio/:section", ...page(() => import("@/pages/portfolio/section")) },
      { path: "investor/onboarding", ...page(() => import("@/pages/investor/onboarding")) },
      { path: "investor/risk-profile", ...page(() => import("@/pages/investor/risk-profile")) },
      { path: "assistant", ...page(() => import("@/pages/assistant")) },
      { path: "investor/watchlist", ...page(() => import("@/pages/watchlist")) },
      { path: "investor/invest", ...page(() => import("@/pages/invest")) },

      // Account
      { path: "login", ...page(() => import("@/pages/auth/login")) },
      { path: "otp", ...page(() => import("@/pages/auth/otp")) },
      { path: "register", ...page(() => import("@/pages/auth/register")) },
      { path: "register/verify", ...page(() => import("@/pages/auth/otp")) },
      { path: "forgot-password", ...page(() => import("@/pages/auth/forgot-password")) },
      { path: "reset-password", ...page(() => import("@/pages/auth/reset-password")) },

      // Company, legal, settings
      { path: "about", ...page(() => import("@/pages/about")) },
      { path: "contact", ...page(() => import("@/pages/contact")) },
      { path: "privacy", ...page(() => import("@/pages/privacy")) },
      { path: "terms", ...page(() => import("@/pages/terms")) },
      { path: "risk", ...page(() => import("@/pages/risk")) },
      { path: "faqs", ...page(() => import("@/pages/faqs")) },
      { path: "appearance", ...page(() => import("@/pages/settings/appearance")) },
      { path: "language", ...page(() => import("@/pages/settings/language")) },

      // Old Expo Router URLs
      { path: "sign-in", element: <Redirect to="/login" /> },
      { path: "oauth/callback", element: <Redirect to="/login" /> },
      { path: "dashboard", element: <Redirect to="/investor/portfolio" /> },
      { path: "dashboard/index", element: <Redirect to="/investor/portfolio" /> },
      { path: "funds", element: <Redirect to="/investor/funds" /> },
      { path: "funds/:code", element: <RedirectWithParams to="/investor/funds/:code" /> },
      { path: "compare", element: <Redirect to="/investor/compare" /> },
      { path: "watchlist", element: <Redirect to="/investor/watchlist" /> },
      { path: "invest", element: <Redirect to="/investor/invest" /> },
      { path: "portfolio", element: <Redirect to="/investor/portfolio" /> },
      { path: "portfolio/:section", element: <RedirectWithParams to="/investor/portfolio/:section" /> },

      { path: "*", ...page(() => import("@/pages/not-found")) },
    ],
  },
];

// Vite's --base (for example "/surgamcapital-web/" on GitHub Pages) is also the router's prefix.
export const router = createBrowserRouter(routes, { basename: import.meta.env.BASE_URL });
