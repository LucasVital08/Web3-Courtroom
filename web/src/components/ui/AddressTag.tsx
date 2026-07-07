import { shortAddress } from "@/lib/format";
import type { Address } from "@/lib/types";

interface AddressTagProps {
  address: Address;
  /** Optional role label, e.g. "Reclamante". */
  role?: string;
  /** Highlights the tag when this address is the connected viewer. */
  isViewer?: boolean;
}

export function AddressTag({ address, role, isViewer }: AddressTagProps) {
  return (
    <span className="inline-flex items-center gap-2">
      {role ? <span className="text-xs uppercase tracking-wider text-slate-500">{role}</span> : null}
      <span
        title={address}
        className={`rounded-lg px-2 py-0.5 font-mono text-xs ${
          isViewer ? "bg-gold-500/15 text-gold-300" : "bg-white/5 text-slate-300"
        }`}
      >
        {shortAddress(address)}
        {isViewer ? " (você)" : ""}
      </span>
    </span>
  );
}
