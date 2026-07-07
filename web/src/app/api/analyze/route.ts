import { NextResponse } from "next/server";

/**
 * Server route for REAL AI analysis (used by claudeProvider).
 *
 * The route keeps the API key server-side and returns the same structured
 * `AIOpinion` shape the mock produces, so switching providers is a one-line
 * change in src/lib/ai/index.ts.
 *
 * Enable by setting ANTHROPIC_API_KEY in web/.env.local.
 */
export async function POST(request: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "ANTHROPIC_API_KEY não configurada. O MVP usa o provider mock no cliente; " +
          "defina a chave em web/.env.local para habilitar a análise real.",
      },
      { status: 501 }
    );
  }

  const { disputeCase, args, evidence } = await request.json();

  const prompt = buildPrompt(disputeCase, args, evidence);

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-5",
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    return NextResponse.json({ error: `Anthropic API error: ${body}` }, { status: 502 });
  }

  const data = await response.json();
  const text: string = data.content?.[0]?.text ?? "";

  // The prompt instructs the model to answer with pure JSON in the AIOpinion shape.
  try {
    const opinion = JSON.parse(text);
    return NextResponse.json({
      ...opinion,
      model: data.model ?? "claude",
      generatedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "A resposta do modelo não veio em JSON válido." },
      { status: 502 }
    );
  }
}

interface PromptCase {
  title: string;
  description: string;
  plaintiff: string;
  defendant: string;
}
interface PromptArgument {
  author: string;
  content?: string;
}
interface PromptEvidence {
  submittedBy: string;
  name: string;
  description?: string;
}

function buildPrompt(c: PromptCase, args: PromptArgument[], evidence: PromptEvidence[]): string {
  const argLines = args
    .map((a) => `- [${a.author === c.plaintiff ? "RECLAMANTE" : "RECLAMADO"}] ${a.content ?? "(texto indisponível)"}`)
    .join("\n");
  const evidenceLines = evidence
    .map(
      (e) =>
        `- [${e.submittedBy === c.plaintiff ? "RECLAMANTE" : "RECLAMADO"}] ${e.name}: ${e.description ?? ""}`
    )
    .join("\n");

  return `Você é um analista neutro de disputas em uma plataforma experimental de arbitragem digital.
Analise a disputa abaixo e responda APENAS com JSON válido no formato:
{
  "summary": string,
  "plaintiff": { "keyArguments": string[], "strengths": string[], "weaknesses": string[] },
  "defendant": { "keyArguments": string[], "strengths": string[], "weaknesses": string[] },
  "suggestedRuling": 1 | 2 | 3 | 4,  // 1=reclamante vence, 2=reclamado vence, 3=parcial, 4=arquivar
  "rationale": string,
  "confidence": number  // 0-100
}

Disputa: ${c.title}
Descrição: ${c.description}

Argumentos:
${argLines || "(nenhum)"}

Provas registradas (por hash on-chain):
${evidenceLines || "(nenhuma)"}

Seja imparcial, fundamente a sugestão nos registros e seja conservador na confiança.`;
}
