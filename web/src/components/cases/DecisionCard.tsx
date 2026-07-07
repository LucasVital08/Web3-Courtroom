import { Gavel } from "lucide-react";
import { AddressTag } from "@/components/ui/AddressTag";
import { HashChip } from "@/components/ui/HashChip";
import { formatDateTime } from "@/lib/format";
import { RULING_LABELS, Ruling, type DisputeCase } from "@/lib/types";

const rulingTone: Record<Ruling, string> = {
  [Ruling.None]: "text-slate-400",
  [Ruling.PlaintiffWins]: "text-verdict-green",
  [Ruling.DefendantWins]: "text-verdict-red",
  [Ruling.Split]: "text-verdict-amber",
  [Ruling.Dismissed]: "text-slate-400",
};

/** Final on-chain decision, rendered like a court order header. */
export function DecisionCard({ disputeCase: c }: { disputeCase: DisputeCase }) {
  return (
    <div className="card overflow-hidden border-gold-500/20">
      <div className="flex items-center gap-3 border-b border-white/5 bg-gold-500/5 px-5 py-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-500/15 text-gold-400">
          <Gavel className="h-5 w-5" />
        </span>
        <div>
          <p className="font-display text-lg text-slate-100">Decisão final</p>
          <p className="text-xs text-slate-500">Registrada on-chain em {formatDateTime(c.decidedAt)}</p>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <p className={`font-display text-xl ${rulingTone[c.ruling]}`}>{RULING_LABELS[c.ruling]}</p>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
          {c.decisionSummary}
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/5 pt-4 text-xs text-slate-500">
          <AddressTag address={c.arbitrator} role="Árbitro" />
          <span className="inline-flex items-center gap-2">
            Hash da decisão: <HashChip hash={c.decisionHash} />
          </span>
        </div>
      </div>
    </div>
  );
}
