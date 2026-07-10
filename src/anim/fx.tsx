import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLOR } from '../design/tokens';
import { fonts } from '../design/fonts';
import { SPRING } from '../design/motion';

export type Pt = { x: number; y: number };

/* Anel de impacto em expansão (substitui os ripples duplicados nas cenas).
   Posicionar dentro de um pai `position: relative/absolute`; centra em (x, y).
   Adaptado de digbenjamins/remotion-animation. `delay` em frames. */
export const Shockwave: React.FC<{
  x: number;
  y: number;
  delay: number;
  color?: string;
  size?: number;
}> = ({ x, y, delay, color = COLOR.brand, size = 260 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame - delay, [0, 0.7 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  if (p <= 0 || p >= 1) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: '50%',
        border: `4px solid ${color}`,
        opacity: (1 - p) * 0.9,
        transform: `scale(${0.15 + p * 1.45})`,
        pointerEvents: 'none',
      }}
    />
  );
};

/* Digitação caractere a caractere com cursor de bloco piscando.
   cps = caracteres por segundo (timing derivado de fps, não de frames fixos). */
export const TypeText: React.FC<{
  text: string;
  delay: number;
  cps?: number;
  color?: string;
  cursor?: boolean;
  fontSize?: number;
  wrap?: boolean;
  frame?: number;
}> = ({ text, delay, cps = 40, color = COLOR.ink, cursor = true, fontSize = 26, wrap = false, frame: frameProp }) => {
  const absFrame = useCurrentFrame();
  const frame = frameProp ?? absFrame;
  const { fps } = useVideoConfig();
  const chars = Math.max(0, Math.floor(((frame - delay) / fps) * cps));
  const done = chars >= text.length;
  const blink = Math.floor(frame / (0.4 * fps)) % 2 === 0;
  if (frame < delay) return null;
  return (
    <span
      style={{
        fontFamily: fonts.mono,
        fontSize,
        color,
        whiteSpace: wrap ? 'pre-wrap' : 'pre',
        overflowWrap: wrap ? 'break-word' : undefined,
      }}
    >
      {text.slice(0, chars)}
      {cursor && !done && blink ? <span style={{ color: COLOR.brand }}>▌</span> : null}
    </span>
  );
};

/* Pulso triangular com pico suavizado (smoothstep) — para "bumps" de escala
   num beat. Retorna 0→1→0 centrado em `at` (frames), meia-largura `w`. */
export const bump = (frame: number, at: number, w: number) => {
  const t = 1 - Math.abs(frame - at) / w;
  const c = Math.max(0, t);
  return c * c * (3 - 2 * c);
};

/* Contador crítico-amortecido: NUNCA passa do valor final (dinheiro/notas
   não podem exibir overshoot). Usar no lugar de spring sub-amortecido. */
export const useCountUp = (to: number, delay = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - delay), fps, config: SPRING.counter });
  return Math.round(interpolate(p, [0, 1], [0, to]));
};

/* Formata centavos como BRL — mata os centavos hard-coded em string. */
export const formatBRL = (cents: number) =>
  (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
