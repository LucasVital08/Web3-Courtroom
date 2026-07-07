import { CaseStatus, STATUS_LABELS } from "@/lib/types";

const styles: Record<CaseStatus, string> = {
  [CaseStatus.Open]: "bg-sky-500/10 text-sky-300 border-sky-500/30",
  [CaseStatus.AwaitingRuling]: "bg-verdict-amber/10 text-verdict-amber border-verdict-amber/30",
  [CaseStatus.Resolved]: "bg-verdict-green/10 text-verdict-green border-verdict-green/30",
  [CaseStatus.Cancelled]: "bg-slate-500/10 text-slate-400 border-slate-500/30",
};

export function StatusBadge({ status }: { status: CaseStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {STATUS_LABELS[status]}
    </span>
  );
}
