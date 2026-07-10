import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, spring, useVideoConfig } from 'remotion';
import { COLOR } from '../design/tokens';
import { fonts } from '../design/fonts';
import { EASE, SPRING } from '../design/motion';
import { Embers, RevealText, TypeText, bump } from '../anim';
import { T4 } from './timeline';
import { FeatureWhats } from './FeatureWhats';
import { FeatureTimer } from './FeatureTimer';
import { FeatureEstoque } from './FeatureEstoque';
import { FeatureDecks } from './FeatureDecks';

/* Janela de exibição de um take: monta só no intervalo (perf) */
const Window: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  if (frame < from - 2 || frame >= to + 2) return null;
  return <>{children}</>;
};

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

export const Cena4_TemMuitoMais: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  /* TAKE 0 — pausa + reveal */
  const pushIn = interpolate(frame, [0, T4.F1], [1.0, 1.03], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.camera,
  });
  const revealOut = interpolate(frame, [T4.F1 - 8, T4.F1], [1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.exit,
  });

  /* TAKE 6 — crédito */
  const creditIn = interpolate(frame, [T4.CREDIT, T4.CREDIT + 14], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(frame, [T4.END - 24, T4.END], [1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.exit,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLOR.bg, color: COLOR.ink, fontFamily: fonts.inter, overflow: 'hidden' }}>
      {/* vinheta global da cena */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle 900px at 50% 50%, transparent 45%, rgba(0,0,0,0.55) 100%)', zIndex: 40, pointerEvents: 'none' }} />

      {/* PAUSE — efeito "acabou" (tela preta + iris close, ~1s) + silêncio (~1,5s) */}
      <Window from={T4.PAUSE} to={T4.SILENCE_END}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', background: '#000', zIndex: 60 }}>
          {/* iris close: veil escuro que contrai lentamente até o centro */}
          {(() => {
            const iris = interpolate(frame, [0, T4.SILENCE_END], [1800, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            return (
              <div style={{
                position: 'absolute', inset: 0,
                background: `radial-gradient(circle ${iris}px at 50% 50%, transparent 0%, transparent 40%, #000 70%)`,
              }} />
            );
          })()}
          {/* (micro-toque "— FIM —" removido a pedido do diretor: só o iris close) */}
        </AbsoluteFill>
      </Window>

      {/* TAKE 0 — pausa pós-Lenda + "E tem muito mais..." (digitação letra-a-letra) */}
      <Window from={T4.REVEAL} to={T4.F1}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', transform: `scale(${pushIn})`, opacity: revealOut }}>
          <Embers frame={frame} intensity={0.15} count={8} />
          <div style={{ textAlign: 'center' }}>
            {(() => {
              const cps = 8;                              // ~8 chars/sec
              const delay = T4.REVEAL + 6;
              const chars = Math.max(0, Math.floor(((frame - delay) / fps) * cps));
              const full = 'E tem muito mais...';
              const shown = full.slice(0, chars);
              const done = chars >= full.length;
              const blink = Math.floor(frame / (0.4 * fps)) % 2 === 0;
              const renderChar = (ch: string, i: number) => {
                // "mais..." começa no índice 12 ('E tem muito ' = 12 chars) — esses ficam laranja
                const isAccent = i >= 12;
                return <span key={i} style={{ color: isAccent ? COLOR.brand : '#fff' }}>{ch}</span>;
              };
              return (
                <span style={{ fontFamily: fonts.mono, fontSize: 84, fontWeight: 800, letterSpacing: '-0.03em', whiteSpace: 'pre' }}>
                  {shown.split('').map(renderChar)}
                  {!done && blink ? <span style={{ color: COLOR.brand }}>|</span> : null}
                </span>
              );
            })()}
          </div>
        </AbsoluteFill>
      </Window>

      {/* TAKE 1..4 — features (Tasks 3–6) */}
      <FeatureTake from={T4.F1} to={T4.F2} label="Backlog automatizado · WhatsApp">
        <FeatureWhats t={frame - T4.F1} />
      </FeatureTake>

      <FeatureTake from={T4.F2} to={T4.F3} label="Cronômetro de vencimento · SLA">
        <FeatureTimer t={frame - T4.F2} />
      </FeatureTake>

      <FeatureTake from={T4.F3} to={T4.F4} label="Gestão de Estoque · visão consolidada">
        <FeatureEstoque t={frame - T4.F3} />
      </FeatureTake>

      <FeatureTake from={T4.F4} to={T4.MOSAIC} label="Central de apresentações">
        <FeatureDecks t={frame - T4.F4} />
      </FeatureTake>

      {/* TAKE 5 — mosaico 2×2 vivo */}
      <Window from={T4.MOSAIC} to={T4.CREDIT}>
        {(() => {
          const mt = frame - T4.MOSAIC;
          const pull = interpolate(mt, [0, 28], [1.9, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.camera });
          const gridIn = interpolate(mt, [0, 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
          const capSp = interpolate(mt, [20, 34], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.enter });
          const cell: React.CSSProperties = { borderRadius: 14, overflow: 'hidden', border: `1px solid ${COLOR.line}`, background: COLOR.surface, position: 'relative' };
          const shrink: React.CSSProperties = { position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%) scale(0.46)' };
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

      {/* TAKE 6 — crédito */}
      <Window from={T4.CREDIT} to={T4.END}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', background: '#050408', opacity: creditIn * fadeOut, zIndex: 30 }}>
          <Embers frame={frame} intensity={0.08} count={3} />
          <div style={{ textAlign: 'center' }}>
            <RevealText
              delay={T4.CREDIT + 10}
              lines={[
                <span style={{ fontSize: 64, fontWeight: 800, letterSpacing: '-0.02em', color: '#fff' }}>Ludson Correa</span>,
              ]}
            />
            <RevealText
              delay={T4.CREDIT + 28}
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
