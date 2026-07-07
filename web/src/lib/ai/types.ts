import type { ArgumentItem, DisputeCase, EvidenceItem, Ruling } from "@/lib/types";

/** Everything the AI needs to produce a preliminary opinion. */
export interface CaseAnalysisInput {
  disputeCase: DisputeCase;
  args: ArgumentItem[];
  evidence: EvidenceItem[];
}

export interface PartyAssessment {
  /** Main arguments extracted for this party. */
  keyArguments: string[];
  strengths: string[];
  weaknesses: string[];
}

/**
 * Structured preliminary opinion. The keccak256 hash of this JSON is what
 * gets anchored on-chain via `recordAIOpinion`.
 */
export interface AIOpinion {
  caseId: number;
  summary: string;
  plaintiff: PartyAssessment;
  defendant: PartyAssessment;
  suggestedRuling: Ruling;
  rationale: string;
  /** 0–100. Preliminary confidence, NOT a probability of being "right". */
  confidence: number;
  /** Mandatory notice: this is not a judicial decision. */
  disclaimer: string;
  model: string;
  generatedAt: string; // ISO timestamp
}

/**
 * Provider abstraction: swap the mock for a real LLM without touching the UI.
 * Implementations: mockProvider (default) and claudeProvider (ready to wire).
 */
export interface AIProvider {
  readonly name: string;
  analyze(input: CaseAnalysisInput): Promise<AIOpinion>;
}

export const AI_DISCLAIMER =
  "Parecer gerado por inteligência artificial para fins educacionais e demonstrativos. " +
  "Não constitui decisão judicial, arbitragem oficial ou aconselhamento jurídico.";
