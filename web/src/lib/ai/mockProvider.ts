import { Ruling } from "@/lib/types";
import { AI_DISCLAIMER, type AIOpinion, type AIProvider, type CaseAnalysisInput } from "./types";

/**
 * MOCK AI PROVIDER (default in the MVP).
 *
 * Produces a deterministic, structured opinion from the case texts using
 * simple heuristics — enough to demonstrate the product flow end-to-end.
 * Swap for `claudeProvider` (same interface) to use a real LLM.
 */
export const mockProvider: AIProvider = {
  name: "mock-heuristic-v1",

  async analyze(input: CaseAnalysisInput): Promise<AIOpinion> {
    // Small artificial delay so the UI can show a believable "analyzing" state.
    await new Promise((resolve) => setTimeout(resolve, 1200));

    const { disputeCase, args, evidence } = input;

    const plaintiffArgs = args.filter((a) => a.author === disputeCase.plaintiff);
    const defendantArgs = args.filter((a) => a.author === disputeCase.defendant);
    const plaintiffEvidence = evidence.filter((e) => e.submittedBy === disputeCase.plaintiff);
    const defendantEvidence = evidence.filter((e) => e.submittedBy === disputeCase.defendant);

    // Heuristic "score": participation + evidence volume. Transparent and
    // obviously simplistic — this is a placeholder for a real LLM judgment.
    const plaintiffScore = plaintiffArgs.length * 2 + plaintiffEvidence.length * 3 + 1;
    const defendantScore = defendantArgs.length * 2 + defendantEvidence.length * 3;

    let suggestedRuling: Ruling;
    let rationale: string;
    if (defendantArgs.length === 0 && defendantEvidence.length === 0) {
      suggestedRuling = Ruling.PlaintiffWins;
      rationale =
        "O reclamado não apresentou defesa nem provas até o momento da análise. " +
        "Na ausência de contestação, os fatos narrados pelo reclamante, acompanhados das provas registradas, tendem a prevalecer.";
    } else if (Math.abs(plaintiffScore - defendantScore) <= 2) {
      suggestedRuling = Ruling.Split;
      rationale =
        "Ambas as partes apresentaram argumentos e provas com peso comparável. " +
        "Os elementos registrados sugerem responsabilidade parcial de ambos os lados, recomendando-se solução intermediária.";
    } else if (plaintiffScore > defendantScore) {
      suggestedRuling = Ruling.PlaintiffWins;
      rationale =
        "O conjunto de argumentos e provas registrados pelo reclamante é mais consistente e melhor documentado do que a defesa apresentada.";
    } else {
      suggestedRuling = Ruling.DefendantWins;
      rationale =
        "A defesa apresentada pelo reclamado, somada às provas registradas, enfraquece de forma relevante a narrativa inicial do reclamante.";
    }

    const total = plaintiffScore + defendantScore;
    const confidence = Math.min(
      90,
      Math.round((Math.max(plaintiffScore, defendantScore) / Math.max(total, 1)) * 100)
    );

    return {
      caseId: disputeCase.id,
      summary:
        `Disputa "${disputeCase.title}": ${truncate(disputeCase.description, 220)} ` +
        `O reclamante registrou ${plaintiffArgs.length} argumento(s) e ${plaintiffEvidence.length} prova(s); ` +
        `o reclamado registrou ${defendantArgs.length} argumento(s) e ${defendantEvidence.length} prova(s).`,
      plaintiff: {
        keyArguments: extractKeyPoints(plaintiffArgs.map((a) => a.content ?? ""), [
          disputeCase.description,
        ]),
        strengths: buildStrengths(plaintiffArgs.length, plaintiffEvidence.length, "reclamante"),
        weaknesses: buildWeaknesses(plaintiffArgs.length, plaintiffEvidence.length, "reclamante"),
      },
      defendant: {
        keyArguments: extractKeyPoints(defendantArgs.map((a) => a.content ?? "")),
        strengths: buildStrengths(defendantArgs.length, defendantEvidence.length, "reclamado"),
        weaknesses: buildWeaknesses(defendantArgs.length, defendantEvidence.length, "reclamado"),
      },
      suggestedRuling,
      rationale,
      confidence,
      disclaimer: AI_DISCLAIMER,
      model: "mock-heuristic-v1",
      generatedAt: new Date().toISOString(),
    };
  },
};

// ---------------------------------------------------------------------------
// Heuristic helpers
// ---------------------------------------------------------------------------

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;
}

/** Picks the first sentence of each text as its "key point". */
function extractKeyPoints(texts: string[], fallback: string[] = []): string[] {
  const source = texts.filter(Boolean).length > 0 ? texts : fallback;
  const points = source
    .filter(Boolean)
    .map((t) => truncate(t.split(/(?<=[.!?])\s/)[0] ?? t, 180));
  return points.length > 0 ? points.slice(0, 4) : ["Nenhum argumento registrado até o momento."];
}

function buildStrengths(argCount: number, evidenceCount: number, party: string): string[] {
  const strengths: string[] = [];
  if (evidenceCount > 0) {
    strengths.push(
      `Registrou ${evidenceCount} prova(s) com hash ancorado on-chain, o que garante integridade verificável.`
    );
  }
  if (argCount > 0) {
    strengths.push(`Apresentou ${argCount} argumento(s) formal(is) dentro do prazo de instrução.`);
  }
  if (strengths.length === 0) {
    strengths.push(`Nenhum ponto forte identificado para o ${party} até o momento.`);
  }
  return strengths;
}

function buildWeaknesses(argCount: number, evidenceCount: number, party: string): string[] {
  const weaknesses: string[] = [];
  if (evidenceCount === 0) {
    weaknesses.push(`O ${party} não registrou provas documentais que sustentem sua versão.`);
  }
  if (argCount === 0) {
    weaknesses.push(`O ${party} não apresentou argumentos formais no processo.`);
  }
  if (argCount === 1) {
    weaknesses.push("Argumentação única, sem réplica aos pontos levantados pela outra parte.");
  }
  if (weaknesses.length === 0) {
    weaknesses.push("Sem fragilidades processuais evidentes nos registros disponíveis.");
  }
  return weaknesses;
}
