"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { shortHash } from "@/lib/format";

/** Monospace hash display with one-click copy. */
export function HashChip({ hash, chars = 6 }: { hash: string; chars?: number }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(hash);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable (http, permissions) — silently ignore
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      title={hash}
      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-ink-850 px-2 py-1 font-mono text-xs text-slate-400 transition hover:border-gold-500/40 hover:text-slate-200"
    >
      {shortHash(hash, chars)}
      {copied ? <Check className="h-3 w-3 text-verdict-green" /> : <Copy className="h-3 w-3" />}
    </button>
  );
}
