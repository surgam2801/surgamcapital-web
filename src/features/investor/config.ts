/**
 * Demo switches (parity spec section 0). Read from Vite env so a build can show the same demo as the
 * mobile app while a backend is missing.
 *
 * - VITE_FUND_SAMPLE_MODE=true   browse the captured AMFI sample instead of the live `mf.*` API.
 * - VITE_PORTFOLIO_DEMO_MODE=true  show fictional holdings (off by default, as in the mobile app).
 */
const env = import.meta.env as unknown as Record<string, string | undefined>;

export const FUND_SAMPLE_MODE = env.VITE_FUND_SAMPLE_MODE === "true";
export const PORTFOLIO_DEMO_MODE = env.VITE_PORTFOLIO_DEMO_MODE === "true";
