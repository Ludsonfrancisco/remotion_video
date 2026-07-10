import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { none } from '@remotion/transitions/none';
import { Cena1_CentroDeComando } from './Cena1';
import { Cena2_Financeiro } from './Cena2';
import { Cena3_Excelencia } from './Cena3';
import { Cena4_TemMuitoMais } from './cena4';
import { SoundLayer } from './audio/SoundLayer';
import { COLOR } from './design/tokens';
import { fonts } from './design/fonts';
import { Embers } from './anim';

/* CAPA — frame 0 do vídeo (vira thumbnail no WhatsApp/YouTube).
   Texto 100% visível desde o frame 0; só um drift sutil de escala + brasas. */
const Cover: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 45], [1, 1.03], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: '#050408', justifyContent: 'center', alignItems: 'center', fontFamily: fonts.inter }}>
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle 700px at 50% 55%, rgba(249,115,22,0.10), transparent 65%)' }} />
      <Embers frame={frame + 40} intensity={0.12} count={6} />
      <div style={{ textAlign: 'center', transform: `scale(${drift})` }}>
        <div style={{ fontSize: 72, fontWeight: 800, letterSpacing: '-0.02em', color: '#fff', textShadow: '0 0 60px rgba(249,115,22,0.25)' }}>
          Ludson Correa
        </div>
        <div style={{ marginTop: 24, fontSize: 16, fontWeight: 600, letterSpacing: '0.42em', textTransform: 'uppercase', color: COLOR.ink2, fontFamily: fonts.mono }}>
          um projeto palmbook
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* Composição master — capa + 4 cenas com transições.
   CAPA → fade → C1 → fade → C2 → corte seco (match cut) → C3 → slide → C4.
   Offsets (para o SoundLayer): C1=33 · C2=313 · C3=737 · C4=1313 · total 2248. */
export const Master: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#0b0a0d' }}>
      <TransitionSeries
        layout={"none"}>
        {/* CAPA (45f) */}
        <TransitionSeries.Sequence durationInFrames={45}>
          <Cover />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          timing={linearTiming({ durationInFrames: 12 })}
          presentation={fade()}
        />

        {/* CENA 1 — Centro de Comando (300f) */}
        <TransitionSeries.Sequence durationInFrames={300}>
          <Cena1_CentroDeComando />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          timing={linearTiming({ durationInFrames: 20 })}
          presentation={fade()}
        />

        {/* CENA 2 — Inteligência Financeira (425f) */}
        <TransitionSeries.Sequence durationInFrames={425}>
          <Cena2_Financeiro />
        </TransitionSeries.Sequence>

        {/* C2 → C3: preto+silêncio já vem da C2; corte seco. */}
        <TransitionSeries.Transition
          timing={linearTiming({ durationInFrames: 1 })}
          presentation={none()}
        />

        {/* CENA 3 — O Peso da Excelência (931f) */}
        <TransitionSeries.Sequence durationInFrames={931}>
          <Cena3_Excelencia />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          timing={linearTiming({ durationInFrames: 24 })}
          presentation={slide({ direction: 'from-right' })}
        />

        {/* CENA 4 — E Tem Muito Mais (980f, features com respiro) */}
        <TransitionSeries.Sequence durationInFrames={980}>
          <Cena4_TemMuitoMais />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      {/* Camada de sound design — SFX + BGM em 3 atos. */}
      <SoundLayer />
    </AbsoluteFill>
  );
};
