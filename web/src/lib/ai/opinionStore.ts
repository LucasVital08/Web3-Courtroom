import type { AIOpinion } from "./types";

/**
 * Off-chain storage for full AI opinions (MVP: browser localStorage).
 *
 * Only the keccak256 hash of the opinion is anchored on-chain; the JSON body
 * needs an off-chain home. In production this would be IPFS or a backend —
 * the interface below is deliberately tiny so that swap is trivial.
 */

const keyFor = (caseId: number) => `w3c.opinion.${caseId}`;

export function saveOpinion(opinion: AIOpinion): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(keyFor(opinion.caseId), JSON.stringify(opinion));
}

export function loadOpinion(caseId: number): AIOpinion | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(keyFor(caseId));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AIOpinion;
  } catch {
    return null;
  }
}
