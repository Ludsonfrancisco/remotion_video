import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING } from '../design/motion';

/* Entrada por escala com física. Default snappy (SPRING.entrance);
   passe SPRING.landing / SPRING.impact conforme o peso do elemento.
   Adaptado de digbenjamins/remotion-animation. `delay` em frames. */
export const SpringIn: React.FC<{
  children: React.ReactNode;
  delay?: number;
  config?: Parameters<typeof spring>[0]['config'];
  style?: React.CSSProperties;
}> = ({ children, delay = 0, config = SPRING.entrance, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({ frame: frame - delay, fps, config });
  return <div style={{ ...style, transform: `scale(${scale})` }}>{children}</div>;
};
