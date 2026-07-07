"use client";

import { ArrowLeft, Bot, FolderX } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAccount } from "wagmi";
import { ActionsPanel } from "@/components/cases/ActionsPanel";
import { AIOpinionCard } from "@/components/cases/AIOpinionCard";
import { ArgumentThread } from "@/components/cases/ArgumentThread";
import { CaseTimeline } from "@/components/cases/CaseTimeline";
import { DecisionCard } from "@/components/cases/DecisionCard";
import { EvidenceList } from "@/components/cases/EvidenceList";
import { AddressTag } from "@/components/ui/AddressTag";
import { EmptyState } from "@/components/ui/EmptyState";
import { HashChip } from "@/components/ui/HashChip";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useCaseDetail } from "@/hooks/useCaseDetail";
import { isDemoMode } from "@/lib/contract/config";
import { caseNumber, formatAmount, formatDate } from "@/lib/format";
import { DEMO_USER } from "@/lib/mock/cases";
import { CATEGORY_LABELS, CaseStatus } from "@/lib/types";

const ZERO_HASH = `0x${"0".repeat(64)}`;

export default function CaseDetailPage() {
  const params = useParams<{ id: string }>();
  const caseId = Number(params.id);
  const { address } = useAccount();
  const viewer = isDemoMode ? DEMO_USER : address;

  const { data: detail, isLoading, refetch } = useCaseDetail(caseId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="card h-40 animate-pulse" />
        <div className="card h-72 animate-pulse" />
      </div>
    );
  }

  if (!detail) {
    return (
      <EmptyState
        icon={FolderX}
        title={`Caso ${caseNumber(caseId)} não encontrado`}
        description="Verifique o número do caso ou volte ao dashboard."
        action={
          <Link href="/app" className="btn-secondary text-sm">
            <ArrowLeft className="h-4 w-4" /> Voltar ao dashboard
          </Link>
        }
      />
    );
  }

  const { disputeCase: c, args, evidence, aiOpinion, timeline } = detail;

  return (
    <div className="space-y-8">
      <Link href="/app" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-gold-300">
        <ArrowLeft className="h-4 w-4" /> Dashboard
      </Link>

      {/* Header */}
      <header className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-slate-500">
              {caseNumber(c.id)} · {CATEGORY_LABELS[c.category]} · aberto em {formatDate(c.createdAt)}
            </p>
            <h1 className="mt-1 font-display text-3xl leading-tight text-slate-100">{c.title}</h1>
          </div>
          <StatusBadge status={c.status} />
        </div>
        <p className="mt-4 max-w-3xl whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
          {c.description}
        </p>
        <dl className="mt-5 grid gap-x-8 gap-y-3 border-t border-white/5 pt-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs uppercase tracking-wider text-slate-500">Reclamante</dt>
            <dd className="mt-1"><AddressTag address={c.plaintiff} isViewer={viewer === c.plaintiff} /></dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-slate-500">Reclamado</dt>
            <dd className="mt-1"><AddressTag address={c.defendant} isViewer={viewer === c.defendant} /></dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-slate-500">Árbitro</dt>
            <dd className="mt-1"><AddressTag address={c.arbitrator} isViewer={viewer === c.arbitrator} /></dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-slate-500">Valor em disputa</dt>
            <dd className="mt-1 text-slate-300">{formatAmount(c.amountInDispute)}</dd>
          </div>
        </dl>
      </header>

      {c.status === CaseStatus.Resolved ? <DecisionCard disputeCase={c} /> : null}

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-8">
          <section>
            <h2 className="section-title">Argumentos das partes</h2>
            <div className="mt-4">
              <ArgumentThread disputeCase={c} args={args} viewer={viewer} />
            </div>
          </section>

          <section>
            <h2 className="section-title">Provas registradas</h2>
            <div className="mt-4">
              <EvidenceList evidence={evidence} viewer={viewer} />
            </div>
          </section>

          <section>
            <h2 className="section-title">Parecer da IA</h2>
            <div className="mt-4">
              {aiOpinion ? (
                <AIOpinionCard opinion={aiOpinion} anchoredHash={c.aiOpinionHash} />
              ) : c.aiOpinionHash !== ZERO_HASH ? (
                <div className="card p-5 text-sm text-slate-400">
                  Um parecer foi ancorado on-chain (hash{" "}
                  <HashChip hash={c.aiOpinionHash} />
                  ), mas o documento não está disponível neste navegador. No MVP o parecer fica
                  armazenado localmente em quem o gerou; em produção iria para IPFS ou backend.
                </div>
              ) : (
                <EmptyState
                  icon={Bot}
                  title="Parecer ainda não gerado"
                  description="Quando a instrução avançar, o árbitro gera a análise por IA e ancora o hash on-chain."
                />
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-8">
          <section>
            <h2 className="section-title">Ações</h2>
            <div className="mt-4">
              <ActionsPanel detail={detail} viewer={viewer} onChanged={() => refetch()} />
            </div>
          </section>

          <section>
            <h2 className="section-title">Timeline do caso</h2>
            <div className="card mt-4 p-5">
              <CaseTimeline events={timeline} />
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
