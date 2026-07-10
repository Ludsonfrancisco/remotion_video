# Documentação e Roteiro: Vídeo Motion (Dmais Portal)

Este documento registra todo o escopo, script e progresso do desenvolvimento do vídeo institucional (motion graphics) do Dmais Portal construído com **Remotion**. Isso servirá como nosso "Save Point" (Ponto de Restauração) para continuarmos a produção do vídeo e versionar o progresso.

## 📌 Como Rodar o Projeto

1. Abra o terminal na pasta `remotion_video`
2. Instale as dependências (se for a primeira vez): `npm install`
3. Rode o servidor de pré-visualização: `npm start`
4. Acesse no navegador: `http://localhost:3000`

---

## 🎬 Roteiro e Estrutura das Cenas

A estratégia narrativa adotada segue o formato **"Macro para o Micro"**, começando pela entrada triunfal no sistema e descendo para os módulos de maior impacto.

### ✅ Cena 1: Acesso & O Centro de Comando (Concluída)
**Status:** 100% Aprovado e Implementado (`Cena1.tsx`)
**Duração:** ~10 segundos (300 frames)

*   **Ação Visual:** Simulação rápida de um login real (`admin@dmais.com.br` digitado).
*   **Abertura do Dashboard:** O painel "home" expande na tela. O relógio funciona em tempo real (animação frame-a-frame).
*   **Movimento de Câmera:** Zoom e Pan contínuos em direção ao nome "Olá, Rafaela" e ao painel de gestão.
*   **Copy de Alto Impacto (Regra dos 2 Segundos):** Aos 2 segundos o fundo desfoca levemente e surge um *Glassmorphism Card* Premium (estilo Apple) detalhando os níveis de acesso:
    *   *Autenticação Nível 1: Acesso Total*
    *   ❯ Inteligência Financeira e Projeções
    *   ❯ Gestão de Performance Técnica
    *   ❯ Monitoramento Analítico de SLA
    *   ❯ Rastreabilidade Global de Estoque
    *   ❯ Automação de Relatórios Estratégicos

### ✅ Cena 2: Inteligência Financeira + Meta Diária (Reconstruída)
**Status:** 100% Reescrita (`Cena2.tsx`)
**Duração:** ~11,3 segundos (340 frames)

*   **Estrutura em 4 atos**, baseada nos prints reais `financeiro.png` e `meta-diaria.png`:
*   **ATO 1 — O Gatilho (0→83f):** Resumo financeiro. Destaque "Atenção": faltam R$ 70.645,20 para a meta. Contadores sobem (Realizado R$ 309.354,80 / Projeção R$ 331.224,90 / Hoje R$ 4.443,70 / 87%). **A câmera viaja junto com o cursor** (pan + zoom) em direção à aba **"Produção"** (40→83f).
*   **CLIQUE (83f):** Cursor pousa em "Produção" com efeito ripple + mergulho de câmera.
*   **ATO 3 — A Resposta (100→244f):** Revela a **Meta Diária aspiracional**. Headline: *"Cada dia te aproxima da conquista."* Três cards entram **um de cada vez** (cada número só conta quando o card pousa), visualmente diferenciados (tamanho + cor + anel de peso 100/50/20):
    *   ☀️ **Dia Útil (100%)** — R$ 15.322,58 — *"O dia de virar o jogo."* (laranja, hero)
    *   ⚡ **Sábado (50%)** — R$ 7.661,29 — *"Meio caminho, mesma direção."* (âmbar)
    *   🌙 **Dom/Feriado (20%)** — R$ 3.064,52 — *"Mesmo no descanso, a meta avança."* (violeta)
    *   KPIs: R$/Dia Útil Equipe R$ 14.731,18 · Técnicos 21 · Ticket R$ 75,57 · Progresso 81,4%
*   **ATO 4 — DESFOQUE + FRASE FINAL (244→340f):** Um desfoque sobe por cima da Meta Diária e revela a frase-mestre: *"Nenhum dia é desperdiçado. Nenhum esforço é ignorado. É assim que grandes metas são conquistadas."*
*   **Regra de valores:** nenhum número repetido na mesma tela (onde os dados reais se igualam, o tratamento é diferente).
*   **Câmera:** viaja com o cursor (40→83) → mergulha no clique (105, scale 1.22) → **puxa de volta a ~1.0** (145) para revelar o Ato 3 inteiro sem cortar.

### ✅ Cena 3: O Peso da Excelência (Case de Sucesso)
**Status:** 100% Implementado (`Cena3.tsx`)
**Duração:** ~19,2 segundos (575 frames)
**Inspiração:** prints reais + portal `dmais_portal` (página técnicos, seção "Equipe técnica"). Imagens de retrato copiadas de `dmais_portal/static/img/avatar_cards/` → `public/img/card-{tier}.png`.

*   **Conceito:** case de sucesso em 4 takes, transicionando da Cena 2.
*   **TAKE 1 — ABERTURA (0→175f):** Inicia na **MESMA página da Cena 2** (nav principal alinhada + sub-tabs + filtros + bloco "Atenção/projeção 87%"). Cursor viaja até **"Técnicos"** (nav alinhada, sem distorção), clica (ripple) → dashboard desfoca e sobe a copy que **segura ~3,5s** (ponto de troca de trilha):
    *   *"Avaliar gente não é achismo. É método — número por número, sem preferência, sem exceção."*
*   **TAKE 2 — EQUIPE (175→300f):** **Esquerda:** KPIs (28 técnicos · SLA 98,4% · 524 OS · ticket R$ 75,57). **Direita:** grid de **cards autênticos do portal** (`.tcard`) — borda com gradiente do tier, núcleo tingido, nota 38px, label do tier, retrato pastel por nível, chips de estoque/code + status dot. Nomes fictícios espalhados por tier (Flavio 99 lenda, Felipe 91 ouro, ...). Cards Lenda com fogo sutil.
*   **TAKE 3 — A FÓRMULA (300→465f):** Ponte *"Como essas notas nascem"* → anel dos **7 critérios ponderados** → "100". A frase *"Excelência não é opinião. É matemática."* fica **embaixo**, **espera 1,5s**, e a câmera faz um **zoom ao encontro dela** (scale 2.4 + translate, enquadra a frase).
*   **TAKE 4 — O LENDA (465→575f):** Câmera sobe, vinheta escurece, **fogo dramático acende** atrás do card. **NOTA GERAL conta 0→99** + coroa de partículas. Campeão fictício: **Flavio Mendes**. *"É assim que se forja uma lenda."* → logo D+ (mais baixo).

**Tiers (lógica do portal, `player.py`):** Lenda ≥95 · Ouro ≥80 · Prata ≥60 · Bronze <60.
*   **Recursos de motion:** anel SVG com arcos ponderados animados · transições de take por opacidade · câmera cinematográfica contínua (segue o cursor → zoom-out revela os cards → zoom ao encontro da frase → zoom-in no Lenda) · brasas/fogo procedural (flicker senoidal) · partículas de coroa · cards `.tcard` fiéis ao portal.
*   **Ajuste de Task 8:** o beat final do logo D+ foi **removido** da Cena 3 — o encerramento do vídeo passa a ser exclusivo da Cena 4 (crédito final).

---

### ✅ Cena 4: E tem muito mais... (features + crédito final)
**Status:** Implementada (`cena4/`)
**Duração:** ~27,2 segundos (815 frames)

*   **PAUSE (0→75f):** efeito "acabou" — tela preta, iris close, micro-toque "— FIM —", 1,5s de silêncio (BGM para).
*   **Take 0 — Reveal (75→175f):** "E tem muito **mais...**" digitado letra a letra (8 cps, completa ~f152 + hold), brasas.
*   **Take 1 — Robô WhatsApp (175→315f, 140f):** UI fiel do WhatsApp dark — logo WhatsAppGlyph em círculo verde `#25D366`, header com seta/telefone/vídeo/menu e status dinâmico ("online" → "digitando..." com TypingDots bounce), doodle de fundo SVG, **campo de mensagem** (emoji + campo "Mensagem" + clip + câmera + botão enviar). Robôt envia 2 bubbles (backlog + giro) com coreografia de "_digitando → chega com spring landing → tick cinza→azul→verde_*. Botão de enviar pisca em verde no clique.
*   **Take 2 — Cronômetro de vencimento (315→405f, 90f):** lista de ordens em aberto + countdown gigante SLA, barra de progresso desenhando.
*   **Take 3 — Gestão de Estoque (405→495f, 90f):** 4 KPIs (Total de Itens com count-up relativo, ONUs, Técnicos, Desligados) + ranking de técnicos com barras que desenham.
*   **Take 4 — Central de apresentações (495→580f, 85f):** 2 cards de deck.
*   **Take 5 — Mosaico 2×2 vivo (580→670f, 90f):** grade com as 4 UIs em miniatura (vivas — countdown ticando, scale 0.46), pull-in + caption "Um portal. Toda a operação.".
*   **Take 6 — Crédito (670→815f, 145f):** emissão de brasas + RevealText "Ludson Correa" + "um projeto palmbook", fade-out longo (EASE.exit).

*   **Componentes:** `FeatureWhats/Timer/Estoque/Decks.tsx` cada um recebe `{ t: number }` (frame local contínuo), `index.tsx` orquestra via `Window` + `FeatureTake`, `timeline.ts` centraliza todos os frames.

---

## 📊 Resumo do Progresso

| Cena | Arquivo | Frames | Duração | Status |
|------|---------|--------|---------|--------|
| **1** — Acesso & Centro de Comando | `Cena1.tsx` | 300 | ~10,0s | ✅ Concluída |
| **2** — Inteligência Financeira + Meta Diária | `Cena2.tsx` | 340 | ~11,3s | ✅ Reconstruída |
| **3** — O Peso da Excelência (Case) | `Cena3.tsx` | 575 | ~19,2s | ✅ Implementada |
| **4** — E Tem Muito Mais | `cena4/` | 815 | ~27,2s | ✅ Implementada |
| **Master** — costura + sound design | `Master.tsx` + `audio/SoundLayer.tsx` | 1.985 | ~66,2s | ✅ Renderizável |

**Master:** C1 →fade 20f→ C2 →corte seco (match cut)→ C3 →slide 24f→ C4. Offsets de áudio: C1=0 · C2=280 · C3=619 · C4=1170. BGM em 3 atos (atoA SaaS → atoB aventura → pausa/silêncio → atoC resolve em m1245) + 44 SFX + air-bed. Render: `npm run build` → `out/master.mp4`.

**Assets em `public/`:** `logo.png` · `financeiro.png` · `meta-diaria.png` · `indicadores--do-overal.png` · `overal-por-tecncio.png` · `potencia-card.png` · `04_niveis.png` · `img/card-{lenda,ouro,prata,bronze}.png` (retratos copiados do portal).

---

## 💻 Tech Stack & Design System

*   **Framework:** Remotion + React
*   **Styling:** Inline CSS (necessário para Remotion) + Glassmorphism (blur).
*   **Ícones:** Lucide React.
*   **Paleta de Cores (Dark Mode Premium):**
    *   Fundo principal: `#0a0a0c`
    *   Acento de Marca (Brand): Laranja `#f97316` (usado em checks e botões).
    *   Acento Financeiro: Esmeralda `#10b981` (usado para dinheiro e metas alcançadas).

## 🏗️ Infraestrutura de Qualidade (09/07/2026)

Auditoria completa em **`AUDITORIA_MOTION.md`** (nota geral 5.7/10 + roadmap de 4 fases). Fundação instalada, inspirada em `digbenjamins/remotion-animation`:

*   **`src/design/fonts.ts`** — Inter, JetBrains Mono e Space Grotesk carregadas de verdade via `@remotion/google-fonts` (antes o render caía em Arial/Courier). Cenas já migradas.
*   **`src/design/tokens.ts`** — `COLOR` (fundo único `#0b0a0d` nas 3 cenas), `RADIUS`, `TYPE`, `space()`.
*   **`src/design/motion.ts`** — `SPRING` (entrance/landing/counter/impact), `EASE` (camera/exit/enter), `DUR`, `STAGGER`. **Lei do projeto:** nenhum spring inline, nenhuma câmera linear, contadores só com `SPRING.counter`.
*   **`src/anim/`** — primitivos: `FadeUp`, `SpringIn`, `Stagger`, `Shockwave`, `TypeText`, `bump()`, `useCountUp` (sem overshoot), `formatBRL`.
*   **`remotion.config.ts`** (h264, CRF 16) + **`tsconfig.json`** strict. `npm start` agora abre o Studio. `@remotion/transitions` instalado para a costura.
*   Bugs corrigidos: prop inválida `from` nos `<Img>` da Cena 1; fundos divergentes entre cenas.
*   **Pendências críticas:** `git init` (sem versionamento!); `public/img/card-ouro.png` é cópia do card-lenda (retrato errado nos 4 cards Ouro) — substituir pelo asset correto do portal; assets mortos em `public/` (~3 MB) a deletar.

## 🤖 Contexto para o Gemini (Prompt Save)
**Para continuar a programação:**
1. Leia a pasta `remotion_video/src`.
2. As composições estão registradas no `Root.tsx` (Master + Cena1..4). O vídeo final é o **Master** (1.985f).
3. Certifique-se de manter a física contínua nas câmeras (`spring` e `interpolate` de zoom nunca devem parar secamente).
4. CUIDADO: o Studio grava props de edição interativa (`translate`, `from`) no `Master.tsx` ao arrastar o canvas — não deixar esses artefatos entrarem no render.
5. Próxima ação ao retomar: pendências da auditoria (git init · card-ouro.png correto · assets mortos) e re-render do Master após qualquer ajuste (`npm run build`).
