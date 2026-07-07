import {
  CaseStatus,
  RULING_LABELS,
  type ArgumentItem,
  type DisputeCase,
  type EvidenceItem,
  type TimelineEvent,
} from "@/lib/types";

/**
 * Builds the case timeline from on-chain data (or mocks). Every entry maps
 * 1:1 to something that happened in the contract.
 */
export function buildTimeline(
  disputeCase: DisputeCase,
  args: ArgumentItem[],
  evidence: EvidenceItem[]
): TimelineEvent[] {
  const events: TimelineEvent[] = [
    {
      type: "created",
      label: "Caso aberto",
      detail: disputeCase.title,
      actor: disputeCase.plaintiff,
      timestamp: disputeCase.createdAt,
    },
    ...args.map<TimelineEvent>((a) => ({
      type: "argument",
      label: a.author === disputeCase.plaintiff ? "Argumento do reclamante" : "Argumento do reclamado",
      detail: a.content,
      actor: a.author,
      timestamp: a.timestamp,
    })),
    ...evidence.map<TimelineEvent>((e) => ({
      type: "evidence",
      label: "Prova registrada",
      detail: e.name,
      actor: e.submittedBy,
      timestamp: e.timestamp,
    })),
  ];

  if (disputeCase.status === CaseStatus.AwaitingRuling || disputeCase.status === CaseStatus.Resolved) {
    if (disputeCase.aiOpinionHash !== `0x${"0".repeat(64)}`) {
      events.push({
        type: "ai-opinion",
        label: "Parecer da IA ancorado on-chain",
        detail: "Hash do parecer registrado; instrução encerrada.",
        actor: disputeCase.arbitrator,
        // The contract does not store the opinion timestamp separately; the
        // status change happens in the same tx, so we approximate with the
        // latest known activity (decision or "now" ordering handles display).
        timestamp: disputeCase.decidedAt || latestTimestamp(events),
      });
    }
  }

  if (disputeCase.status === CaseStatus.Resolved) {
    events.push({
      type: "resolved",
      label: "Decisão final registrada",
      detail: RULING_LABELS[disputeCase.ruling],
      actor: disputeCase.arbitrator,
      timestamp: disputeCase.decidedAt,
    });
  }

  if (disputeCase.status === CaseStatus.Cancelled) {
    events.push({
      type: "cancelled",
      label: "Caso cancelado pelo reclamante",
      actor: disputeCase.plaintiff,
      timestamp: latestTimestamp(events),
    });
  }

  return events.sort((a, b) => a.timestamp - b.timestamp);
}

function latestTimestamp(events: TimelineEvent[]): number {
  return events.reduce((max, e) => Math.max(max, e.timestamp), 0);
}
