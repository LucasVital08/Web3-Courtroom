import { BookOpenCheck, Cpu, ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = { title: "Sobre & Disclaimer" };

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="font-display text-3xl text-slate-100">Sobre o projeto</h1>

        <section className="card mt-8 space-y-3 p-6">
          <h2 className="flex items-center gap-2 font-medium text-slate-100">
            <Cpu className="h-4 w-4 text-gold-400" /> O que é o Web3 Courtroom
          </h2>
          <p className="text-sm leading-relaxed text-slate-400">
            Uma plataforma experimental de resolução de disputas digitais que combina três pilares:
            um <strong className="text-slate-300">smart contract</strong> que funciona como cartório
            do processo (partes, status, hashes de provas, decisão), uma{" "}
            <strong className="text-slate-300">análise por IA</strong> que organiza a disputa e
            sugere um caminho de decisão, e um <strong className="text-slate-300">frontend Web3</strong>{" "}
            em que cada parte age com a própria carteira.
          </p>
          <p className="text-sm leading-relaxed text-slate-400">
            Nenhum arquivo é armazenado on-chain: provas e argumentos são ancorados por hash
            keccak256, o que garante integridade verificável com custo de gas mínimo e sem expor o
            conteúdo.
          </p>
        </section>

        <section className="card mt-6 space-y-3 p-6">
          <h2 className="flex items-center gap-2 font-medium text-slate-100">
            <BookOpenCheck className="h-4 w-4 text-gold-400" /> Objetivo educacional
          </h2>
          <p className="text-sm leading-relaxed text-slate-400">
            Este é um projeto de portfólio que demonstra, de ponta a ponta: modelagem de smart
            contract em Solidity (enums, structs, modifiers, eventos, máquina de estados), registro
            de provas digitais por hash, conexão de carteira com wagmi/RainbowKit, arquitetura
            preparada para IA real (interface de provider com mock plugável) e UX de produto para um
            domínio jurídico.
          </p>
        </section>

        <section className="card mt-6 space-y-3 border-verdict-amber/30 p-6">
          <h2 className="flex items-center gap-2 font-medium text-amber-200">
            <ShieldAlert className="h-4 w-4" /> Disclaimer jurídico
          </h2>
          <ul className="list-inside list-disc space-y-2 text-sm leading-relaxed text-slate-400">
            <li>
              O Web3 Courtroom <strong className="text-slate-300">não é</strong> uma plataforma
              oficial de Justiça e não integra o Poder Judiciário de nenhum país.
            </li>
            <li>
              As decisões registradas aqui <strong className="text-slate-300">não têm validade
              legal</strong> e não constituem arbitragem nos termos da Lei nº 9.307/96 (Brasil) ou
              legislação equivalente.
            </li>
            <li>
              O parecer gerado por IA é um exercício técnico de organização de informações — não é
              aconselhamento jurídico e pode conter erros.
            </li>
            <li>
              Para disputas reais, procure um advogado, uma câmara de arbitragem credenciada ou o
              Poder Judiciário.
            </li>
          </ul>
        </section>
      </main>
      <Footer />
    </div>
  );
}
