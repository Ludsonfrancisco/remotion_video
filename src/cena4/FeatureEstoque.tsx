import React from 'react';
import { interpolate, spring, useVideoConfig } from 'remotion';
import { fonts } from '../design/fonts';
import { COLOR } from '../design/tokens';
import { SPRING, STAGGER } from '../design/motion';

const BARS: [string, number][] = [
  ['LOGISTICA VVA', 24747], ['LOGISTICA ACZ', 10118], ['WEDSON CORREA', 7202], ['JOCIMAR JESUS', 7089], ['RENATO AUGUSTO', 4415],
];
const MAX = 24747;

export const FeatureEstoque: React.FC<{ t: number }> = ({ t }) => {
  const { fps } = useVideoConfig();
  const sp = (d: number) => spring({ frame: Math.max(0, t - d), fps, config: SPRING.entrance });
  /* count-up RELATIVO a t (frame local do take) — critico-amortecido, sem overshoot. */
  const countP = spring({ frame: Math.max(0, t - 6), fps, config: SPRING.counter });
  const totalItens = Math.round(interpolate(countP, [0, 1], [0, 92265]));
  const barSp = (i: number) => spring({ frame: Math.max(0, t - 12 - i * STAGGER.tight), fps, config: SPRING.landing });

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
          <div key={i} style={{ background: COLOR.surface, border: `1px solid ${i === 3 ? 'rgba(225,29,72,0.3)' : COLOR.line}`, borderRadius: 14, padding: '16px 20px', opacity: sp(i * 5), transform: `translateY(${interpolate(sp(i * 5), [0, 1], [20, 0])}px)` }}>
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
