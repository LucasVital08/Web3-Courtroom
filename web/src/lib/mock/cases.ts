/**
 * ⚠️ MOCK DATA — used ONLY when demo mode is on (see src/lib/contract/config.ts).
 *
 * These fixtures let the UI be fully browsable — dashboard, case pages,
 * timeline, AI opinion, decision — without a wallet, node or deployment.
 * Real integration lives in src/hooks and reads the Web3Courtroom contract.
 */

import { hashJson, hashText } from "@/lib/hash";
import {
  CaseStatus,
  Category,
  Ruling,
  type Address,
  type ArgumentItem,
  type DisputeCase,
  type EvidenceItem,
} from "@/lib/types";
import { AI_DISCLAIMER, type AIOpinion } from "@/lib/ai/types";

/** The "connected user" persona while browsing in demo mode. */
export const DEMO_USER: Address = "0xA11ce00000000000000000000000000000000001";
export const DEMO_ARBITRATOR: Address = "0xA5b1700000000000000000000000000000000009";

const BOB: Address = "0xB0b0000000000000000000000000000000000002";
const CAROL: Address = "0xCa5010000000000000000000000000000000003";
const DAVE: Address = "0xDa7e0000000000000000000000000000000004";

const DAY = 86_400;
const NOW = Math.floor(Date.UTC(2026, 5, 20) / 1000); // fixed so demo data is stable

export const mockCases: DisputeCase[] = [
  {
    id: 1,
    plaintiff: DEMO_USER,
    defendant: BOB,
    arbitrator: DEMO_ARBITRATOR,
    title: "Site institucional pago e não entregue",
    description:
      "Contratei o desenvolvimento de um site institucional com prazo de 30 dias e paguei 1 ETH adiantado. Após 75 dias, nenhuma versão funcional foi entregue e o prestador parou de responder às mensagens.",
    category: Category.Freelance,
    amountInDispute: 1_000_000_000_000_000_000n, // 1 ETH
    createdAt: NOW - 40 * DAY,
    status: CaseStatus.Resolved,
    aiOpinionHash: hashText("mock-opinion-1"),
    ruling: Ruling.PlaintiffWins,
    decisionSummary:
      "Restou demonstrado o pagamento integral e o descumprimento do prazo contratual sem justificativa. Decisão: devolução do valor pago, registrada on-chain.",
    decisionHash: hashText("mock-decision-1"),
    decidedAt: NOW - 12 * DAY,
  },
  {
    id: 2,
    plaintiff: CAROL,
    defendant: DEMO_USER,
    arbitrator: DEMO_ARBITRATOR,
    title: "Divergência sobre escopo de consultoria",
    description:
      "A consultoria contratada previa 3 workshops e um relatório final. O relatório foi entregue, porém apenas 1 workshop foi realizado. Solicito abatimento proporcional do valor.",
    category: Category.Service,
    amountInDispute: 400_000_000_000_000_000n, // 0.4 ETH
    createdAt: NOW - 18 * DAY,
    status: CaseStatus.AwaitingRuling,
    aiOpinionHash: hashText("mock-opinion-2"),
    ruling: Ruling.None,
    decisionSummary: "",
    decisionHash: "0x0000000000000000000000000000000000000000000000000000000000000000",
    decidedAt: 0,
  },
  {
    id: 3,
    plaintiff: DEMO_USER,
    defendant: DAVE,
    arbitrator: DEMO_ARBITRATOR,
    title: "NFT vendido com metadados alterados",
    description:
      "Comprei um NFT anunciado com determinada arte e utilidade. Após a compra, os metadados foram alterados e a utilidade prometida foi removida do roadmap.",
    category: Category.DigitalDelivery,
    amountInDispute: 250_000_000_000_000_000n, // 0.25 ETH
    createdAt: NOW - 6 * DAY,
    status: CaseStatus.Open,
    aiOpinionHash: "0x0000000000000000000000000000000000000000000000000000000000000000",
    ruling: Ruling.None,
    decisionSummary: "",
    decisionHash: "0x0000000000000000000000000000000000000000000000000000000000000000",
    decidedAt: 0,
  },
  {
    id: 4,
    plaintiff: BOB,
    defendant: DEMO_USER,
    arbitrator: DEMO_ARBITRATOR,
    title: "Mercadoria devolvida sem reembolso",
    description:
      "Devolvi o produto dentro do prazo combinado de 7 dias, com comprovante de envio, e o vendedor não realizou o reembolso acordado.",
    category: Category.Sale,
    amountInDispute: 0n,
    createdAt: NOW - 3 * DAY,
    status: CaseStatus.Open,
    aiOpinionHash: "0x0000000000000000000000000000000000000000000000000000000000000000",
    ruling: Ruling.None,
    decisionSummary: "",
    decisionHash: "0x0000000000000000000000000000000000000000000000000000000000000000",
    decidedAt: 0,
  },
  {
    id: 5,
    plaintiff: DEMO_USER,
    defendant: CAROL,
    arbitrator: DEMO_ARBITRATOR,
    title: "Cláusula de exclusividade descumprida",
    description:
      "O contrato de parceria previa exclusividade regional por 12 meses. Identifiquei a mesma solução sendo revendida por terceiros na região durante a vigência.",
    category: Category.Contract,
    amountInDispute: 2_000_000_000_000_000_000n, // 2 ETH
    createdAt: NOW - 60 * DAY,
    status: CaseStatus.Cancelled,
    aiOpinionHash: "0x0000000000000000000000000000000000000000000000000000000000000000",
    ruling: Ruling.None,
    decisionSummary: "",
    decisionHash: "0x0000000000000000000000000000000000000000000000000000000000000000",
    decidedAt: 0,
  },
];

const arg = (author: Address, content: string, timestamp: number): ArgumentItem => ({
  author,
  content,
  contentHash: hashText(content),
  timestamp,
});

export const mockArguments: Record<number, ArgumentItem[]> = {
  1: [
    arg(
      DEMO_USER,
      "O contrato previa entrega em 30 dias corridos após o pagamento, comprovado pela transação anexada. Nenhum milestone foi entregue e o prestador deixou de responder a partir do dia 45.",
      NOW - 38 * DAY
    ),
    arg(
      BOB,
      "Houve mudanças de escopo solicitadas pelo cliente durante o desenvolvimento, o que impactou o cronograma original. Ainda assim, reconheço o atraso na comunicação.",
      NOW - 30 * DAY
    ),
    arg(
      DEMO_USER,
      "As mudanças citadas foram apenas ajustes de texto, formalizados por escrito, sem impacto técnico relevante — conforme prova registrada com o histórico da conversa.",
      NOW - 25 * DAY
    ),
  ],
  2: [
    arg(
      CAROL,
      "Dos 3 workshops previstos na proposta comercial, apenas 1 foi realizado. O valor pago corresponde ao pacote completo, portanto peço abatimento proporcional.",
      NOW - 16 * DAY
    ),
    arg(
      DEMO_USER,
      "Os 2 workshops restantes foram remarcados a pedido da própria contratante e as datas seguem disponíveis. O relatório final, principal entregável, foi entregue no prazo.",
      NOW - 14 * DAY
    ),
  ],
  3: [
    arg(
      DEMO_USER,
      "O anúncio original prometia arte exclusiva e acesso vitalício à comunidade. Registro como prova o snapshot dos metadados no momento da compra.",
      NOW - 5 * DAY
    ),
  ],
  4: [],
  5: [],
};

const ev = (
  submittedBy: Address,
  name: string,
  description: string,
  content: string,
  timestamp: number
): EvidenceItem => ({
  submittedBy,
  name,
  description,
  contentHash: hashText(content),
  timestamp,
});

export const mockEvidence: Record<number, EvidenceItem[]> = {
  1: [
    ev(
      DEMO_USER,
      "Contrato assinado (PDF)",
      "Contrato de prestação de serviço com prazo de 30 dias e valor de 1 ETH.",
      "mock-file:contrato-assinado.pdf",
      NOW - 39 * DAY
    ),
    ev(
      DEMO_USER,
      "Comprovante de pagamento",
      "Hash da transação de pagamento de 1 ETH ao prestador.",
      "mock-file:tx-pagamento.json",
      NOW - 39 * DAY
    ),
    ev(
      DEMO_USER,
      "Histórico de mensagens",
      "Export das conversas mostrando ausência de resposta a partir do dia 45.",
      "mock-file:mensagens.txt",
      NOW - 25 * DAY
    ),
  ],
  2: [
    ev(
      CAROL,
      "Proposta comercial",
      "Proposta prevendo 3 workshops e relatório final.",
      "mock-file:proposta.pdf",
      NOW - 16 * DAY
    ),
    ev(
      DEMO_USER,
      "E-mails de remarcação",
      "Threads em que a contratante solicita remarcação dos workshops.",
      "mock-file:emails-remarcacao.eml",
      NOW - 14 * DAY
    ),
  ],
  3: [
    ev(
      DEMO_USER,
      "Snapshot dos metadados",
      "JSON dos metadados do NFT no momento da compra, com hash ancorado.",
      "mock-file:metadata-snapshot.json",
      NOW - 5 * DAY
    ),
  ],
  4: [],
  5: [],
};

export const mockOpinions: Record<number, AIOpinion> = {
  1: {
    caseId: 1,
    summary:
      'Disputa "Site institucional pago e não entregue": pagamento antecipado de 1 ETH por site com prazo de 30 dias, sem entrega após 75 dias. O reclamante registrou 2 argumentos e 3 provas; o reclamado registrou 1 argumento e nenhuma prova.',
    plaintiff: {
      keyArguments: [
        "Pagamento integral comprovado e prazo contratual de 30 dias descumprido.",
        "Alterações de escopo foram apenas ajustes de texto, formalizados por escrito.",
      ],
      strengths: [
        "Registrou 3 provas com hash ancorado on-chain (contrato, pagamento e mensagens).",
        "Narrativa consistente e documentada em todas as fases da instrução.",
      ],
      weaknesses: ["Sem fragilidades processuais evidentes nos registros disponíveis."],
    },
    defendant: {
      keyArguments: ["Alega mudanças de escopo que teriam impactado o cronograma."],
      strengths: ["Apresentou defesa dentro do prazo de instrução."],
      weaknesses: [
        "Não registrou nenhuma prova que sustente a alegação de mudança de escopo.",
        "Reconheceu expressamente a falha de comunicação.",
      ],
    },
    suggestedRuling: Ruling.PlaintiffWins,
    rationale:
      "O conjunto probatório do reclamante (contrato, comprovante de pagamento e histórico de mensagens) é substancialmente mais robusto. A defesa não apresentou documentação da suposta mudança de escopo.",
    confidence: 84,
    disclaimer: AI_DISCLAIMER,
    model: "mock-heuristic-v1",
    generatedAt: new Date((NOW - 15 * DAY) * 1000).toISOString(),
  },
  2: {
    caseId: 2,
    summary:
      'Disputa "Divergência sobre escopo de consultoria": pacote com 3 workshops e relatório final; apenas 1 workshop realizado. Ambas as partes registraram argumentos e provas.',
    plaintiff: {
      keyArguments: ["Apenas 1 dos 3 workshops contratados foi realizado; pede abatimento proporcional."],
      strengths: ["Proposta comercial registrada comprova o escopo de 3 workshops."],
      weaknesses: ["Os e-mails registrados indicam que as remarcações partiram da própria contratante."],
    },
    defendant: {
      keyArguments: [
        "Workshops foram remarcados a pedido da contratante e seguem disponíveis; relatório final entregue no prazo.",
      ],
      strengths: ["Provas de remarcação solicitada pela outra parte enfraquecem a tese de inadimplemento."],
      weaknesses: ["Não demonstrou tentativa formal de reagendar após a última remarcação."],
    },
    suggestedRuling: Ruling.Split,
    rationale:
      "Há inadimplemento parcial objetivo (2 workshops não realizados), mas as provas indicam concorrência de culpa da contratante nas remarcações. Solução intermediária: realizar os workshops pendentes em prazo definido ou abater proporcionalmente.",
    confidence: 62,
    disclaimer: AI_DISCLAIMER,
    model: "mock-heuristic-v1",
    generatedAt: new Date((NOW - 10 * DAY) * 1000).toISOString(),
  },
};

// Keep the mock on-chain anchors consistent with the mock opinions, so the
// integrity check in the UI shows "verified" exactly as it would in live mode.
mockCases[0].aiOpinionHash = hashJson(mockOpinions[1]);
mockCases[1].aiOpinionHash = hashJson(mockOpinions[2]);
