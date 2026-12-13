/** Orders and SIPs on the shared API, so both apps show the same history. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";

export type OrderStatus = "PENDING" | "PROCESSING" | "SUCCESSFUL" | "FAILED";

export type Order = {
  reference: string;
  mode: "SIP" | "LUMPSUM" | "REDEMPTION";
  status: OrderStatus;
  amount: number | null;
  createdAt: string;
  payment: { status: string; url: string | null; failureReason: string | null } | null;
  lines: { schemeId: string; schemeName: string }[];
};

export type Sip = {
  id: string;
  schemeName: string;
  amount: number;
  sipDay: number;
  annualStepUpPercent: number;
  nextInstalment: string | null;
  status: "ACTIVE" | "PAUSED" | "STOPPED";
};

export const useOrders = () => useQuery({ queryKey: ["orders"], queryFn: async () => (await api<{ items: Order[] }>("/orders?size=50")).items, retry: false });

export const useSips = () => useQuery({ queryKey: ["sips"], queryFn: async () => (await api<{ items: Sip[] }>("/sips")).items, retry: false });

export function useSipAction(options: { onError?: (e: unknown) => void } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; action: "pause" | "resume" | "stop" }) => api(`/sips/${v.id}/${v.action}`, { method: "POST", body: {} }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["sips"] }),
    ...options,
  });
}
