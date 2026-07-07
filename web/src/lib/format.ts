import { formatEther } from "viem";
import type { Address } from "@/lib/types";

export function shortAddress(address: Address | string, chars = 4): string {
  return `${address.slice(0, chars + 2)}…${address.slice(-chars)}`;
}

export function shortHash(hash: string, chars = 8): string {
  return `${hash.slice(0, chars + 2)}…${hash.slice(-chars)}`;
}

export function formatDate(unixSeconds: number): string {
  if (!unixSeconds) return "—";
  return new Date(unixSeconds * 1000).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(unixSeconds: number): string {
  if (!unixSeconds) return "—";
  return new Date(unixSeconds * 1000).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatAmount(wei: bigint): string {
  if (wei === 0n) return "Não informado";
  return `${formatEther(wei)} ETH`;
}

/** Case number in "docket" style, e.g. #000042. */
export function caseNumber(id: number): string {
  return `#${String(id).padStart(6, "0")}`;
}
