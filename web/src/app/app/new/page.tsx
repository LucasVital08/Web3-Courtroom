"use client";

import { Loader2, ScrollText } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { isAddress, parseEther } from "viem";
import { Alert } from "@/components/ui/Alert";
import { useCaseActions } from "@/hooks/useCaseActions";
import { isDemoMode } from "@/lib/contract/config";
import { CATEGORY_LABELS, Category, type Address } from "@/lib/types";

const categories = Object.entries(CATEGORY_LABELS) as unknown as [string, string][];

export default function NewCasePage() {
  const router = useRouter();
  const actions = useCaseActions();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [defendant, setDefendant] = useState("");
  const [category, setCategory] = useState<Category>(Category.Service);
  const [amount, setAmount] = useState("");
  const [arbitrator, setArbitrator] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!isAddress(defendant)) {
      setValidationError("Endereço da outra parte inválido.");
      return;
    }
    if (arbitrator && !isAddress(arbitrator)) {
      setValidationError("Endereço do árbitro inválido.");
      return;
    }
    let amountWei = 0n;
    if (amount.trim()) {
      try {
        amountWei = parseEther(amount.trim());
      } catch {
        setValidationError("Valor em disputa inválido — use um número em ETH, ex.: 0.5");
        return;
      }
    }

    const txHash = await actions.createCase({
      title: title.trim(),
      description: description.trim(),
      defendant: defendant as Address,
      category,
      amountInDispute: amountWei,
      customArbitrator: arbitrator ? (arbitrator as Address) : undefined,
    });
    if (txHash) router.push("/app");
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-500/10 text-gold-400">
          <ScrollText className="h-5 w-5" />
        </span>
        <div>
          <h1 className="font-display text-3xl text-slate-100">Nova disputa</h1>
          <p className="text-sm text-slate-400">
            O caso é criado no contrato e a outra parte poderá responder com o endereço dela.
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="card mt-8 space-y-5 p-6">
        {isDemoMode ? (
          <Alert variant="info">
            Modo demonstração: o formulário funciona, mas a criação on-chain está desabilitada até o
            contrato ser configurado.
          </Alert>
        ) : null}

        <div>
          <label className="label" htmlFor="title">Título do caso</label>
          <input
            id="title"
            className="input"
            placeholder="Ex.: Site institucional pago e não entregue"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
            required
          />
        </div>

        <div>
          <label className="label" htmlFor="description">Descrição do problema</label>
          <textarea
            id="description"
            className="input min-h-32 resize-y"
            placeholder="Descreva os fatos de forma objetiva: o que foi combinado, o que aconteceu e o que você pede."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={2000}
            required
          />
          <p className="mt-1 text-right text-xs text-slate-500">{description.length}/2000</p>
        </div>

        <div>
          <label className="label" htmlFor="defendant">Endereço da outra parte (reclamado)</label>
          <input
            id="defendant"
            className="input font-mono text-sm"
            placeholder="0x…"
            value={defendant}
            onChange={(e) => setDefendant(e.target.value)}
            required
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="category">Categoria</label>
            <select
              id="category"
              className="input"
              value={category}
              onChange={(e) => setCategory(Number(e.target.value) as Category)}
            >
              {categories.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="amount">Valor em disputa (ETH, opcional)</label>
            <input
              id="amount"
              className="input"
              placeholder="Ex.: 0.5"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="arbitrator">
            Árbitro personalizado (opcional)
          </label>
          <input
            id="arbitrator"
            className="input font-mono text-sm"
            placeholder="Vazio = árbitro padrão da plataforma"
            value={arbitrator}
            onChange={(e) => setArbitrator(e.target.value)}
          />
          <p className="mt-1 text-xs text-slate-500">
            O árbitro não pode ser você nem a outra parte — o contrato rejeita.
          </p>
        </div>

        {validationError ? <Alert variant="error">{validationError}</Alert> : null}
        {actions.error ? <Alert variant="warning">{actions.error}</Alert> : null}

        <button type="submit" className="btn-primary w-full" disabled={actions.isPending}>
          {actions.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {actions.isPending ? "Enviando transação…" : "Protocolar disputa on-chain"}
        </button>
      </form>
    </div>
  );
}
