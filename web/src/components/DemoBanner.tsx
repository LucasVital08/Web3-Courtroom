import { FlaskConical } from "lucide-react";
import { isDemoMode } from "@/lib/contract/config";

/**
 * Always-visible notice while demo mode is on, so mocked data is never
 * mistaken for on-chain state.
 */
export function DemoBanner() {
  if (!isDemoMode) return null;

  return (
    <div className="border-b border-gold-500/20 bg-gold-500/10">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 text-xs text-gold-300 sm:px-6">
      <FlaskConical className="h-3.5 w-3.5 shrink-0" />
        <span>
          <strong>Modo demonstração:</strong> os casos exibidos são dados mockados (somente
          leitura). Para usar dados on-chain, faça o deploy do contrato e configure{" "}
          <code className="font-mono">NEXT_PUBLIC_COURTROOM_ADDRESS</code>.
        </span>
      </div>
    </div>
  );
}
