import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import "./i18n";
import { FUND_SAMPLE_MODE, PORTFOLIO_DEMO_MODE } from "./config";
import { kycRepository, type KycApplication, type KycStatus } from "./repos/kyc";
import { fromApiGoal } from "./repos/goals";
import { demoGoals, type PortfolioGoal } from "./repos/demo-portfolio";
import { loadInvestSetup } from "./repos/invest";
import {
  fromApi,
  matchesQuery,
  mockNavHistory,
  sampleCatalog,
  SUB_QUERIES,
  type Range,
  type SchemeRow,
} from "./schemes";
import { useAuth } from "@/lib/auth";
import { trpc } from "@/lib/trpc";
import type { NavPoint } from "@/shared/mf/types";

// ------------------------------------------------------------------ schemes

export type SchemeListParams = { sub?: string | null; q?: string | null };

/** Scheme list for a browse sub-category or a search text (live API or captured sample). */
export function useSchemeList({ sub, q }: SchemeListParams) {
  const client = trpc.useUtils().client;
  const text = (q ?? "").trim();
  const enabled = !!sub || text.length > 0;
  return useQuery({
    queryKey: ["schemes", FUND_SAMPLE_MODE ? "sample" : "api", sub ?? "", text],
    enabled,
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<{ rows: SchemeRow[]; total: number }> => {
      if (FUND_SAMPLE_MODE) {
        const all = sampleCatalog();
        const rows = text ? all.filter((r) => matchesQuery(r, text)) : all.filter((r) => r.subCategory === sub);
        return { rows, total: rows.length };
      }
      if (text) {
        const res = await client.mf.search.query({ q: text, limit: 100 });
        let rows = res.items.map((s) => fromApi(s));
        if (/^\d{4,}$/.test(text) && !rows.some((r) => r.code === text)) {
          try {
            rows = [fromApi(await client.mf.scheme.query({ code: text })), ...rows];
          } catch {
            // not a scheme code: keep the name search result
          }
        }
        return { rows, total: Math.max(res.total, rows.length) };
      }
      const def = SUB_QUERIES[sub ?? ""];
      if (!def) return { rows: [], total: 0 };
      const batches = def.q
        ? [client.mf.search.query({ q: def.q, limit: 100 }).then((r) => r.items.map((s) => fromApi(s)))]
        : (def.subCategories ?? []).map((subCategory) => client.mf.performance.query({ subCategory, limit: 50 }).then((r) => r.map((s) => fromApi(s))));
      const settled = await Promise.allSettled(batches);
      const ok = settled.filter((s): s is PromiseFulfilledResult<SchemeRow[]> => s.status === "fulfilled");
      if (!ok.length) throw (settled[0] as PromiseRejectedResult).reason;
      const seen = new Set<string>();
      const rows = ok.flatMap((s) => s.value).filter((r) => (seen.has(r.code) ? false : (seen.add(r.code), true)));
      return { rows, total: rows.length };
    },
  });
}

/** One scheme by AMFI code. */
export function useScheme(code: string | undefined) {
  const client = trpc.useUtils().client;
  return useQuery({
    queryKey: ["scheme", FUND_SAMPLE_MODE ? "sample" : "api", code],
    enabled: !!code,
    staleTime: 5 * 60_000,
    retry: false,
    queryFn: async (): Promise<SchemeRow> => {
      if (FUND_SAMPLE_MODE) {
        const row = sampleCatalog().find((r) => r.code === code);
        if (!row) throw new Error("not-found");
        return row;
      }
      return fromApi(await client.mf.scheme.query({ code: code ?? "" }));
    },
  });
}

/** Several schemes at once (compare). Results keep the order of `codes`. */
export function useSchemes(codes: string[]) {
  const client = trpc.useUtils().client;
  return useQueries({
    queries: codes.map((code) => ({
      queryKey: ["scheme", FUND_SAMPLE_MODE ? "sample" : "api", code],
      staleTime: 5 * 60_000,
      retry: false,
      queryFn: async (): Promise<SchemeRow> => {
        if (FUND_SAMPLE_MODE) {
          const row = sampleCatalog().find((r) => r.code === code);
          if (!row) throw new Error("not-found");
          return row;
        }
        return fromApi(await client.mf.scheme.query({ code }));
      },
    })),
  });
}

/** NAV series for the chart (+ benchmark in sample mode; live benchmark data is NEEDS NEW BACKEND). */
export function useNavHistory(row: SchemeRow | undefined, range: Range) {
  const client = trpc.useUtils().client;
  return useQuery({
    queryKey: ["nav-history", row?.code, range, FUND_SAMPLE_MODE],
    enabled: !!row,
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<{ fund: NavPoint[]; benchmark: NavPoint[] | null }> => {
      if (!row) return { fund: [], benchmark: null };
      if (FUND_SAMPLE_MODE) return { fund: mockNavHistory(row, range, 0), benchmark: mockNavHistory(row, range, 1.7) };
      const pts = await client.mf.history.query({ code: row.code, range });
      return { fund: pts, benchmark: null };
    },
  });
}

/** Data source label for the detail footnote. */
export function useDataSource() {
  const status = trpc.mf.status.useQuery(undefined, { enabled: !FUND_SAMPLE_MODE, staleTime: 10 * 60_000, retry: false });
  return status.data;
}

// ------------------------------------------------------------------ KYC (mock repository)

export function useKyc() {
  const { isAuthenticated } = useAuth();
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ["kyc"], queryFn: () => kycRepository.get(), enabled: isAuthenticated, staleTime: 0, retry: false });
  const set = (app: KycApplication) => qc.setQueryData(["kyc"], app);
  const start = useMutation({ mutationFn: (v: { pan: string; aadhaar: string }) => kycRepository.start(v), onSuccess: set });
  const verifyOtp = useMutation({ mutationFn: (otp: string) => kycRepository.verifyOtp(otp), onSuccess: set });
  const uploadSelfie = useMutation({ mutationFn: (b: Blob) => kycRepository.uploadSelfie(b), onSuccess: set });
  const submit = useMutation({ mutationFn: () => kycRepository.submit(), onSuccess: set });
  const setStatus = useMutation({
    mutationFn: (s: KycStatus) => (kycRepository.setStatus ? kycRepository.setStatus(s) : kycRepository.get()),
    onSuccess: set,
  });
  return { query, start, verifyOtp, uploadSelfie, submit, setStatus };
}

// ------------------------------------------------------------------ goals

/** Goals for the signed-in investor: API goals, or the demo goals when the demo portfolio is on and there are none. */
export function useGoals() {
  const { isAuthenticated } = useAuth();
  const q = trpc.goals.list.useQuery(undefined, { enabled: isAuthenticated, retry: false });
  const goals: PortfolioGoal[] | undefined = q.data ? (q.data.length ? q.data.map(fromApiGoal) : PORTFOLIO_DEMO_MODE ? demoGoals : []) : undefined;
  return { goals, isLoading: q.isPending && isAuthenticated, error: q.error, refetch: q.refetch, demo: !!q.data && !q.data.length && PORTFOLIO_DEMO_MODE };
}

export function useInvestSetup() {
  return useQuery({ queryKey: ["invest-setup"], queryFn: loadInvestSetup, staleTime: 10 * 60_000 });
}
