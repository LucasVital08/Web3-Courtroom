import { Bot, FileCheck2, Gavel, MessageSquare, ScrollText, XCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AddressTag } from "@/components/ui/AddressTag";
import { formatDateTime } from "@/lib/format";
import type { TimelineEvent, TimelineEventType } from "@/lib/types";

const iconFor: Record<TimelineEventType, LucideIcon> = {
  created: ScrollText,
  argument: MessageSquare,
  evidence: FileCheck2,
  "ai-opinion": Bot,
  resolved: Gavel,
  cancelled: XCircle,
};

const accentFor: Record<TimelineEventType, string> = {
  created: "text-sky-300 bg-sky-500/10",
  argument: "text-slate-300 bg-white/5",
  evidence: "text-gold-300 bg-gold-500/10",
  "ai-opinion": "text-violet-300 bg-violet-500/10",
  resolved: "text-verdict-green bg-verdict-green/10",
  cancelled: "text-slate-400 bg-slate-500/10",
};

export function CaseTimeline({ events }: { events: TimelineEvent[] }) {
  return (
    <ol className="relative space-y-6 border-l border-white/10 pl-6">
      {events.map((event, i) => {
        const Icon = iconFor[event.type];
        return (
          <li key={`${event.type}-${event.timestamp}-${i}`} className="relative">
            <span
              className={`absolute -left-[37px] flex h-6 w-6 items-center justify-center rounded-full ${accentFor[event.type]}`}
            >
              <Icon className="h-3.5 w-3.5" />
            </span>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="text-sm font-medium text-slate-200">{event.label}</p>
              <time className="text-xs text-slate-500">{formatDateTime(event.timestamp)}</time>
            </div>
            {event.detail ? (
              <p className="mt-1 line-clamp-2 text-sm text-slate-400">{event.detail}</p>
            ) : null}
            {event.actor ? (
              <div className="mt-1.5">
                <AddressTag address={event.actor} />
              </div>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
