import { Scale } from "lucide-react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-ink-950">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-2 text-slate-300">
            <Scale className="h-4 w-4 text-gold-400" />
            <span className="font-display">Web3 Courtroom</span>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400">
            <Link href="/app" className="hover:text-gold-300">Dashboard</Link>
            <Link href="/verify" className="hover:text-gold-300">Verificar prova</Link>
            <Link href="/about" className="hover:text-gold-300">Sobre & Disclaimer</Link>
          </nav>
        </div>
        <p className="mt-6 max-w-3xl text-xs leading-relaxed text-slate-500">
          Projeto educacional e demonstrativo de portfólio. O Web3 Courtroom não é um tribunal, não
          presta serviços jurídicos e suas decisões não têm validade legal. Não substitui advogado,
          árbitro credenciado ou o Poder Judiciário.
        </p>
      </div>
    </footer>
  );
}
