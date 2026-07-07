import type { Address, ArgumentItem, DisputeCase, EvidenceItem, Hash32 } from "@/lib/types";

/**
 * Converts the structs returned by viem (as objects with typed fields) into
 * the app's domain types. Kept in one place so ABI changes touch one file.
 */

interface RawCase {
  id: bigint;
  plaintiff: Address;
  defendant: Address;
  arbitrator: Address;
  title: string;
  description: string;
  category: number;
  amountInDispute: bigint;
  createdAt: bigint;
  status: number;
  aiOpinionHash: Hash32;
  ruling: number;
  decisionSummary: string;
  decisionHash: Hash32;
  decidedAt: bigint;
}

export function toDisputeCase(raw: RawCase): DisputeCase {
  return {
    id: Number(raw.id),
    plaintiff: raw.plaintiff,
    defendant: raw.defendant,
    arbitrator: raw.arbitrator,
    title: raw.title,
    description: raw.description,
    category: raw.category,
    amountInDispute: raw.amountInDispute,
    createdAt: Number(raw.createdAt),
    status: raw.status,
    aiOpinionHash: raw.aiOpinionHash,
    ruling: raw.ruling,
    decisionSummary: raw.decisionSummary,
    decisionHash: raw.decisionHash,
    decidedAt: Number(raw.decidedAt),
  };
}

interface RawEvidence {
  submittedBy: Address;
  name: string;
  contentHash: Hash32;
  timestamp: bigint;
}

export function toEvidenceItem(raw: RawEvidence, description?: string): EvidenceItem {
  return {
    submittedBy: raw.submittedBy,
    name: raw.name,
    description,
    contentHash: raw.contentHash,
    timestamp: Number(raw.timestamp),
  };
}

interface RawArgument {
  author: Address;
  contentHash: Hash32;
  timestamp: bigint;
}

export function toArgumentItem(raw: RawArgument, content?: string): ArgumentItem {
  return {
    author: raw.author,
    contentHash: raw.contentHash,
    content,
    timestamp: Number(raw.timestamp),
  };
}
