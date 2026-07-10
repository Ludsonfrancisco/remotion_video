import { Easing } from 'remotion';

/* Motion Design System — lei do projeto.
   Nenhum spring config inline nas cenas; nenhum interpolate de câmera sem EASE.camera;
   nenhum contador fora de SPRING.counter. */

export const SPRING = {
  /** entradas de UI — snappy, overshoot leve */
  entrance: { damping: 14, stiffness: 110, mass: 0.9 },
  /** pousos pesados (cards hero) */
  landing: { damping: 13, stiffness: 90 },
  /** contadores e valores — crítico-amortecido, NUNCA passa do valor */
  counter: { damping: 200 },
  /** clique / impacto */
  impact: { damping: 10, stiffness: 180 },
} as const;

export const EASE = {
  /** câmera — toda câmera tem massa; linear é proibido */
  camera: Easing.bezier(0.65, 0, 0.35, 1),
  /** saídas — acelera para fora */
  exit: Easing.bezier(0.4, 0, 1, 1),
  /** entradas não-spring */
  enter: Easing.bezier(0, 0, 0.2, 1),
} as const;

/** Durações em frames @30fps */
export const DUR = { fast: 8, base: 14, slow: 24, camera: 40 } as const;

/** Stagger entre elementos irmãos, em frames */
export const STAGGER = { tight: 4, base: 8, dramatic: 26 } as const;
