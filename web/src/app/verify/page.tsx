"use client";

import { FileSearch, Fingerprint } from "lucide-react";
import { useState } from "react";
import { DemoBanner } from "@/components/DemoBanner";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { Alert } from "@/components/ui/Alert";
import { hashFile, hashText, isValidHash } from "@/lib/hash";
import type { Hash32 } from "@/lib/types";

/**
 * Standalone integrity checker: re-hash a file or text locally and compare
 * with a hash anchored on-chain. Nothing is uploaded anywhere.
 */
export default function VerifyPage() {
  const [mode, setMode] = useState<"file" | "text">("file");
  const [computedHash, setComputedHash] = useState<Hash32 | null>(null);
  const [sourceLabel, setSourceLabel] = useState<string>("");
  const [expectedHash, setExpectedHash] = useState("");
  const [text, setText] = useState("");

  const expectedValid = isValidHash(expectedHash.trim());
  const match =
    computedHash && expectedValid
      ? computedHash.toLowerCase() === expectedHash.trim().toLowerCase()
      : null;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <DemoBanner />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-500/10 text-gold-400">
            <Fingerprint className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-3xl text-slate-100">Verificar prova</h1>
            <p className="text-sm text-slate-400">
              Recalcule o keccak256 de um arquivo ou texto e compare com o hash registrado on-chain.
            </p>
          </div>
        </div>

        <div className="card mt-8 space-y-5 p-6">
          <div className="flex gap-2 text-sm">
            {(["file", "text"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setComputedHash(null);
                  setSourceLabel("");
                }}
                className={`rounded-lg px-4 py-2 transition ${
                  mode === m
                    ? "bg-gold-500/15 text-gold-300"
                    : "bg-white/5 text-slate-400 hover:text-slate-200"
                }`}
              >
                {m === "file" ? "Arquivo" : "Texto"}
              </button>
            ))}
          </div>

          {mode === "file" ? (
            <label className="block cursor-pointer rounded-xl border border-dashed border-white/15 bg-ink-850/60 px-4 py-10 text-center text-sm text-slate-400 transition hover:border-gold-500/40">
              <input
                type="file"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setSourceLabel(file.name);
                  setComputedHash(await hashFile(file));
                }}
              />
              <FileSearch className="mx-auto mb-2 h-6 w-6" />
              {sourceLabel
                ? `Selecionado: ${sourceLabel}`
                : "Escolha um arquivo — o hash é calculado no seu navegador, nada é enviado"}
            </label>
          ) : (
            <textarea
              className="input min-h-32 resize-y"
              placeholder="Cole aqui o conteúdo exato registrado como prova ou argumento"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setComputedHash(e.target.value ? hashText(e.target.value) : null);
                setSourceLabel("texto informado");
              }}
            />
          )}

          {computedHash ? (
            <div className="rounded-xl bg-ink-850 p-4">
              <p className="text-xs uppercase tracking-wider text-slate-500">
                keccak256 de {sourceLabel}
              </p>
              <p className="mt-1 break-all font-mono text-sm text-gold-300">{computedHash}</p>
            </div>
          ) : null}

          <div>
            <label className="label" htmlFor="expected">Hash registrado on-chain (opcional)</label>
            <input
              id="expected"
              className="input font-mono text-sm"
              placeholder="0x… (32 bytes)"
              value={expectedHash}
              onChange={(e) => setExpectedHash(e.target.value)}
            />
          </div>

          {expectedHash.trim() && !expectedValid ? (
            <Alert variant="warning">Formato inválido: o hash deve ser 0x + 64 caracteres hexadecimais.</Alert>
          ) : null}
          {match === true ? (
            <Alert variant="success">
              <strong>Integridade confirmada.</strong> O conteúdo corresponde exatamente ao hash
              ancorado on-chain — nenhum byte foi alterado.
            </Alert>
          ) : null}
          {match === false ? (
            <Alert variant="error">
              <strong>Divergência detectada.</strong> O conteúdo não corresponde ao hash informado —
              o documento foi alterado ou não é o original.
            </Alert>
          ) : null}
        </div>
      </main>
      <Footer />
    </div>
  );
}
