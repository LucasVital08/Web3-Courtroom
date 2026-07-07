"use client";

import { Bot, FileUp, Gavel, Loader2, MessageSquarePlus, XCircle } from "lucide-react";
import { useState } from "react";
import { Alert } from "@/components/ui/Alert";
import type { CaseDetail } from "@/hooks/useCaseDetail";
import { useCaseActions } from "@/hooks/useCaseActions";
import { aiProvider } from "@/lib/ai";
import { saveOpinion } from "@/lib/ai/opinionStore";
import { hashFile, hashJson, hashText, isValidHash } from "@/lib/hash";
import {
  CaseStatus,
  RULING_LABELS,
  Ruling,
  type Address,
  type Hash32,
} from "@/lib/types";

interface ActionsPanelProps {
  detail: CaseDetail;
  viewer?: Address;
  onChanged: () => void;
}

/**
 * Role- and status-aware actions. Anything the current status/role does not
 * allow is simply not rendered — and the contract enforces the same rules
 * with reverts, so the UI is a convenience, not the security boundary.
 */
export function ActionsPanel({ detail, viewer, onChanged }: ActionsPanelProps) {
  const { disputeCase: c } = detail;
  const actions = useCaseActions();

  const isPlaintiff = viewer === c.plaintiff;
  const isDefendant = viewer === c.defendant;
  const isParty = isPlaintiff || isDefendant;
  const isArbitrator = viewer === c.arbitrator;
  const isOpen = c.status === CaseStatus.Open;
  const awaitingRuling = c.status === CaseStatus.AwaitingRuling;

  if (!viewer) {
    return <Alert variant="info">Conecte sua carteira para interagir com este caso.</Alert>;
  }
  if (!isParty && !isArbitrator) {
    return (
      <Alert variant="info">
        Você não é parte nem árbitro deste caso — os registros são públicos, mas somente os
        envolvidos podem agir.
      </Alert>
    );
  }
  if (c.status === CaseStatus.Resolved || c.status === CaseStatus.Cancelled) {
    return <Alert variant="info">Caso encerrado — nenhuma ação disponível.</Alert>;
  }

  return (
    <div className="space-y-4">
      {actions.error ? <Alert variant="warning">{actions.error}</Alert> : null}
      {actions.txHash ? (
        <Alert variant="success">
          Transação confirmada: <span className="font-mono text-xs">{actions.txHash}</span>
        </Alert>
      ) : null}

      {isParty && isOpen ? (
        <>
          <ArgumentForm
            disabled={actions.isPending}
            onSubmit={async (content) => {
              await actions.submitArgument(c.id, content);
              onChanged();
            }}
          />
          <EvidenceForm
            disabled={actions.isPending}
            onSubmit={async (name, description, contentHash) => {
              await actions.submitEvidence(c.id, name, description, contentHash);
              onChanged();
            }}
          />
        </>
      ) : null}

      {isArbitrator && isOpen ? (
        <AIAnalysisAction
          detail={detail}
          disabled={actions.isPending}
          onAnchor={async (opinionHash) => {
            await actions.recordAIOpinion(c.id, opinionHash);
            onChanged();
          }}
        />
      ) : null}

      {isArbitrator && (isOpen || awaitingRuling) ? (
        <DecisionForm
          disabled={actions.isPending}
          onSubmit={async (ruling, summary) => {
            // decisionHash anchors the full decision text; the summary is the
            // full document in this MVP.
            await actions.resolveCase(c.id, ruling, summary, hashText(summary));
            onChanged();
          }}
        />
      ) : null}

      {isPlaintiff && isOpen ? (
        <button
          type="button"
          disabled={actions.isPending}
          onClick={async () => {
            await actions.cancelCase(c.id);
            onChanged();
          }}
          className="btn-secondary w-full text-sm text-slate-400"
        >
          <XCircle className="h-4 w-4" /> Cancelar caso (antes da participação do reclamado)
        </button>
      ) : null}

      {actions.isPending ? (
        <p className="flex items-center gap-2 text-sm text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin" /> Aguardando confirmação da transação…
        </p>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Argument
// ---------------------------------------------------------------------------

function ArgumentForm({
  disabled,
  onSubmit,
}: {
  disabled: boolean;
  onSubmit: (content: string) => Promise<void>;
}) {
  const [content, setContent] = useState("");

  return (
    <form
      className="card space-y-3 p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!content.trim()) return;
        await onSubmit(content.trim());
        setContent("");
      }}
    >
      <h4 className="flex items-center gap-2 font-medium text-slate-200">
        <MessageSquarePlus className="h-4 w-4 text-gold-400" /> Enviar argumento
      </h4>
      <textarea
        className="input min-h-24 resize-y"
        placeholder="Apresente sua versão dos fatos. O texto será emitido em evento e o hash keccak256 ficará gravado no contrato."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        maxLength={4000}
      />
      {content.trim() ? (
        <p className="break-all font-mono text-xs text-slate-500">
          keccak256: {hashText(content.trim())}
        </p>
      ) : null}
      <button type="submit" className="btn-primary text-sm" disabled={disabled || !content.trim()}>
        Registrar argumento on-chain
      </button>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Evidence
// ---------------------------------------------------------------------------

function EvidenceForm({
  disabled,
  onSubmit,
}: {
  disabled: boolean;
  onSubmit: (name: string, description: string, contentHash: Hash32) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [mode, setMode] = useState<"file" | "text">("file");
  const [textContent, setTextContent] = useState("");
  const [fileHash, setFileHash] = useState<Hash32 | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const contentHash = mode === "file" ? fileHash : textContent.trim() ? hashText(textContent.trim()) : null;

  return (
    <form
      className="card space-y-3 p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!name.trim() || !contentHash || !isValidHash(contentHash)) return;
        await onSubmit(name.trim(), description.trim(), contentHash);
        setName("");
        setDescription("");
        setTextContent("");
        setFileHash(null);
        setFileName(null);
      }}
    >
      <h4 className="flex items-center gap-2 font-medium text-slate-200">
        <FileUp className="h-4 w-4 text-gold-400" /> Registrar prova
      </h4>
      <p className="text-xs leading-relaxed text-slate-500">
        O arquivo nunca sai do seu dispositivo: apenas o hash keccak256 do conteúdo é registrado no
        contrato, junto com nome e autor.
      </p>

      <input
        className="input"
        placeholder="Nome da prova (ex.: Contrato assinado.pdf)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={120}
      />
      <input
        className="input"
        placeholder="Descrição breve (emitida em evento)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        maxLength={300}
      />

      <div className="flex gap-2 text-xs">
        {(["file", "text"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-lg px-3 py-1.5 transition ${
              mode === m ? "bg-gold-500/15 text-gold-300" : "bg-white/5 text-slate-400 hover:text-slate-200"
            }`}
          >
            {m === "file" ? "Arquivo" : "Conteúdo em texto"}
          </button>
        ))}
      </div>

      {mode === "file" ? (
        <label className="block cursor-pointer rounded-xl border border-dashed border-white/15 bg-ink-850/60 px-4 py-6 text-center text-sm text-slate-400 transition hover:border-gold-500/40">
          <input
            type="file"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setFileName(file.name);
              setFileHash(await hashFile(file));
            }}
          />
          {fileName ? `Selecionado: ${fileName}` : "Clique para escolher um arquivo (hash gerado localmente)"}
        </label>
      ) : (
        <textarea
          className="input min-h-20 resize-y"
          placeholder="Cole aqui o conteúdo (mensagem, cláusula, JSON...)"
          value={textContent}
          onChange={(e) => setTextContent(e.target.value)}
        />
      )}

      {contentHash ? (
        <p className="break-all font-mono text-xs text-slate-500">keccak256: {contentHash}</p>
      ) : null}

      <button
        type="submit"
        className="btn-primary text-sm"
        disabled={disabled || !name.trim() || !contentHash}
      >
        Ancorar hash da prova on-chain
      </button>
    </form>
  );
}

// ---------------------------------------------------------------------------
// AI analysis (arbitrator)
// ---------------------------------------------------------------------------

function AIAnalysisAction({
  detail,
  disabled,
  onAnchor,
}: {
  detail: CaseDetail;
  disabled: boolean;
  onAnchor: (opinionHash: Hash32) => Promise<void>;
}) {
  const [analyzing, setAnalyzing] = useState(false);

  return (
    <div className="card space-y-3 p-4">
      <h4 className="flex items-center gap-2 font-medium text-slate-200">
        <Bot className="h-4 w-4 text-violet-300" /> Análise por IA
      </h4>
      <p className="text-xs leading-relaxed text-slate-500">
        Gera o parecer preliminar a partir dos argumentos e provas registrados, salva o documento
        off-chain e ancora o hash no contrato — encerrando a fase de instrução.
      </p>
      <button
        type="button"
        className="btn-secondary w-full text-sm"
        disabled={disabled || analyzing}
        onClick={async () => {
          setAnalyzing(true);
          try {
            const opinion = await aiProvider.analyze({
              disputeCase: detail.disputeCase,
              args: detail.args,
              evidence: detail.evidence,
            });
            saveOpinion(opinion);
            await onAnchor(hashJson(opinion));
          } finally {
            setAnalyzing(false);
          }
        }}
      >
        {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bot className="h-4 w-4" />}
        {analyzing ? "Analisando o caso…" : "Gerar parecer e ancorar hash"}
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Final decision (arbitrator)
// ---------------------------------------------------------------------------

const RULING_OPTIONS = [
  Ruling.PlaintiffWins,
  Ruling.DefendantWins,
  Ruling.Split,
  Ruling.Dismissed,
] as const;

function DecisionForm({
  disabled,
  onSubmit,
}: {
  disabled: boolean;
  onSubmit: (ruling: Ruling, summary: string) => Promise<void>;
}) {
  const [ruling, setRuling] = useState<Ruling>(Ruling.PlaintiffWins);
  const [summary, setSummary] = useState("");

  return (
    <form
      className="card space-y-3 border-gold-500/20 p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!summary.trim()) return;
        await onSubmit(ruling, summary.trim());
      }}
    >
      <h4 className="flex items-center gap-2 font-medium text-slate-200">
        <Gavel className="h-4 w-4 text-gold-400" /> Registrar decisão final
      </h4>
      <select
        className="input"
        value={ruling}
        onChange={(e) => setRuling(Number(e.target.value) as Ruling)}
      >
        {RULING_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {RULING_LABELS[option]}
          </option>
        ))}
      </select>
      <textarea
        className="input min-h-24 resize-y"
        placeholder="Justificativa resumida da decisão (ficará pública on-chain)"
        value={summary}
        onChange={(e) => setSummary(e.target.value)}
        maxLength={1000}
      />
      <button type="submit" className="btn-primary w-full text-sm" disabled={disabled || !summary.trim()}>
        Encerrar caso com esta decisão
      </button>
    </form>
  );
}
