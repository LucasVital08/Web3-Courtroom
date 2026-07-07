"use client";

import { FolderOpen, Plus, Wallet } from "lucide-react";
import Link from "next/link";
import { CaseCard } from "@/components/cases/CaseCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { useMyCases } from "@/hooks/useMyCases";
import { isDemoMode } from "@/lib/contract/config";
import type { DisputeCase } from "@/lib/types";

export default function DashboardPage() {
  const { created, against, viewer, isLoading } = useMyCases();

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-slate-100">Meus casos</h1>
          <p className="mt-1 text-sm text-slate-400">
            Disputas em que você atua como reclamante ou reclamado.
          </p>
        </div>
        <Link href="/app/new" className="btn-primary text-sm">
          <Plus className="h-4 w-4" /> Nova disputa
        </Link>
      </div>

      {!viewer && !isDemoMode ? (
        <EmptyState
          icon={Wallet}
          title="Conecte sua carteira"
          description="Use o botão no topo da página para conectar e visualizar seus casos on-chain."
        />
      ) : (
        <>
          <CaseSection
            title="Casos que abri"
            subtitle="Você é o reclamante"
            cases={created}
            viewer={viewer}
            isLoading={isLoading}
          />
          <CaseSection
            title="Casos contra mim"
            subtitle="Você é o reclamado"
            cases={against}
            viewer={viewer}
            isLoading={isLoading}
          />
        </>
      )}
    </div>
  );
}

function CaseSection({
  title,
  subtitle,
  cases,
  viewer,
  isLoading,
}: {
  title: string;
  subtitle: string;
  cases: DisputeCase[];
  viewer?: `0x${string}`;
  isLoading: boolean;
}) {
  return (
    <section>
      <div className="flex items-baseline gap-3">
        <h2 className="section-title">{title}</h2>
        <span className="text-xs text-slate-500">{subtitle}</span>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {isLoading ? (
          <>
            <div className="card h-44 animate-pulse" />
            <div className="card h-44 animate-pulse" />
          </>
        ) : cases.length > 0 ? (
          cases.map((c) => <CaseCard key={c.id} disputeCase={c} viewer={viewer} />)
        ) : (
          <div className="lg:col-span-2">
            <EmptyState icon={FolderOpen} title="Nenhum caso aqui" />
          </div>
        )}
      </div>
    </section>
  );
}
