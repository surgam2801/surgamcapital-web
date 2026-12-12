import { PORTFOLIO_DEMO_MODE } from "./config";
import { kycRepository } from "./repos/kyc";

/** Signed-in home (spec 3.3): portfolio in demo mode or once KYC is complete, else the investor home. */
export async function signedInHome(): Promise<string> {
  if (PORTFOLIO_DEMO_MODE) return "/investor/portfolio";
  try {
    return (await kycRepository.get()).status === "COMPLETED" ? "/investor/portfolio" : "/investor";
  } catch {
    return "/investor";
  }
}
