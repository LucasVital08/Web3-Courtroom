"use client";

import { useQuery } from "@tanstack/react-query";
import { useAccount, usePublicClient } from "wagmi";
import { courtroomContract, isDemoMode } from "@/lib/contract/config";
import { toDisputeCase } from "@/lib/contract/mappers";
import { DEMO_USER, mockCases } from "@/lib/mock/cases";
import type { Address, DisputeCase } from "@/lib/types";

export interface MyCases {
  /** Cases where the viewer is the plaintiff. */
  created: DisputeCase[];
  /** Cases where the viewer is the defendant. */
  against: DisputeCase[];
  viewer: Address | undefined;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * Dashboard data source.
 * - DEMO MODE: returns the mock fixtures for the demo persona.
 * - LIVE MODE: reads getCasesByParticipant + getCase from Web3Courtroom.
 */
export function useMyCases(): MyCases {
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const viewer = isDemoMode ? DEMO_USER : address;

  const query = useQuery({
    queryKey: ["my-cases", viewer, isDemoMode],
    enabled: Boolean(viewer) && (isDemoMode || Boolean(publicClient)),
    queryFn: async (): Promise<DisputeCase[]> => {
      if (isDemoMode) return mockCases;

      const ids = (await publicClient!.readContract({
        ...courtroomContract,
        functionName: "getCasesByParticipant",
        args: [viewer!],
      })) as readonly bigint[];

      const cases = await Promise.all(
        ids.map(
          (id) =>
            publicClient!.readContract({
              ...courtroomContract,
              functionName: "getCase",
              args: [id],
            }) as Promise<Parameters<typeof toDisputeCase>[0]>
        )
      );
      return cases.map(toDisputeCase);
    },
  });

  const all = query.data ?? [];
  return {
    created: all.filter((c) => c.plaintiff === viewer),
    against: all.filter((c) => c.defendant === viewer),
    viewer,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
