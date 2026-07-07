import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import type { ReactNode } from "react";

const variants = {
  info: { icon: Info, classes: "border-sky-500/30 bg-sky-500/10 text-sky-200" },
  warning: { icon: AlertTriangle, classes: "border-verdict-amber/30 bg-verdict-amber/10 text-amber-200" },
  success: { icon: CheckCircle2, classes: "border-verdict-green/30 bg-verdict-green/10 text-emerald-200" },
  error: { icon: AlertTriangle, classes: "border-verdict-red/30 bg-verdict-red/10 text-red-200" },
} as const;

export function Alert({
  variant,
  children,
}: {
  variant: keyof typeof variants;
  children: ReactNode;
}) {
  const { icon: Icon, classes } = variants[variant];
  return (
    <div className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${classes}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="leading-relaxed">{children}</div>
    </div>
  );
}
