# Cena 4 "E Tem Muito Mais" — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir a Cena 4 do vídeo Dmais Portal: pausa pós-clímax → "E tem muito mais..." → montagem rapid-fire de 4 features reais → mosaico 2×2 vivo → crédito "Ludson Correa / um projeto palmbook" (420 frames @30fps, 1920×1080).

**Architecture:** Nova pasta `src/cena4/` com 1 componente por feature (`{ t: number }` = frame local, entrance→hero→idle infinito, o que permite reuso em tela cheia E no mosaico vivo). Orquestração em `src/cena4/index.tsx` com frames nomeados em `timeline.ts`. Primitivos novos (`RevealText`, `Embers` extraído da Cena 3) entram em `src/anim/`. Zero spring inline: só `SPRING`/`EASE`/`STAGGER` de `src/design/motion.ts`.

**Tech Stack:** Remotion 4.0.487, React 18, TypeScript, `@remotion/google-fonts` (já instalado), tokens em `src/design/`.

## Global Constraints

- Verificação = stills renderizados: `npx remotion still src/index.ts Cena4 out/_c4_f<N>.png --frame=<N>` — cada task termina com still inspecionado.
- Commits: passos incluídos; **na primeira execução pedir OK do usuário para `git init`** (projeto ainda sem repositório). Sem OK, pular passos de commit e seguir.
- Fundo: `COLOR.bg` (`#0b0a0d`) — nunca hexadecimal inline de fundo.
- Motion: câmera/zooms só com `EASE.camera`; contadores só com `useCountUp` (damping 200); staggers da tabela `STAGGER`.
- Fontes: `fonts.inter` / `fonts.mono` / `fonts.grotesk` de `src/design/fonts.ts` — nunca strings de fonte.
- Copy fixa: reveal = `E tem muito mais...` · legenda do mosaico = `Um portal. Toda a operação.` · crédito = `Ludson Correa` + `um projeto palmbook` (minúsculo).
- Cores externas de marca (WhatsApp dark) são locais ao componente `FeatureWhats` — permitidas ali, documentadas em comentário.
- Prints de referência (não usados no render, só fidelidade): `public/refs/giro_operacao.png`, `Cronoemtro-vencimento.png`, `controle-de-estqoeu.png`, `painel-apresentacoes.png`.

---

### Task 1: Primitivos `RevealText` e `Embers` compartilhados

**Files:**
- Create: `src/anim/RevealText.tsx`
- Create: `src/anim/Embers.tsx`
- Modify: `src/anim/index.ts`
- Modify: `src/Cena3.tsx:54-74` (remover `Embers` local, importar o compartilhado)

**Interfaces:**
- Consumes: `SPRING` de `src/design/motion.ts`.
- Produces: `RevealText: React.FC<{ lines: React.ReactNode[]; delay?: number; stagger?: number; lineStyle?: React.CSSProperties }>` (delay/stagger em frames; cada linha entra por máscara translateY 110%→0). `Embers: React.FC<{ frame: number; intensity: number; count?: number }>` (idêntico ao da Cena 3).

- [ ] **Step 1: Criar `src/anim/RevealText.tsx`**

```tsx
import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING } from '../design/motion';

/* Reveal por máscara linha a linha (assinatura Apple/Linear).
   Cada linha vive num contêiner overflow:hidden e sobe de 110% a 0. */
export const RevealText: React.FC<{
  lines: React.ReactNode[];
  delay?: number;
  stagger?: number;
  lineStyle?: React.CSSProperties;
}> = ({ lines, delay = 0, stagger = 5, lineStyle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      {lines.map((line, i) => {
        const p = spring({ frame: Math.max(0, frame - delay - i * stagger), fps, config: SPRING.entrance });
        return (
          <div key={i} style={{ overflow: 'hidden' }}>
            <div style={{ ...lineStyle, transform: `translateY(${interpolate(p, [0, 1], [110, 0])}%)` }}>
              {line}
            </div>
          </div>
        );
      })}
    </>
  );
};
```

- [ ] **Step 2: Criar `src/anim/Embers.tsx`** (código movido de `Cena3.tsx:54-74`, sem alteração de comportamento)

```tsx
import React from 'react';

/* Brasas procedurais determinísticas (senos de frame + seed por índice). */
export const Embers: React.FC<{ frame: number; intensity: number; count?: number }> = ({ frame, intensity, count = 10 }) => {
  const embers = Array.from({ length: count }, (_, i) => {
    const seed = i * 37.7;
    const x = (Math.sin(seed) * 0.5 + 0.5);
    const speed = 0.6 + (i % 4) * 0.25;
    const cycle = ((frame * speed + seed) % 90) / 90;
    const top = 100 - cycle * 110;
    const drift = Math.sin(frame * 0.05 + seed) * 12;
    const op = (1 - cycle) * intensity * (0.5 + 0.5 * Math.sin(frame * 0.2 + seed));
    const size = 2 + (i % 3);
    const hue = i % 2 === 0 ? '#fb923c' : '#f97316';
    return { left: x * 100, top, drift, op, size, hue, i };
  });
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {embers.map(e => (
        <div key={e.i} style={{ position: 'absolute', left: `${e.left}%`, top: `${e.top}%`, width: e.size, height: e.size, borderRadius: '50%', background: e.hue, transform: `translateX(${e.drift}px)`, opacity: Math.max(0, e.op), boxShadow: `0 0 8px ${e.hue}`, filter: 'blur(0.3px)' }} />
      ))}
    </div>
  );
};
```

- [ ] **Step 3: Exportar em `src/anim/index.ts`** — adicionar:

```ts
export { RevealText } from './RevealText';
export { Embers } from './Embers';
```

- [ ] **Step 4: Na `src/Cena3.tsx`, remover o componente local `Embers` (linhas 54–74) e adicionar import**

```tsx
import { Embers } from './anim';
```

- [ ] **Step 5: Verificar que a Cena 3 não mudou**

Run: `npx remotion still src/index.ts Cena3 out/_t1_c3_f510.png --frame=510`
Expected: renderiza sem erro; brasas visíveis atrás do card do Lenda, idênticas ao comportamento anterior.

- [ ] **Step 6: Commit (se git autorizado)**

```bash
git add src/anim/ src/Cena3.tsx
git commit -m "feat: extrai Embers e adiciona RevealText aos primitivos de anim"
```

---

### Task 2: Esqueleto da Cena 4 — timeline, Take 0 (reveal) e Take 6 (crédito), registro no Root

**Files:**
- Create: `src/cena4/timeline.ts`
- Create: `src/cena4/index.tsx`
- Modify: `src/Root.tsx`

**Interfaces:**
- Consumes: `RevealText`, `Embers`, `TypeText` de `src/anim`; `COLOR` de `src/design/tokens`; `fonts`; `EASE` de `src/design/motion`.
- Produces: `T4` (frames nomeados) e `Cena4_TemMuitoMais: React.FC` (registrada como Composition `Cena4`, 420 frames). Slots dos takes 1–5 ficam como `null` a preencher nas Tasks 3–7.

- [ ] **Step 1: Criar `src/cena4/timeline.ts`**

```ts
/* Todos os frames da Cena 4 — zero números mágicos no JSX. */
export const T4 = {
  REVEAL: 35,   // "E tem muito mais..." começa
  F1: 75,       // Robô WhatsApp (66f)
  F2: 141,      // Cronômetro de vencimento (54f)
  F3: 195,      // Controle de estoque (45f)
  F4: 240,      // Central de apresentações (39f)
  MOSAIC: 279,  // mosaico 2×2 vivo (60f)
  CREDIT: 339,  // crédito final (81f)
  END: 420,
} as const;
```

- [ ] **Step 2: Criar `src/cena4/index.tsx`** com shell + Take 0 + Take 6 (takes 1–5 como comentários-slot):

```tsx
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { COLOR } from '../design/tokens';
import { fonts } from '../design/fonts';
import { EASE } from '../design/motion';
import { Embers, RevealText, TypeText } from '../anim';
import { T4 } from './timeline';

/* Janela de exibição de um take: monta só no intervalo (perf) */
const Window: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  if (frame < from - 2 || frame >= to + 2) return null;
  return <>{children}</>;
};

export const Cena4_TemMuitoMais: React.FC = () => {
  const frame = useCurrentFrame();

  /* TAKE 0 — pausa + reveal */
  const pushIn = interpolate(frame, [0, T4.F1], [1.0, 1.03], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.camera,
  });
  const revealOut = interpolate(frame, [T4.F1 - 8, T4.F1], [1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.exit,
  });

  /* TAKE 6 — crédito */
  const creditIn = interpolate(frame, [T4.CREDIT, T4.CREDIT + 10], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(frame, [T4.END - 18, T4.END], [1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLOR.bg, color: COLOR.ink, fontFamily: fonts.inter, overflow: 'hidden' }}>
      {/* vinheta global da cena */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle 900px at 50% 50%, transparent 45%, rgba(0,0,0,0.55) 100%)', zIndex: 40, pointerEvents: 'none' }} />

      {/* TAKE 0 — pausa pós-Lenda + "E tem muito mais..." */}
      <Window from={0} to={T4.F1}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', transform: `scale(${pushIn})`, opacity: revealOut }}>
          <Embers frame={frame} intensity={0.15} count={8} />
          <div style={{ textAlign: 'center' }}>
            <RevealText
              delay={T4.REVEAL}
              lines={[
                <span style={{ fontSize: 84, fontWeight: 800, letterSpacing: '-0.03em', color: '#fff' }}>
                  E tem muito <span style={{ color: COLOR.brand }}>mais</span>
                  <TypeText text="..." delay={T4.REVEAL + 16} cps={6} fontSize={84} color={COLOR.brand} cursor={false} />
                </span>,
              ]}
            />
          </div>
        </AbsoluteFill>
      </Window>

      {/* TAKE 1..4 — features (Tasks 3–6) */}
      {/* TAKE 5 — mosaico (Task 7) */}

      {/* TAKE 6 — crédito */}
      <Window from={T4.CREDIT} to={T4.END}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', background: '#050408', opacity: creditIn * fadeOut, zIndex: 30 }}>
          <Embers frame={frame} intensity={0.08} count={3} />
          <div style={{ textAlign: 'center' }}>
            <RevealText
              delay={T4.CREDIT + 8}
              lines={[
                <span style={{ fontSize: 64, fontWeight: 800, letterSpacing: '-0.02em', color: '#fff' }}>Ludson Correa</span>,
              ]}
            />
            <RevealText
              delay={T4.CREDIT + 22}
              lines={[
                <span style={{ fontSize: 15, fontWeight: 600, letterSpacing: '0.42em', textTransform: 'uppercase', color: COLOR.ink2, fontFamily: fonts.mono }}>
                  um projeto palmbook
                </span>,
              ]}
              lineStyle={{ marginTop: 22 }}
            />
          </div>
        </AbsoluteFill>
      </Window>
    </AbsoluteFill>
  );
};
```

- [ ] **Step 3: Registrar no `src/Root.tsx`** — adicionar import e Composition:

```tsx
import { Cena4_TemMuitoMais } from './cena4';
// dentro do fragmento:
<Composition id="Cena4" component={Cena4_TemMuitoMais} durationInFrames={420} fps={30} width={1920} height={1080} />
```

- [ ] **Step 4: Verificar Take 0 e Take 6**

Run: `npx remotion still src/index.ts Cena4 out/_c4_f60.png --frame=60`
Expected: fundo quase preto, brasas discretas, "E tem muito **mais**..." grande centralizado (mais em laranja).

Run: `npx remotion still src/index.ts Cena4 out/_c4_f395.png --frame=395`
Expected: preto, "Ludson Correa" branco 64px, "UM PROJETO PALMBOOK" espaçado em mono abaixo.

- [ ] **Step 5: Commit (se git autorizado)**

```bash
git add src/cena4/ src/Root.tsx
git commit -m "feat(cena4): esqueleto com timeline, reveal e crédito"
```

---

### Task 3: `FeatureWhats` — Robô do WhatsApp (Take 1)

**Files:**
- Create: `src/cena4/FeatureWhats.tsx`
- Modify: `src/cena4/index.tsx` (slot Take 1 + moldura de take)

**Interfaces:**
- Consumes: `SPRING`, `STAGGER` de `design/motion`; `fonts`; `TypeText`, `bump` de `../anim`.
- Produces: `FeatureWhats: React.FC<{ t: number }>` — `t` = frame local (0 no início do take). Entrance 0–14f, hero (mensagem do giro entra + pop) 14–40f, idle (cursor pisca) depois. **Todos os componentes Feature seguem exatamente esta assinatura `{ t: number }`** — o mosaico (Task 7) depende disso.
- Referência de fidelidade: `public/refs/giro_operacao.png`. Recriar em **WhatsApp dark mode** (mesmo produto, tema escuro — mantém a fotografia do vídeo). Cores locais permitidas: `#0b141a` (bg), `#202c33` (bubble in), `#111b21` (header), `#00a884` (verde WA).

- [ ] **Step 1: Criar `src/cena4/FeatureWhats.tsx`**

```tsx
import React from 'react';
import { interpolate, spring, useVideoConfig } from 'remotion';
import { fonts } from '../design/fonts';
import { SPRING } from '../design/motion';
import { TypeText } from '../anim';

/* Cores do WhatsApp dark — marca externa, locais a este componente. */
const WA = { bg: '#0b141a', header: '#111b21', bubble: '#202c33', green: '#00a884', name: '#f97316' };

const Row: React.FC<{ children: React.ReactNode; sp: number }> = ({ children, sp }) => (
  <div style={{ opacity: sp, transform: `translateY(${interpolate(sp, [0, 1], [18, 0])}px)` }}>{children}</div>
);

export const FeatureWhats: React.FC<{ t: number }> = ({ t }) => {
  const { fps } = useVideoConfig();
  const sp = (d: number) => spring({ frame: Math.max(0, t - d), fps, config: SPRING.entrance });
  const heroPop = spring({ frame: Math.max(0, t - 18), fps, config: SPRING.impact });

  return (
    <div style={{ width: 980, height: 780, borderRadius: 18, overflow: 'hidden', background: WA.bg, boxShadow: '0 40px 90px rgba(0,0,0,0.7)', fontFamily: fonts.inter, display: 'flex', flexDirection: 'column' }}>
      {/* header do grupo */}
      <Row sp={sp(0)}>
        <div style={{ background: WA.header, padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 14, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'linear-gradient(135deg,#f97316,#e11d48)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, fontWeight: 800, color: '#fff' }}>D+</div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#e9edef' }}>Giro da Operação</div>
            <div style={{ fontSize: 11.5, color: 'rgba(233,237,239,0.45)' }}>Dmais Agendamento · bot ativo</div>
          </div>
          <div style={{ marginLeft: 'auto', fontSize: 11, color: WA.green, fontWeight: 700, letterSpacing: '0.08em' }}>● AUTOMATIZADO</div>
        </div>
      </Row>

      <div style={{ flex: 1, padding: '22px 26px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* bubble 1 — tabela de backlog (resumo) */}
        <Row sp={sp(6)}>
          <div style={{ maxWidth: 520, background: WA.bubble, borderRadius: '4px 14px 14px 14px', padding: '10px 14px' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: WA.name }}>Dmais Agendamento</div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: '#e9edef', margin: '6px 0 8px' }}>BACKLOG DMAIS (Todas as Cidades)</div>
            <div style={{ borderRadius: 8, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)' }}>
              {[
                ['Serra', '187', true], ['Viana', '92', false], ['Aracruz', '167', true], ['Cariacica', '44', false], ['Total', '543', false],
              ].map(([cid, val, hot], i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 10px', fontSize: 12, fontFamily: fonts.mono, background: i % 2 ? 'rgba(255,255,255,0.03)' : 'transparent', color: '#e9edef' }}>
                  <span style={{ opacity: 0.75 }}>{cid}</span>
                  <b style={{ color: hot ? '#fb923c' : '#e9edef' }}>{val}</b>
                </div>
              ))}
            </div>
            <div style={{ fontSize: 10.5, color: 'rgba(233,237,239,0.4)', textAlign: 'right', marginTop: 6 }}>14:10</div>
          </div>
        </Row>

        {/* bubble 2 — HERO: resumo do giro pousa com pop */}
        <div style={{ opacity: heroPop, transform: `scale(${interpolate(heroPop, [0, 1], [0.85, 1])}) translateY(${interpolate(heroPop, [0, 1], [26, 0])}px)`, transformOrigin: '0 100%' }}>
          <div style={{ maxWidth: 560, background: WA.bubble, borderRadius: '4px 14px 14px 14px', padding: '12px 16px', border: '1px solid rgba(249,115,22,0.25)' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: WA.name }}>Dmais Agendamento</div>
            <div style={{ fontSize: 14.5, fontWeight: 800, color: '#e9edef', margin: '6px 0 8px' }}>📊 GIRO DA OPERAÇÃO · Atualização das 14h</div>
            <div style={{ fontSize: 13, lineHeight: 1.75, color: 'rgba(233,237,239,0.85)', fontFamily: fonts.mono }}>
              <TypeText text={'Instalações: 33 (↓26)\nViana: -13 no backlog\nSerra: -8 no backlog\nIbiraçu: +1 · Bora ativar!'} delay={26} cps={55} fontSize={13} color="rgba(233,237,239,0.85)" cursor={false} wrap />
            </div>
            <div style={{ fontSize: 10.5, textAlign: 'right', marginTop: 6 }}>
              <span style={{ color: 'rgba(233,237,239,0.4)' }}>14:11 </span>
              <span style={{ color: '#53bdeb', opacity: interpolate(t, [52, 58], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>✓✓</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
```

- [ ] **Step 2: Em `src/cena4/index.tsx`, adicionar moldura reutilizável de take + Take 1.** Inserir acima do componente `Cena4_TemMuitoMais`:

```tsx
import { bump } from '../anim';
import { SPRING } from '../design/motion';
import { spring, useVideoConfig } from 'remotion';
import { FeatureWhats } from './FeatureWhats';

/* Moldura de take de feature: caption laranja + push-in + hit de corte (bump). */
const FeatureTake: React.FC<{ from: number; to: number; label: string; children: React.ReactNode }> = ({ from, to, label, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - from;
  const pushIn = interpolate(t, [0, to - from], [1.0, 1.05], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.camera });
  const hit = 1 + bump(frame, from + 3, 6) * 0.035;
  const labelSp = spring({ frame: Math.max(0, t - 2), fps, config: SPRING.entrance });
  return (
    <Window from={from} to={to}>
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', transform: `scale(${pushIn * hit})` }}>
        <div style={{ position: 'absolute', top: 64, left: 90, fontSize: 13, fontWeight: 800, color: COLOR.brand, letterSpacing: '0.3em', textTransform: 'uppercase', opacity: labelSp, transform: `translateY(${interpolate(labelSp, [0, 1], [16, 0])}px)` }}>
          {label}
        </div>
        {children}
      </AbsoluteFill>
    </Window>
  );
};
```

E no JSX, no slot do Take 1:

```tsx
<FeatureTake from={T4.F1} to={T4.F2} label="Backlog automatizado · WhatsApp">
  <FeatureWhats t={frame - T4.F1} />
</FeatureTake>
```

- [ ] **Step 3: Verificar**

Run: `npx remotion still src/index.ts Cena4 out/_c4_f120.png --frame=120`
Expected: chat WhatsApp dark centralizado, header "Giro da Operação · AUTOMATIZADO", tabela de backlog, bubble hero com texto do giro digitado e ✓✓ azul.

- [ ] **Step 4: Commit (se git autorizado)**

```bash
git add src/cena4/
git commit -m "feat(cena4): take 1 - robô de backlog no WhatsApp"
```

---

### Task 4: `FeatureTimer` — Cronômetro de vencimento (Take 2)

**Files:**
- Create: `src/cena4/FeatureTimer.tsx`
- Modify: `src/cena4/index.tsx` (slot Take 2)

**Interfaces:**
- Consumes: `SPRING` de `design/motion`; `fonts`; `COLOR`.
- Produces: `FeatureTimer: React.FC<{ t: number }>` — countdown REAL derivado de `t` (`16:03:30` menos 1s a cada `fps` frames; continua vivo no mosaico). Referência: `public/refs/Cronoemtro-vencimento.png` (verde #34d399, painel "NO PRAZO", barra SLA).

- [ ] **Step 1: Criar `src/cena4/FeatureTimer.tsx`**

```tsx
import React from 'react';
import { interpolate, spring, useVideoConfig } from 'remotion';
import { fonts } from '../design/fonts';
import { COLOR } from '../design/tokens';
import { SPRING } from '../design/motion';

const GREEN = '#34d399';
const pad = (n: number) => n.toString().padStart(2, '0');

export const FeatureTimer: React.FC<{ t: number }> = ({ t }) => {
  const { fps } = useVideoConfig();
  const enter = spring({ frame: t, fps, config: SPRING.landing });
  const rowSp = (d: number) => spring({ frame: Math.max(0, t - d), fps, config: SPRING.entrance });

  /* countdown vivo: 16:03:30 menos 1s por segundo de vídeo */
  const total = 16 * 3600 + 3 * 60 + 30 - Math.floor(t / fps);
  const hh = Math.floor(total / 3600), mm = Math.floor((total % 3600) / 60), ss = total % 60;
  const colon = Math.floor(t / (0.5 * fps)) % 2 === 0 ? 1 : 0.35;
  const barW = interpolate(spring({ frame: Math.max(0, t - 10), fps, config: SPRING.counter }), [0, 1], [0, 18.6]);

  const rows: [string, string, string][] = [
    ['ME', 'KAELAINE SANTOS FERREIRA', '16:03:30'],
    ['ATIVAÇÃO', 'RICHARD DAVID BALBINO', '17:39:30'],
    ['REPARO', 'JULIERME LOMBARDI', '04:03:30'],
  ];

  return (
    <div style={{ width: 1240, display: 'flex', gap: 22, fontFamily: fonts.inter, opacity: enter, transform: `translateY(${interpolate(enter, [0, 1], [40, 0])}px)` }}>
      {/* lista à esquerda */}
      <div style={{ width: 360, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: COLOR.ink3, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Ordens em aberto · 112</div>
        {rows.map(([tag, nome, tempo], i) => (
          <div key={i} style={{ background: i === 0 ? 'rgba(249,115,22,0.10)' : COLOR.surface, border: `1px solid ${i === 0 ? 'rgba(249,115,22,0.3)' : COLOR.line}`, borderRadius: 12, padding: '12px 14px', opacity: rowSp(6 + i * 4), transform: `translateY(${interpolate(rowSp(6 + i * 4), [0, 1], [18, 0])}px)` }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{ fontSize: 9, fontWeight: 800, color: COLOR.brand, background: 'rgba(249,115,22,0.12)', borderRadius: 5, padding: '2px 6px' }}>{tag}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{nome}</span>
            </div>
            <div style={{ fontSize: 15, fontFamily: fonts.mono, color: GREEN, marginTop: 6, fontVariantNumeric: 'tabular-nums' }}>{tempo}</div>
          </div>
        ))}
      </div>

      {/* painel principal — HERO: countdown gigante */}
      <div style={{ flex: 1, background: COLOR.surface, border: `1px solid ${COLOR.line}`, borderRadius: 20, padding: '34px 42px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle 500px at 30% 40%, rgba(52,211,153,0.07), transparent 70%)` }} />
        <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.24em', color: GREEN }}>● NO PRAZO</div>
        <div style={{ fontSize: 128, fontWeight: 700, fontFamily: fonts.mono, color: GREEN, letterSpacing: '-0.02em', lineHeight: 1.1, textShadow: `0 0 60px ${GREEN}44`, fontVariantNumeric: 'tabular-nums' }}>
          {pad(hh)}<span style={{ opacity: colon }}>:</span>{pad(mm)}<span style={{ opacity: colon }}>:</span>{pad(ss)}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div style={{ fontSize: 13, color: COLOR.ink2 }}>dentro do prazo SLA · OS <b style={{ color: '#fff', fontFamily: fonts.mono }}>#7059780</b></div>
          <div style={{ textAlign: 'right', fontSize: 11, color: COLOR.ink3, lineHeight: 1.7 }}>
            <div>ABERTO EM <b style={{ color: COLOR.ink2 }}>07/07/2026 08:17</b></div>
            <div>ATENDER ATÉ <b style={{ color: '#fff' }}>10/07/2026 08:17</b></div>
          </div>
        </div>
        <div style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: COLOR.ink3, marginBottom: 6 }}>
            <span>SLA · 30H ÚTEIS</span><span style={{ color: GREEN, fontWeight: 700 }}>{barW.toFixed(1)}% consumido</span>
          </div>
          <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden' }}>
            <div style={{ width: `${barW}%`, height: '100%', background: `linear-gradient(90deg, #059669, ${GREEN})` }} />
          </div>
        </div>
      </div>
    </div>
  );
};
```

- [ ] **Step 2: Wiring em `src/cena4/index.tsx`** (import + slot Take 2):

```tsx
import { FeatureTimer } from './FeatureTimer';

<FeatureTake from={T4.F2} to={T4.F3} label="Cronômetro de vencimento · SLA">
  <FeatureTimer t={frame - T4.F2} />
</FeatureTake>
```

- [ ] **Step 3: Verificar**

Run: `npx remotion still src/index.ts Cena4 out/_c4_f170.png --frame=170`
Expected: painel "NO PRAZO" com countdown verde gigante em mono (16:03:29 aprox.), barra SLA parcial, 3 ordens à esquerda.

- [ ] **Step 4: Commit (se git autorizado)**

```bash
git add src/cena4/
git commit -m "feat(cena4): take 2 - cronômetro de vencimento SLA"
```

---

### Task 5: `FeatureEstoque` — Gestão de Estoque (Take 3)

**Files:**
- Create: `src/cena4/FeatureEstoque.tsx`
- Modify: `src/cena4/index.tsx` (slot Take 3)

**Interfaces:**
- Consumes: `useCountUp` de `../anim`; `SPRING`, `STAGGER`; `fonts`; `COLOR`.
- Produces: `FeatureEstoque: React.FC<{ t: number }>`. Referência: `public/refs/controle-de-estqoeu.png` (KPIs 92.265/735/21, alerta 327 ONUs, ranking de barras laranja).

- [ ] **Step 1: Criar `src/cena4/FeatureEstoque.tsx`**

```tsx
import React from 'react';
import { interpolate, spring, useVideoConfig } from 'remotion';
import { fonts } from '../design/fonts';
import { COLOR } from '../design/tokens';
import { SPRING, STAGGER } from '../design/motion';
import { useCountUp } from '../anim';

const BARS: [string, number][] = [
  ['LOGISTICA VVA', 24747], ['LOGISTICA ACZ', 10118], ['WEDSON CORREA', 7202], ['JOCIMAR JESUS', 7089], ['RENATO AUGUSTO', 4415],
];
const MAX = 24747;

export const FeatureEstoque: React.FC<{ t: number }> = ({ t }) => {
  const { fps } = useVideoConfig();
  const sp = (d: number) => spring({ frame: Math.max(0, t - d), fps, config: SPRING.entrance });
  const totalItens = useCountUp(92265);
  const barSp = (i: number) => spring({ frame: Math.max(0, t - 8 - i * STAGGER.tight), fps, config: SPRING.landing });

  return (
    <div style={{ width: 1240, fontFamily: fonts.inter }}>
      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        {[
          ['Total de Itens', totalItens.toLocaleString('pt-BR'), COLOR.brand],
          ['Total de ONUs', '735', '#fff'],
          ['Técnicos Ativos', '21', '#fff'],
          ['ONUs c/ Desligados', '327', COLOR.danger],
        ].map(([label, val, color], i) => (
          <div key={i} style={{ background: COLOR.surface, border: `1px solid ${i === 3 ? 'rgba(225,29,72,0.3)' : COLOR.line}`, borderRadius: 14, padding: '16px 20px', opacity: sp(i * 3), transform: `translateY(${interpolate(sp(i * 3), [0, 1], [20, 0])}px)` }}>
            <div style={{ fontSize: 10, fontWeight: 800, color: COLOR.ink3, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</div>
            <div style={{ fontSize: 30, fontWeight: 800, color: color as string, fontFamily: fonts.mono, marginTop: 6, fontVariantNumeric: 'tabular-nums' }}>{val}</div>
          </div>
        ))}
      </div>

      {/* HERO: ranking com barras que desenham */}
      <div style={{ marginTop: 16, background: COLOR.surface, border: `1px solid ${COLOR.line}`, borderRadius: 18, padding: '24px 30px' }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: '#fff', marginBottom: 16 }}>Ranking de Técnicos <span style={{ color: COLOR.ink3, fontWeight: 600 }}>· por quantidade total</span></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {BARS.map(([nome, val], i) => {
            const p = barSp(i);
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, opacity: p }}>
                <div style={{ width: 150, fontSize: 11, color: COLOR.ink2, textAlign: 'right', fontFamily: fonts.mono }}>{nome}</div>
                <div style={{ flex: 1, height: 20, borderRadius: 6, background: 'rgba(255,255,255,0.04)', overflow: 'hidden' }}>
                  <div style={{ width: `${(val / MAX) * 100 * p}%`, height: '100%', background: `linear-gradient(90deg, #c2410c, ${COLOR.brand})`, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 8 }}>
                    <span style={{ fontSize: 10.5, fontWeight: 800, color: '#fff', fontFamily: fonts.mono }}>{val.toLocaleString('pt-BR')}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
```

- [ ] **Step 2: Wiring em `src/cena4/index.tsx`:**

```tsx
import { FeatureEstoque } from './FeatureEstoque';

<FeatureTake from={T4.F3} to={T4.F4} label="Gestão de Estoque · visão consolidada">
  <FeatureEstoque t={frame - T4.F3} />
</FeatureTake>
```

- [ ] **Step 3: Verificar**

Run: `npx remotion still src/index.ts Cena4 out/_c4_f220.png --frame=220`
Expected: 4 KPIs (92.265 contado, 327 em vermelho), 5 barras laranja desenhadas com valores.

- [ ] **Step 4: Commit (se git autorizado)**

```bash
git add src/cena4/
git commit -m "feat(cena4): take 3 - gestão de estoque"
```

---

### Task 6: `FeatureDecks` — Central de Apresentações (Take 4)

**Files:**
- Create: `src/cena4/FeatureDecks.tsx`
- Modify: `src/cena4/index.tsx` (slot Take 4)

**Interfaces:**
- Consumes: `SPRING`; `fonts`; `COLOR`.
- Produces: `FeatureDecks: React.FC<{ t: number }>`. Referência: `public/refs/painel-apresentacoes.png` (decks "Proposta de Contratação" e "MULTIPLICA D+"; url dmais.palmbook.online).

- [ ] **Step 1: Criar `src/cena4/FeatureDecks.tsx`**

```tsx
import React from 'react';
import { interpolate, spring, useVideoConfig } from 'remotion';
import { fonts } from '../design/fonts';
import { COLOR } from '../design/tokens';
import { SPRING } from '../design/motion';

const DECKS: [string, string, string][] = [
  ['Proposta de Contratação', 'Proposta comercial DMAIS Soluções — apresentação institucional', '📄'],
  ['MULTIPLICA D+', 'Programa de Bonificação e Premiação — DMAIS Soluções', '★'],
];

export const FeatureDecks: React.FC<{ t: number }> = ({ t }) => {
  const { fps } = useVideoConfig();
  const head = spring({ frame: t, fps, config: SPRING.entrance });
  return (
    <div style={{ width: 1100, fontFamily: fonts.inter }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22, opacity: head, transform: `translateY(${interpolate(head, [0, 1], [18, 0])}px)` }}>
        <div style={{ fontSize: 20, fontWeight: 800, color: '#fff' }}>Apresentações</div>
        <div style={{ fontSize: 12, color: COLOR.ink3 }}>Materiais de apoio</div>
        <div style={{ marginLeft: 'auto', fontSize: 11, color: '#10b981', fontWeight: 700 }}>● ao vivo</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {DECKS.map(([title, sub, icon], i) => {
          const p = spring({ frame: Math.max(0, t - 6 - i * 3), fps, config: SPRING.impact });
          return (
            <div key={i} style={{ background: COLOR.surface, border: `1px solid ${COLOR.line}`, borderRadius: 16, overflow: 'hidden', opacity: p, transform: `translateY(${interpolate(p, [0, 1], [34, 0])}px) scale(${interpolate(p, [0, 1], [0.92, 1])})` }}>
              {/* capa do deck */}
              <div style={{ height: 190, background: `linear-gradient(150deg, #1c1114, #0d0b0c)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, borderBottom: `1px solid ${COLOR.line}`, position: 'relative' }}>
                <div style={{ position: 'absolute', top: 0, left: '12%', width: '76%', height: 2, background: `linear-gradient(90deg, transparent, ${COLOR.brand}, transparent)` }} />
                <div style={{ width: 44, height: 44, borderRadius: '50%', background: COLOR.brand, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 19, color: '#fff' }}>{icon}</div>
                <div style={{ fontSize: 19, fontWeight: 800, color: i === 0 ? COLOR.brand : '#fff', letterSpacing: '0.04em', textTransform: 'uppercase' }}>{title}</div>
              </div>
              <div style={{ padding: '16px 20px' }}>
                <div style={{ fontSize: 14.5, fontWeight: 700, color: '#fff' }}>{title}</div>
                <div style={{ fontSize: 11.5, color: COLOR.ink2, marginTop: 5, lineHeight: 1.5 }}>{sub}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 18, fontSize: 11.5, color: COLOR.ink3, fontFamily: fonts.mono, opacity: head }}>dmais.palmbook.online/apresentacoes</div>
    </div>
  );
};
```

- [ ] **Step 2: Wiring em `src/cena4/index.tsx`:**

```tsx
import { FeatureDecks } from './FeatureDecks';

<FeatureTake from={T4.F4} to={T4.MOSAIC} label="Central de apresentações">
  <FeatureDecks t={frame - T4.F4} />
</FeatureTake>
```

- [ ] **Step 3: Verificar**

Run: `npx remotion still src/index.ts Cena4 out/_c4_f260.png --frame=260`
Expected: 2 decks com capas escuras + destaque laranja, url palmbook embaixo.

- [ ] **Step 4: Commit (se git autorizado)**

```bash
git add src/cena4/
git commit -m "feat(cena4): take 4 - central de apresentações"
```

---

### Task 7: Take 5 — Mosaico 2×2 vivo

**Files:**
- Modify: `src/cena4/index.tsx` (slot Take 5)

**Interfaces:**
- Consumes: os 4 componentes `Feature*` com `{ t: number }` (Tasks 3–6). No mosaico cada um recebe `t = frame - T4.<seu take>` (frame local CONTÍNUO — as animações já terminaram a entrada e ficam em idle: countdown ticando, cursores piscando). É isso que garante o critério "miniaturas vivas".
- Produces: bloco JSX do Take 5 (sem novos componentes).

- [ ] **Step 1: Adicionar Take 5 em `src/cena4/index.tsx`** (entre Take 4 e Take 6):

```tsx
{/* TAKE 5 — mosaico 2×2 vivo */}
<Window from={T4.MOSAIC} to={T4.CREDIT}>
  {(() => {
    const mt = frame - T4.MOSAIC;
    const pull = interpolate(mt, [0, 20], [1.9, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.camera });
    const gridIn = interpolate(mt, [0, 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const capSp = interpolate(mt, [14, 26], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.enter });
    const cell: React.CSSProperties = { borderRadius: 14, overflow: 'hidden', border: `1px solid ${COLOR.line}`, background: COLOR.surface, position: 'relative' };
    const shrink: React.CSSProperties = { position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%) scale(0.36)' };
    return (
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: gridIn, transform: `scale(${pull})` }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 16, width: 1360, height: 760 }}>
          <div style={cell}><div style={shrink}><FeatureWhats t={frame - T4.F1} /></div></div>
          <div style={cell}><div style={shrink}><FeatureTimer t={frame - T4.F2} /></div></div>
          <div style={cell}><div style={shrink}><FeatureEstoque t={frame - T4.F3} /></div></div>
          <div style={cell}><div style={shrink}><FeatureDecks t={frame - T4.F4} /></div></div>
        </div>
        <div style={{ marginTop: 30, fontSize: 26, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em', opacity: capSp, transform: `translateY(${interpolate(capSp, [0, 1], [20, 0])}px)` }}>
          Um portal. <span style={{ color: COLOR.brand }}>Toda a operação.</span>
        </div>
      </AbsoluteFill>
    );
  })()}
</Window>
```

- [ ] **Step 2: Verificar**

Run: `npx remotion still src/index.ts Cena4 out/_c4_f300.png --frame=300`
Expected: grade 2×2 com as 4 UIs em miniatura + legenda "Um portal. Toda a operação.".

Run: `npx remotion still src/index.ts Cena4 out/_c4_f330.png --frame=330`
Expected: mesmo mosaico com countdown do timer ~1s menor que no still f300 (prova de "vivo").

- [ ] **Step 3: Commit (se git autorizado)**

```bash
git add src/cena4/
git commit -m "feat(cena4): take 5 - mosaico 2x2 vivo"
```

---

### Task 8: Ajuste da Cena 3 (remover logo final) + documentação + verificação final

**Files:**
- Modify: `src/Cena3.tsx` (remover beat do logo: const `logoRise` e o bloco `<div>` com `<Img src={staticFile('logo.png')} ...>` do Take 4)
- Modify: `DOCUMENTACAO_VIDEO.md` (registrar Cena 4)

**Interfaces:**
- Consumes: nada novo.
- Produces: vídeo com encerramento único (crédito da Cena 4); doc atualizada.

- [ ] **Step 1: Em `src/Cena3.tsx`, deletar** a linha da const `logoRise` e o bloco do logo no final do Take 4:

```tsx
// DELETAR:
const logoRise = spring({ frame: Math.max(0, frame - (t4.s + 95)), fps, config: { damping: 14 } });
// e o bloco:
<div style={{ marginTop: '44px', opacity: logoRise, transform: `translateY(${RISE(logoRise)}px) scale(${interpolate(logoRise, [0, 1], [0.9, 1])})` }}>
  <Img src={staticFile('logo.png')} style={{ height: '38px', objectFit: 'contain', filter: 'drop-shadow(0 0 20px rgba(249,115,22,0.4))' }} />
</div>
```

- [ ] **Step 2: Verificar C3 sem logo**

Run: `npx remotion still src/index.ts Cena3 out/_t8_c3_f565.png --frame=565`
Expected: card do Lenda + frase "É assim que se forja uma lenda." SEM logo abaixo.

- [ ] **Step 3: Atualizar `DOCUMENTACAO_VIDEO.md`** — adicionar linha na tabela de progresso (`Cena 4 — E Tem Muito Mais | cena4/ | 420 | ~14,0s | ✅`) e seção curta descrevendo os 7 takes + crédito, e nota do ajuste da C3 (logo removido).

- [ ] **Step 4: Bateria final de stills (critério 5 da spec — 7 takes)**

```bash
npx remotion still src/index.ts Cena4 out/_c4_final_f60.png --frame=60
npx remotion still src/index.ts Cena4 out/_c4_final_f120.png --frame=120
npx remotion still src/index.ts Cena4 out/_c4_final_f170.png --frame=170
npx remotion still src/index.ts Cena4 out/_c4_final_f220.png --frame=220
npx remotion still src/index.ts Cena4 out/_c4_final_f260.png --frame=260
npx remotion still src/index.ts Cena4 out/_c4_final_f310.png --frame=310
npx remotion still src/index.ts Cena4 out/_c4_final_f400.png --frame=400
```
Expected: 7 stills OK, inspecionados um a um contra os prints.

- [ ] **Step 5: Commit (se git autorizado)**

```bash
git add src/Cena3.tsx DOCUMENTACAO_VIDEO.md out/
git commit -m "feat(cena4): remove logo da C3, documenta cena 4 completa"
```
