import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-slate-500">
        <Icon className="h-6 w-6" />
      </span>
      <p className="font-medium text-slate-200">{title}</p>
      {description ? <p className="max-w-md text-sm text-slate-400">{description}</p> : null}
      {action}
    </div>
  );
}
