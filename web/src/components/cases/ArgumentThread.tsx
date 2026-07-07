import { MessageSquare } from "lucide-react";
import { AddressTag } from "@/components/ui/AddressTag";
import { EmptyState } from "@/components/ui/EmptyState";
import { HashChip } from "@/components/ui/HashChip";
import { formatDateTime } from "@/lib/format";
import type { Address, ArgumentItem, DisputeCase } from "@/lib/types";

interface ArgumentThreadProps {
  disputeCase: DisputeCase;
  args: ArgumentItem[];
  viewer?: Address;
}

/** Chat-like thread: plaintiff on the left, defendant on the right. */
export function ArgumentThread({ disputeCase, args, viewer }: ArgumentThreadProps) {
  if (args.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="Nenhum argumento registrado"
        description="As partes ainda não apresentaram suas versões neste caso."
      />
    );
  }

  return (
    <div className="space-y-4">
      {args.map((argument, i) => {
        const isPlaintiff = argument.author === disputeCase.plaintiff;
        return (
          <article
            key={`${argument.contentHash}-${i}`}
            className={`card max-w-2xl p-4 ${isPlaintiff ? "" : "ml-auto border-gold-500/15"}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <AddressTag
                address={argument.author}
                role={isPlaintiff ? "Reclamante" : "Reclamado"}
                isViewer={viewer === argument.author}
              />
              <time className="text-xs text-slate-500">{formatDateTime(argument.timestamp)}</time>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
              {argument.content ??
                "Texto não disponível localmente — o hash abaixo permanece verificável on-chain."}
            </p>
            <div className="mt-3 flex items-center gap-2 border-t border-white/5 pt-3">
              <span className="text-xs text-slate-500">Hash on-chain:</span>
              <HashChip hash={argument.contentHash} />
            </div>
          </article>
        );
      })}
    </div>
  );
}
