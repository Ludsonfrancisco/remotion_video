/* Design tokens — fonte única de verdade para cor, raio e tipo.
   Regra: nenhuma cena declara cor hexadecimal própria fora deste arquivo. */

export const COLOR = {
  /** ÚNICO fundo, todas as cenas (era #0a0a0c na C1 e #0c0b0e nas C2/C3) */
  bg: '#0b0a0d',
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

export const TYPE = {
  xs: 10, s: 12, base: 14, m: 18, l: 24, xl: 32,
  h3: 44, h2: 60, h1: 80, mega: 104,
} as const;

/** Espaçamento — múltiplos de 8 apenas. */
export const space = (n: number) => n * 8;
