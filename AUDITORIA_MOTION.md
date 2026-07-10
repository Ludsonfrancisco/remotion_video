# AUDITORIA COMPLETA — VÍDEO DMAIS PORTAL (REMOTION)
**Nível: Motion Design Director · Data: 09/07/2026 · Escopo: 100% do código-fonte, assets e estrutura**

> Veredito em uma linha: **um vídeo com ideias de estúdio executado com infraestrutura de protótipo.** A narrativa e a copy estão acima da média do mercado brasileiro de vídeo institucional; a engenharia, a identidade de motion e o acabamento cinematográfico estão 2–3 níveis abaixo do que Apple/Stripe/Linear entregariam. A boa notícia: quase tudo que falta é sistematizável. Este documento é o plano.

---

## 0. ACHADOS CRÍTICOS (bloqueiam entrega profissional — corrigir antes de qualquer Cena 4)

| # | Achado | Evidência | Impacto |
|---|--------|-----------|---------|
| C1 | **Nenhuma fonte é carregada.** O código pede `Inter`, `Space Grotesk`, `JetBrains Mono` e `monospace`, mas não existe `@remotion/google-fonts` nem `@font-face`. | `Cena1.tsx:59`, `Cena3.tsx:109,120` | O render headless (e qualquer outra máquina) cai em Arial/Times/Courier. **Todo o design tipográfico do vídeo é uma ilusão local.** Render final sairá visualmente diferente do preview. |
| C2 | **Projeto sem git.** `.gitignore` existe, repositório não. | raiz do projeto | "Trabalho da vida" com zero versionamento. Um `rm` errado ou um refactor mal feito destrói tudo. Inaceitável. |
| C3 | **`card-ouro.png` é uma cópia byte-a-byte de `card-lenda.png`** (md5 `f9a098aa...` idêntico). | `public/img/` | 4 dos 8 cards do Take 2 (tier ouro) exibem o retrato errado. Erro visível em tela. |
| C4 | **Fundos divergentes entre cenas:** Cena1 `#0a0a0c`, Cenas 2/3 `#0c0b0e`. | `Cena1.tsx:59` vs `Cena2.tsx:125` | Na costura, o corte entre cenas vai "piscar" — salto de cor perceptível em tela grande/projetor. |
| C5 | **Prop inválida `from={-129}` / `from={-48}` em `<Img>`.** `from` é prop de `<Sequence>`, não de `<Img>`; vaza para o DOM como atributo HTML inválido. | `Cena1.tsx:67,80` | Warning de React em todo render; código morto que sugere copy-paste sem revisão. |
| C6 | **Sem `remotion.config.ts` e sem `tsconfig.json`.** | raiz | Sem controle de codec, CRF, formato de imagem, concorrência, overwrite. Sem strict mode TS. O render final vai sair com defaults genéricos. |
| C7 | **~3,1 MB de assets mortos em `public/`:** `04_niveis.png` (2,0 MB!), `potencia-card.png`, `indicadores--do-overal.png`, `overal-por-tecncio.png` — nenhum é referenciado por código. Mais o arquivo fantasma `meta-diaria .png` (com espaço no nome) na raiz. | `public/`, raiz | Bundle inchado, confusão de fonte-de-verdade, risco de referenciar asset errado. |
| C8 | **Zero áudio.** Nenhuma trilha, nenhum SFX, nenhuma narração no código ou no plano técnico. | projeto inteiro | 50% da percepção de qualidade de um vídeo é som. Um vídeo "premium" mudo é um pitch deck animado. |

---

## 1. ARQUITETURA — Nota 4/10

### Diagnóstico
Estrutura atual: 3 arquivos-cena monolíticos (208, 469, 367 linhas), um `Root.tsx`, zero componentes compartilhados, zero tokens, zero constantes de timeline centralizadas.

**Problemas concretos:**

1. **Duplicação literal entre cenas.**
   - `MouseCursor` copiado byte-a-byte em `Cena2.tsx:14-24` e `Cena3.tsx:46-52`.
   - O bloco inteiro "Atenção / 87% / filtros / sub-tabs" da Cena 2 foi **reimplementado à mão** na Cena 3 Take 1 (`Cena3.tsx:229-257`) em vez de extraído. Qualquer ajuste na tela financeira agora exige edição em dois lugares — e elas **já divergiram** (a versão da Cena 3 não tem contadores nem os 3 cards inferiores).
   - Ripple de clique: mesma lógica implementada 2× (`Cena2.tsx:65-67`, `Cena3.tsx:159-161`).
   - Helper de rise duplicado com nomes diferentes: `riseY` (`Cena2.tsx:121`) e `RISE` (`Cena3.tsx:44`).

2. **Remotion usado como "canvas de frame único".** O projeto não usa `<Sequence>`, `<Series>` nem `@remotion/transitions` — tudo é `Math.max(0, frame - N)` manual espalhado por dezenas de linhas. Isso funciona, mas:
   - joga fora o recurso mais importante do framework (timeline declarativa, offsets locais, premounting, visualização de sequências no Studio);
   - torna qualquer re-timing um exercício de caça a números mágicos (mudar o clique da Cena 2 do frame 83 para 90 exige editar ~8 constantes correlacionadas).

3. **Sem camada de design tokens.** `#f97316` aparece **60+ vezes** como literal. `rgba(255,255,255,0.4)` idem. Se a marca mudar o laranja, é find-replace às cegas.

4. **Sem composição master.** As 3 cenas existem como Compositions isoladas; a costura (objetivo declarado do projeto) não tem onde acontecer.

5. **Nomeação.** `Cena1.tsx` não diz nada. `t1/t2/o1/s2_sab/p1_pct` são criptogramas. Mistura PT/EN sem critério (`cursorAppearFrame` vs `headlineRise` vs `Cena2_Financeiro`).

### Estrutura-alvo proposta

```
src/
  index.ts
  Root.tsx
  Master.tsx                    ← TransitionSeries costurando as cenas
  design/
    tokens.ts                   ← cores, tipografia, raios, sombras
    motion.ts                   ← springs presets, easings, durações
    fonts.ts                    ← loadFont() centralizado
  components/
    MouseCursor.tsx             ← cursor + click ripple + trajetória
    CountUp.tsx                 ← contador com tabular-nums, sem overshoot
    KpiCard.tsx
    TierCard.tsx
    GlassPanel.tsx
    FilmGrain.tsx               ← grade global (grain + vignette)
    CameraRig.tsx               ← hook/wrapper de câmera com easing
    RevealText.tsx              ← reveal por linha/palavra com máscara
  scenes/
    S01_Login/
      index.tsx                 ← só orquestra <Sequence>s
      timeline.ts               ← TODOS os frames nomeados
      LoginCard.tsx
      Dashboard.tsx
      AccessCopy.tsx
    S02_Financeiro/ ...
    S03_Excelencia/ ...
    S04_Outro/ ...
  data/
    team.ts                     ← TEAM, CRITERIA, valores financeiros
```

**Princípio:** cena = orquestração de `<Sequence>`; visual = componentes puros que recebem progresso; números = `timeline.ts` + `data/`. Isso é SOLID aplicado a motion: o "quando" separado do "o quê".

### Exemplo — timeline nomeada (mata os números mágicos)

```ts
// scenes/S02_Financeiro/timeline.ts
export const T = {
  CURSOR_IN: 40,
  CLICK: 83,
  DIVE_START: 86,
  ACT3_HEADLINE: 104,
  CARD_UTIL: 116,
  CARD_SAB: 146,
  CARD_DOM: 176,
  KPIS: 205,
  BLUR_FINAL: 244,
  PHRASE_1: 256,
  PHRASE_2: 272,
  PHRASE_3: 286,
  END: 340,
} as const;
```

Todo `interpolate(frame, [244, 268], ...)` vira `interpolate(frame, [T.BLUR_FINAL, T.BLUR_FINAL + 24], ...)`. Re-timing passa a ser edição de UMA linha.

---

## 2. QUALIDADE DE CÓDIGO — Nota 5/10

### O que está certo
- Springs com `Math.max(0, frame - delay)` é o padrão correto para stagger sem `<Sequence>`.
- Animações procedurais (`Embers`, `fireFlicker`) são **determinísticas** (seno de frame, seeds fixos) — render reproduzível. Isso é maturidade rara.
- Clamps de `extrapolate` usados consistentemente.

### Problemas

1. **`Easing` nunca é importado.** Todos os ~40 `interpolate` do projeto são **lineares**. Consequência direta: todo movimento de câmera é mecânico (ver §7). Zoom da Cena 1 (`Cena1.tsx:30`) é velocidade constante por 225 frames — leitura "PowerPoint", não "cinema".

2. **Contadores podem passar do valor e voltar.** `spring({damping:15, stiffness:55})` é sub-amortecido → overshoot. `Math.floor(interpolate(s1,[0,1],[0,309354]))` pode exibir `309.401` por alguns frames antes de assentar em `309.354`. Para dinheiro, isso é erro factual em tela.
   ```ts
   // contador nunca deve usar spring com overshoot:
   const sp = spring({ frame, fps, config: { damping: 200 } }); // crítico-amortecido
   const v = Math.round(interpolate(sp, [0, 1], [0, 309354.8]));
   ```

3. **Sem `tabular-nums`.** Contadores em `monospace` genérico "funcionam", mas os que usam Inter (KPIs, percentuais) trocam largura a cada dígito → o layout treme durante o count-up.
   ```ts
   style={{ fontVariantNumeric: 'tabular-nums' }}
   ```

4. **Formatação monetária manual e frágil.** `R$ {p1_faltam.toLocaleString('pt-BR')},20` — os centavos são string hard-coded colada num número animado. Se o valor mudar, os centavos mentem. Criar `formatBRL(cents: number)` único em `data/`.

5. **Tipagem fraca onde importa.** `tech.tier as keyof typeof TIER` (`Cena3.tsx:93`) — o cast esconde erro de digitação. Correto:
   ```ts
   type Tier = 'lenda' | 'ouro' | 'prata' | 'bronze';
   interface Tech { name: string; mat: string; code: string; nota: number; tier: Tier; estoque: number; delta: number }
   ```

6. **JSX de 1 linha com 500+ caracteres** (`Cena3.tsx:316,318,325`) — ilegível, indiffável, irrevisável. Quebrar em componentes (`RingSegment`, `CriteriaRow`).

7. **`npm start` usa `remotion preview`** — comando legado; v4 é `remotion studio`. E não há scripts de render por cena/still. Proposta:
   ```json
   "scripts": {
     "dev": "remotion studio",
     "render": "remotion render Master out/dmais-final.mp4 --codec h264 --crf 16",
     "still": "remotion still"
   }
   ```

8. **`lucide-react@^1.24.0`** — major antiquíssimo. Auditar se os ícones usados batem com a versão instalada e travar versão exata (determinismo de render).

---

## 3. PERFORMANCE — Nota 6/10

1. **Blur é o vilão do tempo de render.** O projeto empilha: `backdropFilter: blur(30px)` (login), `blur(16px)` (card copy C1), `blur(10px)` (headers), `filter: blur(0–12px)` em **tela cheia** nos 3 finais de cena, + `backdropFilter` no take final da C2. Blur gaussiano em 1920×1080 é O(raio × pixels); cada frame com blur full-screen custa múltiplos do frame normal. **Otimização:** aplicar blur só na região visível necessária, reduzir raios (12→8 é visualmente quase igual), e nunca animar `backdropFilter` — animar `opacity` de uma camada já borrada é ~10× mais barato.

2. **Assets:** remover os 3,1 MB mortos (C7). `logo.png` de 150 KB para render a 32–50 px de altura — reexportar em tamanho correto ou SVG. Cards de retrato ~470 KB cada renderizados a 52×52 px: **redimensionar para 128×128 → ~15 KB cada** (economia de ~1,7 MB e decode mais rápido por frame).

3. **Re-render React:** irrelevante para o render final (cada frame é um render novo por definição), mas no Studio os 469 linhas de estilos inline recriados por frame derrubam o FPS do preview. Extrair estilos estáticos para `const` fora do componente resolve de graça.

4. **`display:none` fora de range** (usado nos takes) é a otimização certa — mantida. Com `<Sequence>`, viria de graça e com premount.

**Impacto esperado do pacote:** render final 30–45% mais rápido; preview no Studio visivelmente mais fluido; bundle -60%.

---

## 4. MOTION DESIGN — Nota 6.5/10 (a análise mais importante)

### O que já é bom (mérito real, não elogio)
- **Stagger consistente** de entrada (spring + translateY) — há um "idioma" embrionário.
- **Contadores sincronizados ao pouso do card** (C2 Ato 3) — decisão de diretor, raro em trabalho junior.
- **Fogo procedural com flicker senoidal duplo** (`0.82 + 0.18·sin(0.35f) + 0.06·sin(0.9f)`) — organicidade barata e determinística. Excelente técnica.
- **Ripple no clique** — feedback físico correto.

### O que falha, cena a cena

**GERAL — o idioma tem uma palavra só.** 100% das entradas são `fade + translateY + spring`. Não existe: entrada por máscara, por escala com origem contextual, por clip-path, por desenho (draw-on). E **não existem saídas coreografadas** — elementos morrem por blur por cima ou `display:none`. Nos estúdios de referência, a *saída* de um elemento anuncia a *entrada* do próximo (overlapping action). Aqui cada ato "liga e desliga".

**GERAL — nada tem anticipation.** A câmera parte do repouso a velocidade máxima (linear). O cursor aparece já em movimento. Cards pousam sem preparação. Regra dos 12 princípios: antes de todo movimento grande, um contra-movimento pequeno (2–4 frames, 1–2% na direção oposta) — custa nada, muda tudo.

**CENA 1:**
- *Digitação robótica:* 1 caractere a cada 2 frames, cadência de metrônomo (`Cena1.tsx:18`). Digitação real tem jitter e rajadas. Fix determinístico:
  ```ts
  import { random } from 'remotion';
  const delays = "admin@dmais.com.br".split('').map((_, i) =>
    10 + i * 2 + Math.floor(random(`type-${i}`) * 3)); // rajadas naturais
  const typed = delays.filter(d => frame >= d).length;
  ```
- *Conflito de foco no frame 135:* o card glass sobe **enquanto** os últimos itens do dashboard ainda estão assentando (`getRise(33)` inicia no 108, spring leva ~35f → colide com o blur do 135). Duas coisas pedem atenção ao mesmo tempo. Atrasar o blur para ~150 ou acelerar a cascata.
- *Câmera zumbindo no vazio:* o zoom continua até o frame 300 **atrás do card borrado** — 165 frames de movimento que ninguém vê. Ou a câmera para de intencionar algo, ou o card acompanha o movimento (parallax do fundo visível pelas bordas).
- *Lista de 5 bullets estática por ~5s:* após a cascata, nada acontece. Alternativa Apple-style: cada item ganha um highlight sweep sequencial (barra de luz atravessando) que guia o olho item a item no tempo de leitura.
- *Emojis ✉️🔒 no login:* renderização varia por OS (no render headless Linux saem emojis Noto, diferentes do preview Windows). Trocar por `<Mail>` e `<Lock>` do Lucide — consistência + determinismo.

**CENA 2:**
- *Trajetória do cursor é uma reta perfeita* (1180,680)→(215,55). Mão humana faz arco. Fix: interpolar por curva de Bézier quadrática com um ponto de controle deslocado, + overshoot de 4–6 px passando do alvo e voltando:
  ```ts
  const t = cursorMoveProgress;
  const ctrl = { x: 600, y: 180 }; // ponto de controle do arco
  const bez = (a: number, c: number, b: number) =>
    (1 - t) * (1 - t) * a + 2 * (1 - t) * t * c + t * t * b;
  const cursorX = bez(1180, ctrl.x, 215);
  const cursorY = bez(680, ctrl.y, 55);
  ```
- *O mergulho de câmera no clique é o momento mais cinematográfico do vídeo — e não tem motion blur.* Zoom rápido sem blur direcional lê como "digital barato". Ver §8 (CameraMotionBlur).
- *Cards do Ato 3 entram a cada 30 frames exatos* (116/146/176) — ritmo de metrônomo de novo. Música vai mandar aqui, mas mesmo sem música: 30/26/22 (acelerando) cria urgência crescente que combina com a copy.
- *O anel `WeightRing` aparece já completo* — o arco deveria se **desenhar** (animar `strokeDasharray` de 0 ao valor) quando o card pousa. O componente já recebe `pct`; falta receber `progress`.

**CENA 3:**
- *Take 1 repete a tela da Cena 2 parada por ~1,8s antes do cursor agir.* O espectador acabou de ver essa tela. Continuidade é a intenção certa; a duração é o dobro da necessária. Cortar para ~0,8s e disparar o cursor imediatamente.
- *Anel dos 7 critérios: 7 cores simultâneas* (laranja, esmeralda, verde-claro, amarelo, amarelo-claro, violeta, azul) — isso é gráfico de pizza de Excel, não design system. A marca tem 2 acentos (laranja/esmeralda). Proposta: rampa monocromática de laranja (7 opacidades/luminosidades) com **apenas o critério dominante (Produtividade, peso 30) em laranja puro** — hierarquia em vez de carnaval.
- *Crown de partículas expande em círculo perfeito, todas juntas* (`Cena3.tsx:76-89`) — mecânico. Adicionar por-raio: stagger de 1–3 frames, distância ±15% via `random(seed)`, e fade individual. 6 linhas de diferença.
- *Nota 0→99 no Take 4 usa spring sub-amortecido* — mesma questão dos contadores: a nota do campeão **não pode** mostrar 101. Damping 200.
- *O zoom na frase "É matemática" (scale 2.4) rasteriza texto ampliado* — como é HTML/CSS o texto re-rasteriza nítido, ok, mas o `textShadow` de 60px escala junto e vira mancha. Compensar o shadow inversamente ao scale.

### Motion Design System (proposta concreta — `design/motion.ts`)

```ts
import { Easing } from 'remotion';

export const SPRING = {
  /** entradas de UI — snappy, overshoot leve */
  entrance: { damping: 14, stiffness: 110, mass: 0.9 },
  /** pousos pesados (cards hero) */
  landing:  { damping: 13, stiffness: 90 },
  /** contadores e valores — SEM overshoot */
  counter:  { damping: 200 },
  /** clique/impacto */
  impact:   { damping: 10, stiffness: 180 },
} as const;

export const EASE = {
  /** câmera — padrão cinema (easeInOutQuart aproximado) */
  camera: Easing.bezier(0.65, 0, 0.35, 1),
  /** saídas — acelera para fora */
  exit:   Easing.bezier(0.4, 0, 1, 1),
  /** entradas não-spring */
  enter:  Easing.bezier(0, 0, 0.2, 1),
} as const;

export const DUR = { fast: 8, base: 14, slow: 24, camera: 40 } as const; // frames @30fps

export const STAGGER = { tight: 4, base: 8, dramatic: 26 } as const;
```

Regra de ouro: **nenhum `interpolate` de câmera sem `easing: EASE.camera`; nenhum contador fora de `SPRING.counter`; nenhum stagger fora da tabela.** Consistência não é estética — é o que faz o vídeo parecer "uma coisa só".

---

## 5. STORYTELLING — Nota 7/10

### Forças
- Arco macro→micro é correto e raro em vídeo institucional BR.
- A estrutura gatilho→resposta da Cena 2 ("faltam R$ 70.645" → "aqui está o caminho diário") é storytelling de produto de verdade — Stripe faria igual.
- Copy forte: *"Excelência não é opinião. É matemática."* é frase de campanha. *"É assim que se forja uma lenda"* fecha o arco emocional.

### Fraquezas
1. **Cold open fraco.** Os primeiros 2 segundos — a janela de decisão do espectador — mostram... um formulário de login vazio sendo digitado. Nenhum estúdio de referência abre com UI. Abrir com **uma afirmação** (tipografia cinética, 1,5s: "Gestão não é planilha." / corte seco → login já digitando). O login vira payoff, não abertura.
2. **A tela "Atenção 87%" é exibida integralmente duas vezes** (C2 Ato 1 + C3 Take 1). Na segunda vez o espectador já a leu — são ~3s de drag narrativo. Encurtar o Take 1 (ver §4).
3. **Sem respiro pós-clímax.** O Take 4 (Lenda) é o pico emocional e o vídeo simplesmente... acaba no logo pequeno. Falta a Cena 4: decrescendo, síntese, CTA. (Planejada — ver blueprint no §13.)
4. **Ritmo global uniforme.** As 3 cenas têm a mesma densidade. Cinema alterna tensão/alívio. A Cena 3 deveria ser mais rápida no meio (takes 2–3) para o Take 4 poder ser mais lento e solene.
5. **Sem âncora sonora** — sem música não há ritmo objetivo; os cortes não têm onde "cair". O beat da trilha deve ditar os frames de clique/transição, não o contrário. (A doc menciona "ponto de troca de trilha" na C3 — a intenção existe, o asset não.)

---

## 6. DIREÇÃO DE ARTE — Nota 6.5/10

1. **Sprawl tipográfico:** 20+ tamanhos distintos (9, 9.5, 10, 10.5, 11, 12, 12.5, 13, 14, 14.5, 15, 16, 18, 20, 22, 24, 26, 28, 32, 34, 38, 40, 46, 48, 52, 56, 58, 62, 72, 82, 96). Nenhum sistema. Proposta de escala (base 1080p): `10 / 12 / 14 / 18 / 24 / 32 / 44 / 60 / 80 / 104` — tudo fora disso é exceção justificada.
2. **Sprawl de pesos:** 600/650/700/750/800/850/900. Pesos como 650/750/850 exigem fonte variável **carregada** (não está — C1). Reduzir a 3: `500 / 700 / 900`.
3. **Sprawl de raios:** 6, 8, 10, 12, 13, 14, 16, 16.5, 18, 21, 22, 24, 26, 28, 32. Tokens: `8 / 12 / 16 / 24 / 32`.
4. **Paleta com 7+ acentos ativos** (laranja, esmeralda, amarelo #facc15, âmbar, violeta #a78bfa, azul #38bdf8, rosa #e11d48). O doc declara 2. O amarelo "Atenção" e o violeta "Domingo" são defensáveis (semântica); o anel de 7 cores não é (§4). Formalizar: `brand / money / warn / rest / danger` e proibir o resto.
5. **Hierarquia dentro dos cards está correta** (nota 38px → nome 12.5 → meta 9.5) — o TierCard é o elemento mais bem desenhado do projeto.
6. **`monospace` genérico** nos números grandes = Courier no render (C1). O contraste Inter × JetBrains Mono é uma boa decisão de identidade — desde que a JetBrains Mono exista.

### `design/tokens.ts` (base)

```ts
export const COLOR = {
  bg: '#0b0a0d',            // ÚNICO fundo, todas as cenas
  surface: '#110f13',
  brand: '#f97316',
  brandSoft: '#fdba74',
  money: '#10b981',
  warn: '#facc15',
  rest: '#a78bfa',
  danger: '#e11d48',
  ink: 'rgba(255,255,255,0.92)',
  ink2: 'rgba(255,255,255,0.55)',
  ink3: 'rgba(255,255,255,0.40)',
  line: 'rgba(255,255,255,0.07)',
} as const;

export const RADIUS = { s: 8, m: 12, l: 16, xl: 24, xxl: 32 } as const;
export const TYPE = { xs: 10, s: 12, base: 14, m: 18, l: 24, xl: 32, h3: 44, h2: 60, h1: 80, mega: 104 } as const;
```

---

## 7. CINEMATOGRAFIA — Nota 5.5/10

1. **Toda câmera é linear** (C1 §2). Uma câmera sem ease não existe no mundo físico — toda câmera real tem massa. `EASE.camera` em todos os `interpolate` de scale/x/y é a correção de maior ROI do projeto inteiro.
2. **Zero parallax.** Fundo (grid + glows) e conteúdo compartilham exatamente o mesmo transform (`Cena3.tsx:203` vs takes). Sem diferença de velocidade entre camadas, não há profundidade — o "zoom" lê como ampliação de imagem, não movimento no espaço. Fix barato:
   ```tsx
   // fundo se move a 40% da câmera; foreground opcional a 115%
   <Layer depth={0.4}>grid+glow</Layer>
   <Layer depth={1.0}>conteúdo</Layer>
   ```
3. **Transform order inconsistente e rig manual.** `scale() translate()` significa que o pan é medido em unidades escaladas — os keyframes atuais compensam isso "no olho". Um rig real ancora num ponto de interesse:
   ```tsx
   // components/CameraRig.tsx
   export const useCamera = (kfs: { f: number; x: number; y: number; s: number }[]) => {
     const frame = useCurrentFrame();
     const opt = { easing: EASE.camera, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
     const fs = kfs.map(k => k.f);
     return {
       scale: interpolate(frame, fs, kfs.map(k => k.s), opt),
       x: interpolate(frame, fs, kfs.map(k => k.x), opt),
       y: interpolate(frame, fs, kfs.map(k => k.y), opt),
     };
   };
   // uso: transform: `scale(${cam.scale}) translate(${cam.x / cam.scale}px, ${cam.y / cam.scale}px)`
   // (dividir pan pelo scale = pan em pixels de TELA, previsível)
   ```
4. **Sem motion blur de câmera.** O mergulho da C2 e o zoom da frase na C3 pedem `@remotion/motion-blur`:
   ```tsx
   import { CameraMotionBlur } from '@remotion/motion-blur';
   <CameraMotionBlur shutterAngle={180} samples={6}>
     <SceneContent />
   </CameraMotionBlur>
   ```
   Custo: multiplica render pelos samples — usar SÓ nos trechos de câmera rápida (envolver por `<Sequence>`).
5. **Iluminação estática.** Os radial-gradients de "luz" nunca respondem à ação. Quando o fogo do Take 4 acende, a luz ambiente da cena deveria esquentar (glow global pulsando com o mesmo `fireFlicker`). Uma linha: aplicar `fireFlicker` também na opacity do gradient de fundo.
6. **Direção do olhar bem resolvida na C2** (cursor→câmera acoplados — correto), mas na C3 Take 3 o olho é jogado do anel (esquerda) para a lista (direita) para a frase (embaixo) sem guia. O desenho sequencial dos arcos do anel deveria "apontar" para a linha correspondente da lista (destacar a linha quando seu arco desenha).

---

## 8. MICRO-ANIMAÇÕES — onde inserir, exatamente

| Técnica | Onde | Como |
|---|---|---|
| **Light sweep** | Card hero "Dia Útil" (C2) ao pousar; TierCard do Flavio (C3 T2); logo final | Gradiente branco 20% de opacidade, skew -20°, translateX -150%→250% em 18 frames, `mixBlendMode:'overlay'` |
| **Overshoot** | Ponteiro do cursor ao chegar no alvo (4–6px além, volta) | Bézier §4 |
| **Draw-on** | `WeightRing` (C2), arcos do anel (C3 já tem ✓), barra de progresso 87% | animar `strokeDasharray` com spring `landing` |
| **Glow pulsante** | Nota "99" do Lenda após contar | `textShadow` com `0.85 + 0.15·sin(frame·0.12)` |
| **Film grain** | Global, todas as cenas | Componente `FilmGrain`: SVG `feTurbulence` estático + `random(frame)` no seed a cada 2 frames, opacity 0.035, `mixBlendMode:'overlay'` |
| **Vignette** | Global | radial-gradient fixo, opacity 0.25 — já existe no Take 4; promover a global |
| **Motion blur** | Mergulho C2 (frames 86–110), zoom frase C3 (433–465) | `CameraMotionBlur` §7 |
| **Speed ramp** | Entrada do dashboard C1 | zoom rápido (6f) → desaceleração longa (30f) em vez de linear |
| **Partícula com brilho** | Embers e Crown | trocar `div` quadrada por radial-gradient circle + `mixBlendMode:'screen'`, variar tamanho 1.5–4px |
| **Máscara de texto** | Todas as headlines | `RevealText`: cada linha em `overflow:hidden`, filho translateY 110%→0 com stagger 4f — assinatura Apple/Linear |
| **Sombra que assenta** | Cards ao pousar | `boxShadow` interpolando de blur 60/y 30 → blur 25/y 12 junto com o pouso (peso!) |

`RevealText` (o componente que mais eleva o nível percebido):

```tsx
export const RevealText: React.FC<{ lines: React.ReactNode[]; startFrame: number; stagger?: number }> =
  ({ lines, startFrame, stagger = 5 }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    return (
      <>
        {lines.map((line, i) => {
          const p = spring({ frame: Math.max(0, frame - startFrame - i * stagger), fps, config: SPRING.entrance });
          return (
            <div key={i} style={{ overflow: 'hidden' }}>
              <div style={{ transform: `translateY(${interpolate(p, [0, 1], [110, 0])}%)` }}>{line}</div>
            </div>
          );
        })}
      </>
    );
  };
```

---

## 9. IDENTIDADE MOTION — Nota 5/10

Existe um dialeto (spring + rise), não uma língua. Inconsistências objetivas:

- Springs com 9 configs distintas espalhadas: `{14,1}`, `{12}`, `{18,60,1}`, `{10,120}`, `{15,55}`, `{16,55}`, `{13,90}`, `{13,80}`, `{12,65}`, `{16,55}`... Nenhuma nomeada, nenhuma justificada.
- Distância de rise varia sem critério: 20px (C1), 30px (C2), 40px (C3) — a mesma ação tem 3 pesos diferentes conforme a cena.
- Ripple do clique: 16 frames nas duas cenas (✓ consistente) — prova de que consistência acontece quando há copy-paste; precisa acontecer por sistema.
- Fades de take: C3 usa janelas de 8/12/14 frames conforme o take — padronizar em `DUR.base`.

**Correção: adotar `design/motion.ts` (§4) como lei.**审查 rápida: qualquer PR/edição que introduza spring config inline é regressão.

---

## 10. UX MOTION — Nota 6/10

1. **Tempo de leitura vs. animação:** a frase final da C2 (3 blocos, ~14 palavras) tem ~2,8s após o último rise — ok. Mas os 5 bullets da C1 (~20 palavras) disputam com o zoom contínuo — leitura sob movimento de fundo cansa. Congelar (ou quase) a câmera enquanto há texto denso.
2. **Excesso de movimento simultâneo na C3 Take 3:** anel desenhando + 7 labels + 7 linhas da lista entrando + ponte de texto — 16 elementos animando numa janela de ~60 frames. Reduzir: desenhar o anel primeiro (foco único), depois a lista em rajada rápida.
3. **KPIs da C2 entram aos 205 e o blur final começa aos 244** — 39 frames (1,3s) para ler 4 KPIs = impossível. Ou os KPIs merecem 2,5s+, ou não merecem estar no vídeo. (Recomendo: reduzir a 2 KPIs e ganhar tempo.)
4. **Contraste de texto:** `rgba(255,255,255,0.4)` para labels em cima de `#110f13` ≈ 3.2:1 — em movimento e a 30fps, ilegível em telas ruins. Mínimo 0.55 para qualquer texto que deva ser lido.
5. **Cursor some antes do resultado do clique aparecer** (C2: fade no 95, página nova assenta ~120) — correto! Boa decisão: o cursor não compete com o conteúdo.

---

## 11. BRANDING — Nota 6/10

- O vídeo comunica "produto sério, dark, denso" — coerente com portal de gestão.
- **O logo aparece 2× pequeno e 1× no final.** A marca não tem momento próprio. A Cena 4 resolve.
- O laranja está bem usado como fio condutor (checks, tabs, fogo, coroa) — o fogo do Lenda **é** a marca em forma de energia; insight forte, manter e amplificar.
- Falta assinatura de movimento da marca: um "gesto D+" (ex.: toda transição de cena passa por um wipe diagonal na inclinação do logo, ou o ripple laranja do clique vira o motif de transição). Estúdios de referência têm 1 gesto repetido 3–4×; é isso que torna o motion "da marca" e não genérico.

---

## 12. BENCHMARK INTERNACIONAL

| Referência | O que eles fazem | O que importar |
|---|---|---|
| **Apple (keynotes de feature)** | Texto entra por máscara linha a linha; câmera com massa; UMA ideia por tela | `RevealText` global; câmera easing; cortar KPIs excedentes |
| **Stripe (product tours)** | UI real com dados críveis; cursor com física; profundidade por sombra, não por borda | Bézier no cursor; sombras que assentam; já estão 60% do caminho |
| **Linear (release videos)** | Ritmo acelerando; cortes NO beat; paleta de 1 acento + neutros | Trilha primeiro, timing depois; disciplina de paleta no anel |
| **Vercel/Arc** | Grain + glow como textura de marca; dark premium | `FilmGrain` global; glow reativo (§7.5) |
| **Framer** | Springs com personalidade única em todo o vídeo | `SPRING` presets nomeados como lei |
| **Raycast** | Micro-SFX em cada interação (tec, click, whoosh) | SFX no clique (83/55), nos pousos de card, no count-up |

Distância honesta: hoje o vídeo está no nível "agência boa BR". Com os quick wins (§13) chega a "startup tech séria". Com o pacote completo, disputa com material de lançamento das referências acima.

---

## 13. PLANO DE EVOLUÇÃO (roadmap priorizado)

### FASE 0 — Segurança e correções (fazer HOJE, ~1h, prioridade MÁXIMA)
1. `git init` + primeiro commit. **(C2)**
2. Carregar fontes de verdade **(C1)**:
   ```bash
   npm i @remotion/google-fonts
   ```
   ```ts
   // design/fonts.ts
   import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
   import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono';
   import { loadFont as loadGrotesk } from '@remotion/google-fonts/SpaceGrotesk';
   export const inter = loadInter().fontFamily;
   export const mono = loadMono().fontFamily;
   export const grotesk = loadGrotesk().fontFamily;
   ```
3. Substituir `card-ouro.png` por retrato correto **(C3)**.
4. Unificar fundo `#0b0a0d` nas 3 cenas **(C4)**.
5. Remover `from` dos `<Img>` **(C5)**; deletar assets mortos + `meta-diaria .png` **(C7)**.
6. Criar `remotion.config.ts` + `tsconfig.json` strict **(C6)**.

### FASE 1 — Quick wins de qualidade percebida (1–2 dias, ALTA)
7. `EASE.camera` em TODOS os interpolates de câmera (3 cenas). *Maior ROI do projeto.*
8. `SPRING.counter` (damping 200) em todos os contadores; `tabular-nums`; `formatBRL()`.
9. Trocar emojis do login por ícones Lucide.
10. Digitação com jitter (`random()` seeded).
11. Cursor em arco Bézier + overshoot (C2 e C3).
12. `FilmGrain` + vignette globais.
13. Anel `WeightRing` com draw-on.

### FASE 2 — Estrutura (2–4 dias, ALTA)
14. `design/tokens.ts` + `design/motion.ts` + migração das 3 cenas para tokens.
15. Extrair componentes compartilhados: `MouseCursor` (com ripple embutido), `TierCard`, `CountUp`, `RevealText`, `KpiCard`, tela financeira compartilhada C2/C3.
16. `timeline.ts` por cena (frames nomeados).
17. Refatorar cenas para `<Sequence>`/`<Series>` internos.
18. **Composição Master com costura:**
    ```bash
    npm i @remotion/transitions
    ```
    ```tsx
    import { TransitionSeries, springTiming } from '@remotion/transitions';
    import { fade } from '@remotion/transitions/fade';
    export const Master: React.FC = () => (
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={300}><Cena1 /></TransitionSeries.Sequence>
        <TransitionSeries.Transition timing={springTiming({ config: SPRING.landing })} presentation={fade()} />
        <TransitionSeries.Sequence durationInFrames={340}><Cena2 /></TransitionSeries.Sequence>
        {/* C2→C3: match cut — mesma tela, transição deve ser CORTE SECO ou zero-transition */}
        <TransitionSeries.Sequence durationInFrames={575}><Cena3 /></TransitionSeries.Sequence>
        <TransitionSeries.Sequence durationInFrames={280}><Cena4 /></TransitionSeries.Sequence>
      </TransitionSeries>
    );
    ```
    Nota de direção: a transição C2→C3 é um **match cut** (mesma tela dos dois lados) — não usar fade; usar corte seco. É a transição mais elegante do vídeo e já está semi-pronta por acidente.

### FASE 3 — Cinematografia avançada (3–5 dias, MÉDIA)
19. `useCamera` rig + parallax de 2–3 camadas por cena.
20. `CameraMotionBlur` nos 2 mergulhos.
21. Saídas coreografadas (overlapping action) entre atos.
22. Glow reativo ao fogo (Take 4); partículas com `mixBlendMode:'screen'`.
23. Re-timing da C3 Take 1 (encurtar repetição) e C2 KPIs.

### FASE 4 — Premium / nível estúdio (1–2 semanas, MÉDIA-BAIXA)
24. **Sound design completo:** trilha (2 atos musicais, troca no clique da C3 como a doc já previa), SFX de clique/pouso/count-up, mixagem com `volume={interpolate(...)}`. Re-timing dos cortes NO beat.
25. Cold open de 1,5s com tipografia cinética antes do login.
26. `RevealText` em todas as headlines.
27. Light sweeps (tabela §8).
28. Versões: 16:9 master + crop 9:16 (stories) e 1:1 via `<Composition>` com `defaultProps` — arquitetura de tokens torna isso barato.
29. Color grade final: camada global de `filter: saturate(1.06) contrast(1.03)` + teal nas sombras via gradient overlay `mixBlendMode:'color'` a 6%.

### CENA 4 (próximo trabalho) — blueprint de direção
- **Função narrativa:** decrescendo pós-clímax + síntese + marca + CTA.
- **Estrutura sugerida (280 frames ≈ 9,3s):**
  - 0–60: do preto, as 3 "provas" do vídeo ecoam em cards minúsculos flutuando (financeiro 87% → meta diária → nota 99) — parallax lento, grain forte.
  - 60–150: os cards convergem e colapsam num ponto de luz laranja → o ponto explode no logo D+ (draw-on do logo se for SVG; senão scale+glow com light sweep).
  - 150–230: tagline única (RevealText): *"Dmais Portal. Gestão que vira resultado."* (ou copy do cliente).
  - 230–280: CTA discreto (URL/contato), vinheta fecha, música resolve no último acorde.
- **Regra:** é a cena mais LENTA do vídeo. Depois do fogo, silêncio. É isso que dá peso.

---

## 14. SCORECARD

| Critério | Nota | Justificativa curta |
|---|---|---|
| Arquitetura | 4.0 | Monólitos, duplicação real entre cenas, zero tokens, framework subutilizado (sem Sequence) |
| Código | 5.0 | Determinismo bom; mas sem easing, contadores com overshoot, props inválidas, tipagem fraca |
| Performance | 6.0 | Blur full-screen empilhado; 3 MB de assets mortos; retratos 30× maiores que o necessário |
| Motion Design | 6.5 | Idioma embrionário consistente e boas decisões pontuais; falta anticipation, saídas e variedade |
| Storytelling | 7.0 | Arco macro→micro forte, copy de campanha; cold open fraco, repetição de tela, sem outro |
| Design (DA) | 6.5 | TierCard excelente; sprawl tipográfico/raios/paleta sem sistema |
| UX Motion | 6.0 | Boas decisões de foco (cursor); KPIs ilegíveis por tempo, texto denso sob câmera em movimento |
| Cinematografia | 5.5 | Conceito de câmera contínua correto; execução 100% linear, sem parallax, sem motion blur |
| Criatividade | 7.0 | Fogo procedural, contadores sincronizados ao pouso, match cut acidental — há um diretor aqui |
| Consistência | 5.0 | 9 configs de spring, 3 distâncias de rise, 2 fundos, 20+ tamanhos de fonte |
| Impacto Visual | 6.5 | Take 4 (Lenda) é genuinamente impactante; o resto oscila entre bom e genérico |
| Escalabilidade | 3.5 | Adicionar Cena 4 hoje = copiar/colar mais 400 linhas; formatos alternativos impraticáveis |
| Manutenibilidade | 4.0 | Números mágicos, duplicação, JSX de 500 chars/linha |
| Qualidade Comercial | 5.5 | Vendável no mercado BR hoje; não passa em review de brand team tech internacional (fontes! ouro=lenda!) |
| Nível Técnico | 5.0 | Domínio de spring/interpolate real; superfície do Remotion usada: ~30% |
| Sofisticação | 6.0 | Glassmorphism e fogo elevam; Courier fallback e pizza de 7 cores derrubam |
| Experiência Final | 6.0 | 40s que prendem; mudo, sem outro e com repetições, não emociona como poderia |

### NOTA GERAL: **5.7 / 10**

**Justificativa:** o projeto tem **direção** (raro) e **execução técnica de base sólida** (determinismo, springs, clamps), mas é traído pela infraestrutura: as fontes que definem sua identidade não existem no render, um asset de tier está errado em tela, não há som, não há sistema — e sem git, tudo isso está a um acidente de distância do zero. As notas baixas não são de talento; são de processo. Executando Fases 0–2 o projeto vai a ~7.5; com Fases 3–4 (som + cinematografia), 8.5+ — nível "vídeo de lançamento de startup séria", que é o teto realista de um projeto solo e é MUITO acima do mercado.

---

## 15. ÍNDICE DE EXECUÇÃO (problema → impacto → solução → esforço → ganho → prioridade)

| # | Problema | Impacto | Solução | Esforço | Ganho | Prio |
|---|---|---|---|---|---|---|
| 1 | Sem git | risco existencial | `git init` + commit | 5min | ∞ | **ALTA** |
| 2 | Fontes não carregadas | render ≠ preview | `@remotion/google-fonts` | 30min | enorme | **ALTA** |
| 3 | ouro = lenda (asset) | erro visível | substituir PNG | 10min | alto | **ALTA** |
| 4 | Fundos divergentes | flash na costura | token `COLOR.bg` | 10min | médio | **ALTA** |
| 5 | Câmera linear | leitura "PowerPoint" | `EASE.camera` em tudo | 2h | enorme | **ALTA** |
| 6 | Contadores com overshoot | número errado em tela | `SPRING.counter` | 1h | alto | **ALTA** |
| 7 | Sem som | 50% da percepção | trilha + SFX + re-timing | 2-4 dias | enorme | **ALTA** |
| 8 | `<Img from>` inválido | warnings, ruído | remover prop | 2min | baixo | ALTA |
| 9 | Assets mortos 3MB | bundle, confusão | deletar + otimizar retratos | 30min | médio | MÉDIA |
| 10 | Duplicação C2/C3 | manutenção 2× | extrair tela compartilhada | 3h | alto | MÉDIA |
| 11 | Números mágicos | re-timing impossível | `timeline.ts` por cena | 4h | alto | MÉDIA |
| 12 | Sem tokens | inconsistência sistêmica | `tokens.ts` + `motion.ts` | 1 dia | alto | MÉDIA |
| 13 | Sem master/costura | vídeo não existe como peça | `TransitionSeries` | 3h | enorme | **ALTA** |
| 14 | Cursor em linha reta | artificialidade | Bézier + overshoot | 1h | médio | MÉDIA |
| 15 | Sem parallax | zoom sem profundidade | camadas com depth factor | 4h | alto | MÉDIA |
| 16 | Sem motion blur | mergulhos "digitais" | `CameraMotionBlur` pontual | 2h | médio | MÉDIA |
| 17 | Anel 7 cores | ruído de paleta | rampa monocromática | 1h | médio | MÉDIA |
| 18 | Headlines em bloco | entrada genérica | `RevealText` por linha | 3h | alto | MÉDIA |
| 19 | Cold open fraco | perda dos 2s críticos | claim tipográfico 1,5s | 3h | alto | MÉDIA |
| 20 | Take 1 C3 repetido longo | drag narrativo | encurtar para ~0,8s | 1h | médio | MÉDIA |
| 21 | KPIs C2 ilegíveis (1,3s) | informação perdida | cortar para 2 KPIs ou +1,2s | 30min | médio | MÉDIA |
| 22 | Sem grain/grade | acabamento "cru" | `FilmGrain` + grade global | 3h | médio | BAIXA |
| 23 | Sem saídas coreografadas | atos "ligam/desligam" | overlapping exits | 1 dia | alto | BAIXA |
| 24 | Sem Cena 4 | vídeo sem fim | blueprint §13 | 2-3 dias | enorme | **ALTA** (próx.) |

---

*Documento gerado por auditoria linha-a-linha de `Cena1.tsx`, `Cena2.tsx`, `Cena3.tsx`, `Root.tsx`, `package.json`, assets em `public/` e `DOCUMENTACAO_VIDEO.md`. Todas as referências de linha são clicáveis no editor.*
