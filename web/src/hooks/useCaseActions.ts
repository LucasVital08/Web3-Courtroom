"use client";

import { useCallback, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePublicClient, useWriteContract } from "wagmi";
import { courtroomContract, isDemoMode } from "@/lib/contract/config";
import { hashText } from "@/lib/hash";
import type { Address, Category, Hash32, Ruling } from "@/lib/types";

export interface ActionState {
  isPending: boolean;
  error: string | null;
  txHash: Hash32 | null;
}

/**
 * Write-side of the app: every mutation the contract exposes.
 *
 * In DEMO MODE the mock fixtures are read-only, so actions resolve with a
 * friendly explanation instead of sending a transaction — the boundary
 * between mock and real integration stays explicit.
 */
export function useCaseActions() {
  const { writeContractAsync } = useWriteContract();
  const publicClient = usePublicClient();
  const queryClient = useQueryClient();
  const [state, setState] = useState<ActionState>({ isPending: false, error: null, txHash: null });

  const run = useCallback(
    async (fn: () => Promise<Hash32>): Promise<Hash32 | null> => {
      if (isDemoMode) {
        setState({
          isPending: false,
          txHash: null,
          error:
            "Modo demonstração ativo: os dados exibidos são mockados e somente leitura. " +
            "Faça o deploy do contrato e configure NEXT_PUBLIC_COURTROOM_ADDRESS para habilitar transações.",
        });
        return null;
      }
      setState({ isPending: true, error: null, txHash: null });
      try {
        const txHash = await fn();
        await publicClient?.waitForTransactionReceipt({ hash: txHash });
        await queryClient.invalidateQueries({ queryKey: ["my-cases"] });
        await queryClient.invalidateQueries({ queryKey: ["case-detail"] });
        setState({ isPending: false, error: null, txHash });
        return txHash;
      } catch (err) {
        setState({
          isPending: false,
          txHash: null,
          error: err instanceof Error ? shortError(err.message) : "Transação falhou",
        });
        return null;
      }
    },
    [publicClient, queryClient]
  );

  const createCase = useCallback(
    (input: {
      title: string;
      description: string;
      defendant: Address;
      category: Category;
      amountInDispute: bigint;
      customArbitrator?: Address;
    }) =>
      run(() =>
        writeContractAsync({
          ...courtroomContract,
          functionName: "createCase",
          args: [
            input.title,
            input.description,
            input.defendant,
            input.category,
            input.amountInDispute,
            input.customArbitrator ?? "0x0000000000000000000000000000000000000000",
          ],
        })
      ),
    [run, writeContractAsync]
  );

  const submitArgument = useCallback(
    (caseId: number, content: string) =>
      run(() =>
        writeContractAsync({
          ...courtroomContract,
          functionName: "submitArgument",
          args: [BigInt(caseId), hashText(content), content],
        })
      ),
    [run, writeContractAsync]
  );

  const submitEvidence = useCallback(
    (caseId: number, name: string, description: string, contentHash: Hash32) =>
      run(() =>
        writeContractAsync({
          ...courtroomContract,
          functionName: "submitEvidence",
          args: [BigInt(caseId), name, description, contentHash],
        })
      ),
    [run, writeContractAsync]
  );

  const recordAIOpinion = useCallback(
    (caseId: number, opinionHash: Hash32) =>
      run(() =>
        writeContractAsync({
          ...courtroomContract,
          functionName: "recordAIOpinion",
          args: [BigInt(caseId), opinionHash],
        })
      ),
    [run, writeContractAsync]
  );

  const resolveCase = useCallback(
    (caseId: number, ruling: Ruling, decisionSummary: string, decisionHash: Hash32) =>
      run(() =>
        writeContractAsync({
          ...courtroomContract,
          functionName: "resolveCase",
          args: [BigInt(caseId), ruling, decisionSummary, decisionHash],
        })
      ),
    [run, writeContractAsync]
  );

  const cancelCase = useCallback(
    (caseId: number) =>
      run(() =>
        writeContractAsync({
          ...courtroomContract,
          functionName: "cancelCase",
          args: [BigInt(caseId)],
        })
      ),
    [run, writeContractAsync]
  );

  return {
    ...state,
    createCase,
    submitArgument,
    submitEvidence,
    recordAIOpinion,
    resolveCase,
    cancelCase,
    clearError: () => setState((s) => ({ ...s, error: null })),
  };
}

/** Trims noisy viem error messages down to the human-relevant first line. */
function shortError(message: string): string {
  const firstLine = message.split("\n")[0];
  return firstLine.length > 220 ? `${firstLine.slice(0, 220)}…` : firstLine;
}
