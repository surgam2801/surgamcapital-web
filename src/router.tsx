import type { ComponentType } from "react";
import { createBrowserRouter, Navigate, useLocation, type RouteObject } from "react-router-dom";
import { RootLayout } from "@/components/layout/RootLayout";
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

export const routes: RouteObject[] = [
  {
    path: "/",
    element: <RootLayout />,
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

      // Funds
      { path: "funds", ...page(() => import("@/pages/funds/index")) },
      { path: "funds/:code", ...page(() => import("@/pages/funds/fund")) },
      { path: "compare", ...page(() => import("@/pages/compare")) },
      { path: "watchlist", ...page(() => import("@/pages/watchlist")) },
      { path: "invest", ...page(() => import("@/pages/invest")) },
      { path: "mutual-funds", ...page(() => import("@/pages/mutual-funds/index")) },
      { path: "mutual-funds/top/:list", ...page(() => import("@/pages/mutual-funds/top-list")) },
      { path: "mutual-funds/:way", ...page(() => import("@/pages/mutual-funds/way")) },

      // Account
      { path: "login", ...page(() => import("@/pages/auth/login")) },
      { path: "otp", ...page(() => import("@/pages/auth/otp")) },
      { path: "register", ...page(() => import("@/pages/auth/register")) },
      { path: "dashboard", ...page(() => import("@/pages/dashboard")) },
      { path: "portfolio", ...page(() => import("@/pages/portfolio/index")) },
      { path: "portfolio/:section", ...page(() => import("@/pages/portfolio/section")) },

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
      { path: "dashboard/index", element: <Redirect to="/dashboard" /> },

      { path: "*", ...page(() => import("@/pages/not-found")) },
    ],
  },
];

export const router = createBrowserRouter(routes);
