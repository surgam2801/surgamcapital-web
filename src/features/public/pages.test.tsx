// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToString } from "react-dom/server";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { ToastProvider } from "@/components/ui";
import i18n from "@/i18n";
import { createTRPCClient, trpc } from "@/lib/trpc";

const pages: [string, string, () => Promise<{ default: React.ComponentType }>][] = [
  ["/", "/", () => import("@/pages/home")],
  ["/explore", "/explore", () => import("@/pages/explore/index")],
  ["/explore/performance", "/explore/performance", () => import("@/pages/explore/performance")],
  ["/explore/nfo", "/explore/nfo", () => import("@/pages/explore/nfo")],
  ["/explore/return-analyzer", "/explore/return-analyzer", () => import("@/pages/explore/return-analyzer")],
  ["/explore/industry-analyzer", "/explore/industry-analyzer", () => import("@/pages/explore/industry-analyzer")],
  ["/explore/debt-analyzer", "/explore/debt-analyzer", () => import("@/pages/explore/debt-analyzer")],
  ["/explore/goal-planning", "/explore/goal-planning", () => import("@/pages/explore/goal-planning")],
  ["/explore/tax-harvesting", "/explore/tax-harvesting", () => import("@/pages/explore/tax-harvesting")],
  ["/calculators", "/calculators", () => import("@/pages/calculators/index")],
  ["/calculators/:type", "/calculators/retirement", () => import("@/pages/calculators/calculator")],
  ["/calculators/:type", "/calculators/step-up-sip", () => import("@/pages/calculators/calculator")],
  ["/calculators/:type", "/calculators/lumpsum", () => import("@/pages/calculators/calculator")],
  ["/calculators/:type", "/calculators/nope", () => import("@/pages/calculators/calculator")],
  ["/education", "/education", () => import("@/pages/education/index")],
  ["/education/:slug", "/education/understanding-sip", () => import("@/pages/education/article")],
  ["/education/:slug", "/education/missing", () => import("@/pages/education/article")],
  ["/mutual-funds", "/mutual-funds", () => import("@/pages/mutual-funds/index")],
  ["/mutual-funds/:way", "/mutual-funds/sip", () => import("@/pages/mutual-funds/way")],
  ["/mutual-funds/:way", "/mutual-funds/zzz", () => import("@/pages/mutual-funds/way")],
  ["/mutual-funds/top/:list", "/mutual-funds/top/top-equity", () => import("@/pages/mutual-funds/top-list")],
];

describe("public pages render", () => {
  for (const [route, url, load] of pages) {
    it(url, async () => {
      const Page = (await load()).default;
      const qc = new QueryClient();
      const html = renderToString(
        <I18nextProvider i18n={i18n}>
          <trpc.Provider client={createTRPCClient()} queryClient={qc}>
            <QueryClientProvider client={qc}>
              <ToastProvider>
                <MemoryRouter initialEntries={[url]}>
                  <Routes>
                    <Route path={route} element={<Page />} />
                  </Routes>
                </MemoryRouter>
              </ToastProvider>
            </QueryClientProvider>
          </trpc.Provider>
        </I18nextProvider>,
      );
      expect(html.length).toBeGreaterThan(200);
      if (url === "/calculators/retirement") expect(html).toContain("Inflation-adjusted goal");
      if (url === "/") expect(html).toContain("Start investing in mutual funds from ₹500 a month");
      // A missing i18n key renders as its dotted path.
      expect(html).not.toMatch(/(landing|explore|goals|calc|edu|mf|featured)\.[a-zA-Z-]+(\.[a-zA-Z -]+)*</);
    });
  }
});
