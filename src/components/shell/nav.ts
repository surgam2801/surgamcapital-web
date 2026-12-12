import { BriefcaseBusiness, Calculator, GraduationCap, House, Search, User, type LucideIcon } from "lucide-react";

export type TabId = "home" | "explore" | "portfolio" | "goals" | "learn" | "profile";

export type NavTab = { id: TabId; labelKey: string; to: string; icon: LucideIcon };

const TABS: Record<TabId, NavTab> = {
  home: { id: "home", labelKey: "navHome", to: "/", icon: House },
  explore: { id: "explore", labelKey: "navExplore", to: "/explore", icon: Search },
  portfolio: { id: "portfolio", labelKey: "navPortfolio", to: "/investor/portfolio", icon: BriefcaseBusiness },
  goals: { id: "goals", labelKey: "navGoals", to: "/calculators", icon: Calculator },
  learn: { id: "learn", labelKey: "navLearn", to: "/education", icon: GraduationCap },
  profile: { id: "profile", labelKey: "navProfile", to: "/investor", icon: User },
};

/** Same tabs, order and auth switching as the mobile shell (spec 3.1). */
export function navTabs(signedIn: boolean): NavTab[] {
  const ids: TabId[] = signedIn ? ["explore", "portfolio", "goals", "profile"] : ["home", "explore", "goals", "learn"];
  return ids.map((id) => TABS[id]);
}

/** Which tab a pathname belongs to (null = none highlighted). */
export function tabForPath(pathname: string): TabId | null {
  const p = pathname.replace(/\/+$/, "") || "/";
  if (p === "/") return "home";
  if (p === "/explore" || p.startsWith("/explore/") || p === "/investor/funds" || p.startsWith("/investor/funds/") || p === "/investor/compare" || p.startsWith("/mutual-funds")) return "explore";
  if (p === "/investor/portfolio" || p.startsWith("/investor/portfolio/")) return "portfolio";
  if (p === "/calculators" || p.startsWith("/calculators/")) return "goals";
  if (p === "/education" || p.startsWith("/education/")) return "learn";
  if (p === "/investor" || p === "/investor/onboarding") return "profile";
  return null;
}

/** Pages that are a focused flow: no bottom tab bar on small screens. */
export function hidesBottomNav(pathname: string): boolean {
  return /^\/(login|otp|forgot-password|reset-password|register)(\/|$)/.test(pathname);
}
