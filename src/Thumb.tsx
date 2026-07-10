import React from 'react';
import { AbsoluteFill } from 'remotion';
import { COLOR } from './design/tokens';
import { fonts } from './design/fonts';

/* THUMB do post do LinkedIn — só o lockup dos nomes, centralizado e grande.
   Render: npx remotion still src/index.ts Thumb out/thumb-linkedin.png --scale=2 */
export const ThumbLinkedIn: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#050408', justifyContent: 'center', alignItems: 'center', fontFamily: fonts.mono }}>
    <div style={{ fontSize: 54, fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.94)', whiteSpace: 'nowrap' }}>
      Metodologia Palmbook <span style={{ color: COLOR.brand }}>→</span> Portal DMAIS
    </div>
  </AbsoluteFill>
);
