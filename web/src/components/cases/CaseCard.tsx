import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { AddressTag } from "@/components/ui/AddressTag";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { caseNumber, formatAmount, formatDate } from "@/lib/format";
import { CATEGORY_LABELS, type Address, type DisputeCase } from "@/lib/types";

interface CaseCardProps {
  disputeCase: DisputeCase;
  viewer?: Address;
}

export function CaseCard({ disputeCase: c, viewer }: CaseCardProps) {
  const counterparty = viewer === c.plaintiff ? c.defendant : c.plaintiff;
  const counterpartyRole = viewer === c.plaintiff ? "Reclamado" : "Reclamante";

  return (
    <Link
      href={`/app/cases/${c.id}`}
      className="card group block p-5 transition hover:border-gold-500/30"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-slate-500">
            {caseNumber(c.id)} · {CATEGORY_LABELS[c.category]}
          </p>
          <h3 className="mt-1 font-display text-lg leading-snug text-slate-100 group-hover:text-gold-300">
            {c.title}
          </h3>
        </div>
        <StatusBadge status={c.status} />
      </div>

      <p className="mt-2 line-clamp-2 text-sm text-slate-400">{c.description}</p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-4 text-sm">
        <div className="flex flex-wrap items-center gap-4 text-slate-400">
          <AddressTag address={counterparty} role={counterpartyRole} />
          <span className="text-xs">Aberto em {formatDate(c.createdAt)}</span>
          <span className="text-xs">Valor: {formatAmount(c.amountInDispute)}</span>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-gold-400 opacity-0 transition group-hover:opacity-100">
          Ver detalhes <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}
