import { FileCheck2 } from "lucide-react";
import { AddressTag } from "@/components/ui/AddressTag";
import { EmptyState } from "@/components/ui/EmptyState";
import { HashChip } from "@/components/ui/HashChip";
import { formatDateTime } from "@/lib/format";
import type { Address, EvidenceItem } from "@/lib/types";

export function EvidenceList({ evidence, viewer }: { evidence: EvidenceItem[]; viewer?: Address }) {
  if (evidence.length === 0) {
    return (
      <EmptyState
        icon={FileCheck2}
        title="Nenhuma prova registrada"
        description="Os hashes das provas enviadas pelas partes aparecerão aqui, ancorados on-chain."
      />
    );
  }

  return (
    <ul className="space-y-3">
      {evidence.map((item, i) => (
        <li key={`${item.contentHash}-${i}`} className="card flex flex-col gap-3 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold-500/10 text-gold-400">
                <FileCheck2 className="h-4.5 w-4.5" />
              </span>
              <div>
                <p className="font-medium text-slate-200">{item.name}</p>
                {item.description ? (
                  <p className="mt-0.5 text-sm text-slate-400">{item.description}</p>
                ) : null}
              </div>
            </div>
            <time className="text-xs text-slate-500">{formatDateTime(item.timestamp)}</time>
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t border-white/5 pt-3 text-xs text-slate-500">
            <AddressTag address={item.submittedBy} role="Autor" isViewer={viewer === item.submittedBy} />
            <span className="inline-flex items-center gap-2">
              keccak256: <HashChip hash={item.contentHash} />
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
