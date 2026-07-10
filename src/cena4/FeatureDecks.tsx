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
        <div style={{ marginLeft: 'auto', fontSize: 11, color: COLOR.money, fontWeight: 700 }}>● ao vivo</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {DECKS.map(([title, sub, icon], i) => {
          const p = spring({ frame: Math.max(0, t - 10 - i * 6), fps, config: SPRING.impact });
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
