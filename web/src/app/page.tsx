import {
  ArrowRight,
  Bot,
  FileCheck2,
  Fingerprint,
  Gavel,
  Link2,
  Lock,
  Scale,
  ScrollText,
  ShieldAlert,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <Benefits />
        <DisputeFlow />
        <BlockchainDemo />
        <Disclaimer />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-hero-grid bg-[size:48px_48px]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/40 to-transparent" />
      <div className="relative mx-auto max-w-6xl px-4 pb-24 pt-20 sm:px-6 sm:pt-28">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1.5 text-xs font-medium text-gold-300">
            <Scale className="h-3.5 w-3.5" />
            Arbitragem digital experimental · Direito + IA + Blockchain
          </span>
          <h1 className="mt-6 font-display text-4xl leading-tight text-slate-100 sm:text-6xl">
            Justiça digital com provas
            <span className="text-gold-400"> ancoradas em blockchain</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-400">
            Web3 Courtroom é uma plataforma experimental de resolução de disputas digitais com
            registro de provas em blockchain e análise inicial por IA. Abra um caso, apresente
            argumentos, ancore hashes das suas provas e acompanhe a decisão — tudo transparente e
            verificável.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/app" className="btn-primary text-base shadow-glow">
              Abrir o app <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/verify" className="btn-secondary text-base">
              Verificar uma prova
            </Link>
          </div>
          <p className="mt-6 text-xs text-slate-500">
            Projeto educacional de portfólio — não é um tribunal e não substitui o Poder Judiciário.
          </p>
        </div>
      </div>
    </section>
  );
}

const steps = [
  {
    icon: Wallet,
    title: "Conecte a carteira",
    text: "Sua identidade no processo é o seu endereço. Sem cadastro, sem senha.",
  },
  {
    icon: ScrollText,
    title: "Abra a disputa",
    text: "Descreva o caso, indique a outra parte, a categoria e o valor em disputa.",
  },
  {
    icon: FileCheck2,
    title: "Registre provas por hash",
    text: "O arquivo fica com você; apenas o hash keccak256 é ancorado no contrato.",
  },
  {
    icon: Bot,
    title: "IA emite parecer",
    text: "Resumo, pontos fortes e fracos de cada parte e sugestão de decisão com confiança.",
  },
  {
    icon: Gavel,
    title: "Árbitro decide",
    text: "A decisão final é registrada on-chain e o caso é encerrado com trilha completa.",
  },
];

function HowItWorks() {
  return (
    <section className="border-t border-white/5 bg-ink-900/40">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="section-title text-center">Como funciona</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-slate-400">
          Um fluxo processual completo, do protocolo à sentença, em cinco passos.
        </p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step, i) => (
            <div key={step.title} className="card relative p-5">
              <span className="absolute right-4 top-4 font-display text-3xl text-white/5">
                {i + 1}
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-500/10 text-gold-400">
                <step.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-medium text-slate-100">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const benefits = [
  {
    icon: Fingerprint,
    title: "Integridade verificável",
    text: "Qualquer pessoa pode re-hashear um documento e conferir contra o registro on-chain. Prova adulterada não passa.",
  },
  {
    icon: Lock,
    title: "Privacidade por design",
    text: "Nenhum arquivo vai para a blockchain — somente hashes e metadados essenciais. O conteúdo permanece com as partes.",
  },
  {
    icon: Link2,
    title: "Trilha de auditoria completa",
    text: "Cada argumento, prova, parecer e decisão emite um evento imutável, formando a timeline pública do processo.",
  },
  {
    icon: Bot,
    title: "Triagem inteligente",
    text: "A IA organiza a disputa antes da decisão humana: resumo estruturado, forças e fraquezas e sugestão fundamentada.",
  },
];

function Benefits() {
  return (
    <section>
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="section-title text-center">Por que registrar disputas on-chain?</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {benefits.map((b) => (
            <div key={b.title} className="card flex gap-4 p-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-500/10 text-gold-400">
                <b.icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-medium text-slate-100">{b.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{b.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const flow = [
  { label: "Caso aberto", detail: "createCase() → evento CaseCreated", status: "Em instrução" },
  { label: "Argumentos e provas", detail: "submitArgument() / submitEvidence()", status: "Em instrução" },
  { label: "Parecer da IA ancorado", detail: "recordAIOpinion(hash)", status: "Aguardando decisão" },
  { label: "Decisão final", detail: "resolveCase() → evento CaseResolved", status: "Encerrado" },
];

function DisputeFlow() {
  return (
    <section className="border-t border-white/5 bg-ink-900/40">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="section-title text-center">O fluxo da disputa</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-slate-400">
          A máquina de estados do contrato garante que cada ação só acontece na fase certa.
        </p>
        <ol className="mx-auto mt-12 max-w-2xl space-y-0">
          {flow.map((step, i) => (
            <li key={step.label} className="relative flex gap-5 pb-10 last:pb-0">
              {i < flow.length - 1 ? (
                <span className="absolute left-[15px] top-8 h-full w-px bg-white/10" />
              ) : null}
              <span className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-500/40 bg-ink-900 font-mono text-xs text-gold-300">
                {i + 1}
              </span>
              <div className="card flex-1 px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium text-slate-100">{step.label}</p>
                  <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-xs text-slate-400">
                    {step.status}
                  </span>
                </div>
                <p className="mt-1 font-mono text-xs text-slate-500">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function BlockchainDemo() {
  return (
    <section>
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="section-title">Blockchain de verdade, sem arquivos on-chain</h2>
            <p className="mt-4 leading-relaxed text-slate-400">
              O contrato <span className="font-mono text-gold-300">Web3Courtroom.sol</span> nunca
              armazena documentos. Quando você registra uma prova, o app calcula o{" "}
              <span className="font-mono text-slate-300">keccak256</span> do arquivo localmente, no
              seu navegador, e grava apenas os 32 bytes do hash — junto com autor, nome e timestamp.
            </p>
            <p className="mt-3 leading-relaxed text-slate-400">
              Isso mantém o custo de gas baixo, preserva a privacidade do conteúdo e ainda permite
              que qualquer pessoa prove, para sempre, que aquele documento existia naquela forma
              naquele momento.
            </p>
            <Link href="/verify" className="btn-secondary mt-6 text-sm">
              Testar o verificador de hash <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="card overflow-hidden">
            <div className="border-b border-white/5 bg-ink-850 px-4 py-2.5 font-mono text-xs text-slate-500">
              Web3Courtroom.sol — registro de prova
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-slate-300">
              <code>{`struct Evidence {
    address submittedBy;
    string  name;
    bytes32 contentHash; // keccak256 do arquivo
    uint64  timestamp;
}

event EvidenceSubmitted(
    uint256 indexed caseId,
    address indexed submittedBy,
    uint256 evidenceIndex,
    bytes32 contentHash,
    string  name,
    string  description
);`}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}

function Disclaimer() {
  return (
    <section className="border-t border-white/5 bg-ink-900/40">
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-verdict-amber/10 text-verdict-amber">
          <ShieldAlert className="h-5 w-5" />
        </span>
        <h2 className="section-title mt-4">Disclaimer jurídico</h2>
        <p className="mt-4 text-sm leading-relaxed text-slate-400">
          O Web3 Courtroom é uma demonstração educacional e tecnológica de como blockchain e IA
          podem apoiar a resolução de disputas. Ele <strong>não é</strong> uma plataforma oficial de
          Justiça, <strong>não</strong> realiza arbitragem nos termos da Lei nº 9.307/96,{" "}
          <strong>não</strong> presta aconselhamento jurídico e suas decisões{" "}
          <strong>não têm validade legal</strong>. Para disputas reais, procure um advogado, uma
          câmara de arbitragem credenciada ou o Poder Judiciário.
        </p>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="relative overflow-hidden border-t border-white/5">
      <div className="absolute inset-0 bg-hero-grid bg-[size:48px_48px]" />
      <div className="relative mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <h2 className="font-display text-3xl text-slate-100">
          Pronto para levar sua disputa <span className="text-gold-400">on-chain</span>?
        </h2>
        <Link href="/app" className="btn-primary mt-8 inline-flex text-base shadow-glow">
          Abrir o app <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
