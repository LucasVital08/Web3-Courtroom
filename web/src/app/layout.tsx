import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: {
    default: "Web3 Courtroom — resolução de disputas on-chain",
    template: "%s · Web3 Courtroom",
  },
  description:
    "Plataforma experimental de resolução de disputas digitais com registro de provas em blockchain e análise inicial por IA. Projeto educacional — não substitui o Poder Judiciário.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
