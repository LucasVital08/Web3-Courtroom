import { Ruling } from "@/lib/types";
import { AI_DISCLAIMER, type AIOpinion, type AIProvider, type CaseAnalysisInput } from "./types";

/**
 * CLAUDE PROVIDER — real LLM integration, ready to wire.
 *
 * Calls the app's server route (/api/analyze), which talks to the Anthropic
 * API using a server-side ANTHROPIC_API_KEY. The API key never reaches the
 * browser. The route returns the same structured `AIOpinion` shape, so the
 * UI does not change at all when switching providers.
 *
 * To enable:
 *   1. Set ANTHROPIC_API_KEY in web/.env.local (server-side only).
 *   2. In src/lib/ai/index.ts, switch the exported provider to claudeProvider.
 */
export const claudeProvider: AIProvider = {
  name: "claude",

  async analyze(input: CaseAnalysisInput): Promise<AIOpinion> {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        disputeCase: {
          ...input.disputeCase,
          amountInDispute: input.disputeCase.amountInDispute.toString(),
        },
        args: input.args,
        evidence: input.evidence,
      }),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error ?? `AI analysis failed (${response.status})`);
    }

    const opinion = (await response.json()) as AIOpinion;

    // Defensive normalization: never trust the model blindly.
    return {
      ...opinion,
      caseId: input.disputeCase.id,
      suggestedRuling: normalizeRuling(opinion.suggestedRuling),
      confidence: Math.max(0, Math.min(100, Math.round(opinion.confidence))),
      disclaimer: AI_DISCLAIMER,
    };
  },
};

function normalizeRuling(value: unknown): Ruling {
  const n = Number(value);
  return n >= Ruling.PlaintiffWins && n <= Ruling.Dismissed ? (n as Ruling) : Ruling.Split;
}
