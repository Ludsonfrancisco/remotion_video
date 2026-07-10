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
