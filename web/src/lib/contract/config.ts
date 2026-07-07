import { hardhat, sepolia } from "wagmi/chains";
import type { Address } from "@/lib/types";
import { web3CourtroomAbi } from "./abi";

/** Chain the app talks to, selected via NEXT_PUBLIC_CHAIN. */
export const activeChain = process.env.NEXT_PUBLIC_CHAIN === "sepolia" ? sepolia : hardhat;

/**
 * Deployed Web3Courtroom address. When unset, the app falls back to demo mode
 * (mocked data) so the UI remains fully browsable.
 */
export const courtroomAddress = (process.env.NEXT_PUBLIC_COURTROOM_ADDRESS ??
  "0x0000000000000000000000000000000000000000") as Address;

export const hasDeployedContract =
  courtroomAddress !== "0x0000000000000000000000000000000000000000";

/**
 * DEMO MODE: `true` serves the mocked cases from src/lib/mock instead of
 * reading the chain. Real on-chain integration lives in src/hooks and is used
 * automatically when this flag is off and a contract address is configured.
 */
export const isDemoMode =
  process.env.NEXT_PUBLIC_DEMO_MODE === "true" || !hasDeployedContract;

/** Convenience bundle for wagmi read/write hooks. */
export const courtroomContract = {
  address: courtroomAddress,
  abi: web3CourtroomAbi,
} as const;
