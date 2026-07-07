"use client";

import { useQuery } from "@tanstack/react-query";
import { parseAbiItem } from "viem";
import { usePublicClient } from "wagmi";
import { loadOpinion } from "@/lib/ai/opinionStore";
import type { AIOpinion } from "@/lib/ai/types";
import { courtroomContract, isDemoMode } from "@/lib/contract/config";
import { toArgumentItem, toDisputeCase, toEvidenceItem } from "@/lib/contract/mappers";
import { mockArguments, mockCases, mockEvidence, mockOpinions } from "@/lib/mock/cases";
import { buildTimeline } from "@/lib/timeline";
import type { ArgumentItem, DisputeCase, EvidenceItem, TimelineEvent } from "@/lib/types";

export interface CaseDetail {
  disputeCase: DisputeCase;
  args: ArgumentItem[];
  evidence: EvidenceItem[];
  aiOpinion: AIOpinion | null;
  timeline: TimelineEvent[];
}

const argumentEvent = parseAbiItem(
  "event ArgumentSubmitted(uint256 indexed caseId, address indexed author, bytes32 contentHash, string content)"
);
const evidenceEvent = parseAbiItem(
  "event EvidenceSubmitted(uint256 indexed caseId, address indexed submittedBy, uint256 evidenceIndex, bytes32 contentHash, string name, string description)"
);

/**
 * Full data for the case page.
 *
 * LIVE MODE combines two sources, mirroring the contract's storage strategy:
 *  - storage reads (getCase / getArguments / getEvidence) for canonical hashes;
 *  - event logs for the human-readable texts that are intentionally NOT
 *    stored on-chain (argument content, evidence description).
 */
export function useCaseDetail(caseId: number) {
  const publicClient = usePublicClient();

  return useQuery({
    queryKey: ["case-detail", caseId, isDemoMode],
    enabled: Number.isFinite(caseId) && caseId > 0 && (isDemoMode || Boolean(publicClient)),
    queryFn: async (): Promise<CaseDetail | null> => {
      if (isDemoMode) {
        const disputeCase = mockCases.find((c) => c.id === caseId);
        if (!disputeCase) return null;
        const args = mockArguments[caseId] ?? [];
        const evidence = mockEvidence[caseId] ?? [];
        return {
          disputeCase,
          args,
          evidence,
          aiOpinion: mockOpinions[caseId] ?? null,
          timeline: buildTimeline(disputeCase, args, evidence),
        };
      }

      const id = BigInt(caseId);
      const [rawCase, rawArgs, rawEvidence] = await Promise.all([
        publicClient!.readContract({ ...courtroomContract, functionName: "getCase", args: [id] }),
        publicClient!.readContract({ ...courtroomContract, functionName: "getArguments", args: [id] }),
        publicClient!.readContract({ ...courtroomContract, functionName: "getEvidence", args: [id] }),
      ]);

      // Recover the event-only texts and index them by content hash.
      const [argLogs, evidenceLogs] = await Promise.all([
        publicClient!.getLogs({
          address: courtroomContract.address,
          event: argumentEvent,
          args: { caseId: id },
          fromBlock: 0n,
        }),
        publicClient!.getLogs({
          address: courtroomContract.address,
          event: evidenceEvent,
          args: { caseId: id },
          fromBlock: 0n,
        }),
      ]);
      const argTextByHash = new Map(
        argLogs.map((log) => [log.args.contentHash as string, log.args.content as string])
      );
      const evidenceDescByHash = new Map(
        evidenceLogs.map((log) => [log.args.contentHash as string, log.args.description as string])
      );

      const disputeCase = toDisputeCase(rawCase as Parameters<typeof toDisputeCase>[0]);
      const args = (rawArgs as Parameters<typeof toArgumentItem>[0][]).map((a) =>
        toArgumentItem(a, argTextByHash.get(a.contentHash))
      );
      const evidence = (rawEvidence as Parameters<typeof toEvidenceItem>[0][]).map((e) =>
        toEvidenceItem(e, evidenceDescByHash.get(e.contentHash))
      );

      return {
        disputeCase,
        args,
        evidence,
        // The opinion JSON lives off-chain (localStorage in the MVP); the
        // on-chain aiOpinionHash lets anyone verify its integrity.
        aiOpinion: loadOpinion(caseId),
        timeline: buildTimeline(disputeCase, args, evidence),
      };
    },
  });
}
