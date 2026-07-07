import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { hardhat, sepolia } from "wagmi/chains";

/**
 * wagmi + RainbowKit configuration.
 * Injected wallets (MetaMask, Rabby...) work with the placeholder project id;
 * set NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID for WalletConnect mobile pairing.
 */
export const wagmiConfig = getDefaultConfig({
  appName: "Web3 Courtroom",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ?? "demo",
  chains: [sepolia, hardhat],
  ssr: true,
});
