# ⚖️ Web3 Courtroom

**Plataforma experimental de resolução de disputas digitais com registro de provas em blockchain e análise inicial por IA.**

Duas partes abrem um caso, apresentam argumentos, ancoram os hashes de suas provas on-chain, recebem um parecer preliminar gerado por IA e, ao final, um árbitro registra a decisão de forma pública e verificável — um "tribunal digital" em versão MVP, unindo **Direito + IA + Blockchain**.

> 🎓 **Projeto educacional de portfólio.** Não é uma plataforma oficial de Justiça, não realiza arbitragem nos termos da lei e suas decisões não têm validade legal. Veja o [Disclaimer](#%EF%B8%8F-disclaimer-jurídico).

---

## 📌 O problema que ele demonstra

Disputas digitais (freelas, entregas digitais, compra e venda P2P, NFTs) sofrem de três dores:

1. **Provas frágeis** — prints e arquivos podem ser adulterados e não há como demonstrar que existiam em determinada data;
2. **Processo opaco** — cada parte guarda sua própria versão do histórico;
3. **Triagem cara** — organizar fatos, argumentos e provas antes de qualquer decisão consome tempo de gente qualificada.

O Web3 Courtroom demonstra uma resposta técnica para cada uma:

| Dor | Resposta | Onde |
|---|---|---|
| Provas frágeis | Hash keccak256 do conteúdo ancorado on-chain (o arquivo nunca sai do dispositivo) | `Web3Courtroom.sol` + `src/lib/hash.ts` |
| Processo opaco | Máquina de estados + eventos imutáveis formam a timeline pública do caso | `Web3Courtroom.sol` (events) |
| Triagem cara | Parecer estruturado por IA (resumo, forças/fraquezas, sugestão, confiança) com hash ancorado | `src/lib/ai/` |

## ✨ Funcionalidades

- 🔗 **Conexão de carteira** (RainbowKit + wagmi + viem)
- 📄 **Criação de disputa** com título, descrição, reclamado, categoria, valor em disputa e árbitro opcional
- 🗂️ **Dashboard** com casos abertos por você e contra você, status e número do caso
- ⚖️ **Página do caso** com partes, timeline, argumentos, provas, parecer da IA e decisão final
- 💬 **Argumentos** — hash gravado em storage, texto completo emitido em evento (economia de gas)
- 🧾 **Provas por hash** — keccak256 de arquivo ou texto calculado no navegador; só o hash vai on-chain
- 🤖 **Parecer da IA** — mock plugável no MVP, com interface pronta para Claude/OpenAI e hash ancorado on-chain
- 🔨 **Decisão final** — registrada pelo árbitro com resultado, justificativa e hash; encerra o caso
- 🔍 **Verificador de prova** — re-hasheia qualquer arquivo/texto e compara com o hash on-chain
- 🧪 **Modo demonstração** — casos mockados realistas para navegar sem deploy (claramente sinalizados)

## 🏗️ Arquitetura

```
Web3-Courtroom/
├── contracts/                    # Workspace Hardhat
│   ├── contracts/
│   │   └── Web3Courtroom.sol     # Contrato principal (registro de disputas)
│   ├── scripts/
│   │   ├── deploy.ts             # Deploy + grava endereço em deployments/
│   │   └── export-abi.ts         # Sincroniza a ABI com o frontend
│   ├── test/
│   │   └── Web3Courtroom.test.ts # 29 testes (fluxo + permissões + status)
│   └── hardhat.config.ts
│
└── web/                          # Workspace Next.js (App Router)
    └── src/
        ├── app/                  # Páginas: landing, /app (dashboard), /app/new,
        │                         # /app/cases/[id], /verify, /about, /api/analyze
        ├── components/           # UI (cards, timeline, badges) + módulos de caso
        ├── hooks/                # useMyCases, useCaseDetail, useCaseActions
        └── lib/
            ├── contract/         # ABI gerada + config + mappers
            ├── ai/               # AIProvider (mock + esqueleto Claude) + tipos
            ├── mock/             # ⚠️ dados mockados do modo demo
            ├── hash.ts           # keccak256 de arquivo/texto/JSON no browser
            └── timeline.ts       # deriva a timeline dos registros on-chain
```

### O smart contract

`Web3Courtroom.sol` funciona como o **cartório do processo**:

- **Enums** — `Status` (Open → AwaitingRuling → Resolved/Cancelled), `Ruling`, `Category`
- **Structs** — `Case`, `Evidence`, `Argument`
- **Modifiers** — `onlyParty`, `onlyArbitrator`, `onlyOwner`, `caseExists`, `inStatus`
- **Eventos** — `CaseCreated`, `ArgumentSubmitted`, `EvidenceSubmitted`, `AIOpinionRecorded`, `CaseResolved`, `CaseCancelled`
- **Custom errors** em vez de strings de revert (mais barato em gas)
- **Papel de árbitro** — um árbitro padrão é definido no deploy; cada caso pode indicar um árbitro próprio (que não pode ser parte)

**Decisões de custo de gas:**

- Nenhum arquivo on-chain — provas viram `bytes32` (keccak256);
- O texto do argumento é emitido **apenas no evento** (`ArgumentSubmitted`) — o storage guarda só o hash, e o contrato valida `keccak256(content) == contentHash` para manter a integridade;
- Strings em storage (título, nome de prova, resumo da decisão) têm limite de tamanho;
- Timestamps em `uint64`.

### O módulo de IA

```
src/lib/ai/
├── types.ts          # AIOpinion (parecer estruturado) + interface AIProvider
├── mockProvider.ts   # Provider heurístico usado no MVP (determinístico)
├── claudeProvider.ts # Provider real: chama /api/analyze (chave fica no servidor)
└── index.ts          # Troca de provider em UMA linha
```

O parecer contém: **resumo da disputa, principais argumentos de cada parte, pontos fortes/fracos, sugestão de decisão, nível de confiança e disclaimer obrigatório**. O JSON do parecer fica off-chain (localStorage no MVP; IPFS/backend em produção) e seu **hash keccak256 é ancorado no contrato** via `recordAIOpinion` — a página do caso re-hasheia e mostra o selo de integridade.

Para ligar a IA real: defina `ANTHROPIC_API_KEY` em `web/.env.local` e troque `mockProvider` por `claudeProvider` em `src/lib/ai/index.ts`. A rota `/api/analyze` já está implementada.

### Fluxo principal do usuário

```
conectar carteira → criar disputa → registrar provas (hash) → outra parte responde
       → árbitro gera parecer IA (hash ancorado, instrução encerra)
       → árbitro registra decisão final → caso encerrado → timeline pública
```

## 🧰 Stack

| Camada | Tecnologia |
|---|---|
| Smart contract | Solidity 0.8.24, Hardhat, TypeChain, solc via npm (funciona offline) |
| Testes | Hardhat + Chai + fixtures (`loadFixture`) — 29 testes |
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Web3 | wagmi v2, viem v2, RainbowKit v2 |
| Dados | TanStack Query (reads on-chain + logs de eventos) |
| IA | Interface `AIProvider` — mock no MVP, rota `/api/analyze` pronta para Anthropic |

## 🚀 Como rodar localmente

Pré-requisitos: Node.js 20+.

```bash
git clone https://github.com/LucasVital08/Web3-Courtroom.git
cd Web3-Courtroom
npm run install:all
```

### Opção A — Modo demonstração (sem blockchain, 30 segundos)

```bash
cp web/.env.example web/.env.local   # DEMO_MODE já vem ligado
npm run web:dev                      # http://localhost:3000
```

Você navega por toda a interface com casos mockados realistas (o banner amarelo indica o modo).

### Opção B — Ponta a ponta com blockchain local

```bash
# Terminal 1 — nó local
npm run contracts:node

# Terminal 2 — deploy (endereço é gravado em contracts/deployments/localhost.json)
npm run contracts:deploy:localhost

# Configure o frontend
cp web/.env.example web/.env.local
# edite web/.env.local:
#   NEXT_PUBLIC_DEMO_MODE=false
#   NEXT_PUBLIC_CHAIN=hardhat
#   NEXT_PUBLIC_COURTROOM_ADDRESS=<endereço do deploy>

npm run web:dev
```

Importe as contas de teste do Hardhat no MetaMask (chain id `31337`) e simule as três pontas: reclamante, reclamado e árbitro (por padrão, o deployer é o árbitro — use `ARBITRATOR_ADDRESS` para mudar).

### Compilar e testar o contrato

```bash
npm run contracts:compile
npm run contracts:test        # 29 testes passando
```

### Deploy em testnet (Sepolia)

```bash
cp contracts/.env.example contracts/.env
# preencha SEPOLIA_RPC_URL, DEPLOYER_PRIVATE_KEY (carteira de teste!) e ARBITRATOR_ADDRESS

npm run contracts:deploy:sepolia
# depois aponte o frontend:
#   NEXT_PUBLIC_CHAIN=sepolia
#   NEXT_PUBLIC_COURTROOM_ADDRESS=<endereço>
```

## 🖥️ Telas

| Página | Rota | O que mostra |
|---|---|---|
| Landing | `/` | Hero, como funciona, benefícios, fluxo da disputa, demo do registro por hash, disclaimer |
| Dashboard | `/app` | "Casos que abri" e "Casos contra mim", com status e número do caso |
| Nova disputa | `/app/new` | Formulário com validação de endereços e valor em ETH |
| Caso | `/app/cases/[id]` | Partes, decisão, argumentos (thread), provas, parecer da IA, timeline e ações por papel |
| Verificar prova | `/verify` | Re-hash local de arquivo/texto e comparação com hash on-chain |
| Sobre | `/about` | Contexto do projeto e disclaimer completo |

### Landing page
![Landing page](docs/screenshots/landing.png)

### Dashboard (modo demonstração)
![Dashboard](docs/screenshots/dashboard.png)

### Página do caso — decisão, argumentos, provas, parecer da IA e timeline
![Detalhes do caso](docs/screenshots/case-resolved.png)

### Nova disputa e verificador de provas
| Nova disputa | Verificar prova |
|---|---|
| ![Nova disputa](docs/screenshots/new-case.png) | ![Verificar prova](docs/screenshots/verify.png) |

## 🗺️ Próximos passos

- [ ] Depósito em escrow do valor em disputa, liberado pela decisão
- [ ] Parecer da IA em IPFS (hoje: localStorage) e argumentos longos via IPFS CID
- [ ] Painel de arbitragem multi-árbitro (votação 2 de 3)
- [ ] Notificações (evento `CaseCreated` → e-mail/push para o reclamado)
- [ ] Indexação com The Graph para dashboards públicos
- [ ] Prazos processuais on-chain (revelia automática após deadline)
- [ ] Integração Claude/OpenAI ativada por padrão com cache de pareceres

## ⚠️ Disclaimer jurídico

Este projeto é uma **demonstração educacional e tecnológica**. O Web3 Courtroom:

- **não é** uma plataforma oficial de Justiça e não integra o Poder Judiciário;
- **não** realiza arbitragem nos termos da Lei nº 9.307/96 (Brasil) ou equivalente;
- **não** presta aconselhamento jurídico — o parecer da IA é um exercício técnico e pode conter erros;
- registra decisões **sem validade legal**.

Para disputas reais, procure um advogado, uma câmara de arbitragem credenciada ou o Poder Judiciário.

## 💼 Por que este projeto é relevante para um portfólio Web3

Ele demonstra, num único produto coeso e navegável:

- **Solidity idiomático** — máquina de estados, modifiers, custom errors, eventos, NatSpec e trade-offs conscientes de gas (hash em storage, texto em evento);
- **Padrão "commit de integridade"** — o caso de uso mais sólido de blockchain fora de DeFi: ancorar hashes de documentos com autor e timestamp;
- **Testes de contrato de verdade** — fluxo feliz, permissões, transições de status inválidas e validação hash/conteúdo;
- **Frontend Web3 moderno** — wagmi/viem/RainbowKit, leitura de storage + logs de eventos, escrita com aguardo de recibo e invalidação de cache;
- **Arquitetura preparada para evoluir** — provider de IA plugável, ABI gerada por script, modo demo isolado dos caminhos reais;
- **Sensibilidade de produto** — UX por papel (parte × árbitro), disclaimers jurídicos no lugar certo e design de "SaaS jurídico" consistente.

---

Feito com Solidity, Next.js e uma pitada de devido processo legal. ⚖️
