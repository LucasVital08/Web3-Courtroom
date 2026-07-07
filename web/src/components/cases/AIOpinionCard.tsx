import { Bot, ShieldAlert, ThumbsDown, ThumbsUp } from "lucide-react";
import { HashChip } from "@/components/ui/HashChip";
import type { AIOpinion, PartyAssessment } from "@/lib/ai/types";
import { hashJson } from "@/lib/hash";
import { RULING_LABELS, type Hash32 } from "@/lib/types";

interface AIOpinionCardProps {
  opinion: AIOpinion;
  /** aiOpinionHash stored on-chain, to display integrity status. */
  anchoredHash?: Hash32;
}

export function AIOpinionCard({ opinion, anchoredHash }: AIOpinionCardProps) {
  const localHash = hashJson(opinion);
  const isAnchored = anchoredHash && anchoredHash !== `0x${"0".repeat(64)}`;

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 bg-violet-500/5 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
            <Bot className="h-5 w-5" />
          </span>
          <div>
            <p className="font-medium text-slate-100">Parecer preliminar da IA</p>
            <p className="text-xs text-slate-500">
              Modelo: {opinion.model} · {new Date(opinion.generatedAt).toLocaleString("pt-BR")}
            </p>
          </div>
        </div>
        <ConfidenceMeter value={opinion.confidence} />
      </div>

      <div className="space-y-5 p-5">
        <section>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Resumo da disputa
          </h4>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{opinion.summary}</p>
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <PartyPanel title="Reclamante" assessment={opinion.plaintiff} />
          <PartyPanel title="Reclamado" assessment={opinion.defendant} />
        </div>

        <section className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-violet-300">
            Sugestão de decisão
          </h4>
          <p className="mt-1.5 font-medium text-slate-100">
            {RULING_LABELS[opinion.suggestedRuling]}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-slate-300">{opinion.rationale}</p>
        </section>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Hash do parecer:</span>
          <HashChip hash={localHash} />
          {isAnchored ? (
            localHash === anchoredHash ? (
              <span className="text-verdict-green">✓ confere com o hash ancorado on-chain</span>
            ) : (
              <span className="text-verdict-amber">
                hash on-chain difere (parecer regenerado localmente)
              </span>
            )
          ) : (
            <span>ainda não ancorado on-chain</span>
          )}
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-white/[0.03] p-3 text-xs leading-relaxed text-slate-500">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {opinion.disclaimer}
        </div>
      </div>
    </div>
  );
}

function PartyPanel({ title, assessment }: { title: string; assessment: PartyAssessment }) {
  return (
    <div className="rounded-xl border border-white/5 bg-ink-850/60 p-4">
      <h5 className="font-medium text-slate-200">{title}</h5>
      <div className="mt-3 space-y-3 text-sm">
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-500">Principais argumentos</p>
          <ul className="mt-1 list-inside list-disc space-y-1 text-slate-300">
            {assessment.keyArguments.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
        <AssessmentList icon={ThumbsUp} tone="text-verdict-green" label="Pontos fortes" points={assessment.strengths} />
        <AssessmentList icon={ThumbsDown} tone="text-verdict-red" label="Pontos fracos" points={assessment.weaknesses} />
      </div>
    </div>
  );
}

function AssessmentList({
  icon: Icon,
  tone,
  label,
  points,
}: {
  icon: typeof ThumbsUp;
  tone: string;
  label: string;
  points: string[];
}) {
  return (
    <div>
      <p className={`flex items-center gap-1.5 text-xs uppercase tracking-wider ${tone}`}>
        <Icon className="h-3 w-3" /> {label}
      </p>
      <ul className="mt-1 space-y-1 text-slate-400">
        {points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </div>
  );
}

function ConfidenceMeter({ value }: { value: number }) {
  return (
    <div className="min-w-40">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-500">Confiança</span>
        <span className="font-mono text-violet-300">{value}%</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-violet-400" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
