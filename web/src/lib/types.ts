/**
 * Domain types shared across the app. Enums mirror Web3Courtroom.sol —
 * keep the numeric order in sync with the contract.
 */

export enum CaseStatus {
  Open = 0,
  AwaitingRuling = 1,
  Resolved = 2,
  Cancelled = 3,
}

export enum Ruling {
  None = 0,
  PlaintiffWins = 1,
  DefendantWins = 2,
  Split = 3,
  Dismissed = 4,
}

export enum Category {
  Service = 0,
  Contract = 1,
  Sale = 2,
  Freelance = 3,
  DigitalDelivery = 4,
  Other = 5,
}

export type Address = `0x${string}`;
export type Hash32 = `0x${string}`;

export interface DisputeCase {
  id: number;
  plaintiff: Address;
  defendant: Address;
  arbitrator: Address;
  title: string;
  description: string;
  category: Category;
  /** Amount in wei; 0n means "not informed". */
  amountInDispute: bigint;
  createdAt: number; // unix seconds
  status: CaseStatus;
  aiOpinionHash: Hash32;
  ruling: Ruling;
  decisionSummary: string;
  decisionHash: Hash32;
  decidedAt: number; // unix seconds, 0 if undecided
}

export interface EvidenceItem {
  submittedBy: Address;
  name: string;
  /** Off-chain: recovered from the EvidenceSubmitted event (or mock). */
  description?: string;
  contentHash: Hash32;
  timestamp: number;
}

export interface ArgumentItem {
  author: Address;
  contentHash: Hash32;
  /** Off-chain: recovered from the ArgumentSubmitted event (or mock). */
  content?: string;
  timestamp: number;
}

export type TimelineEventType =
  | "created"
  | "argument"
  | "evidence"
  | "ai-opinion"
  | "resolved"
  | "cancelled";

export interface TimelineEvent {
  type: TimelineEventType;
  label: string;
  detail?: string;
  actor?: Address;
  timestamp: number;
}

// ---------------------------------------------------------------------------
// Display helpers
// ---------------------------------------------------------------------------

export const CATEGORY_LABELS: Record<Category, string> = {
  [Category.Service]: "Serviço",
  [Category.Contract]: "Contrato",
  [Category.Sale]: "Compra e venda",
  [Category.Freelance]: "Freelancer",
  [Category.DigitalDelivery]: "Entrega digital",
  [Category.Other]: "Outro",
};

export const STATUS_LABELS: Record<CaseStatus, string> = {
  [CaseStatus.Open]: "Em instrução",
  [CaseStatus.AwaitingRuling]: "Aguardando decisão",
  [CaseStatus.Resolved]: "Encerrado",
  [CaseStatus.Cancelled]: "Cancelado",
};

export const RULING_LABELS: Record<Ruling, string> = {
  [Ruling.None]: "Sem decisão",
  [Ruling.PlaintiffWins]: "Procedente (reclamante vence)",
  [Ruling.DefendantWins]: "Improcedente (reclamado vence)",
  [Ruling.Split]: "Parcialmente procedente",
  [Ruling.Dismissed]: "Arquivado",
};
