import React from 'react';
import { interpolate, spring, useVideoConfig } from 'remotion';
import { fonts } from '../design/fonts';
import { COLOR } from '../design/tokens';
import { SPRING } from '../design/motion';

const GREEN = '#34d399';
const pad = (n: number) => n.toString().padStart(2, '0');

export const FeatureTimer: React.FC<{ t: number }> = ({ t }) => {
  const { fps } = useVideoConfig();
  const enter = spring({ frame: t, fps, config: SPRING.landing });
  const rowSp = (d: number) => spring({ frame: Math.max(0, t - d), fps, config: SPRING.entrance });

  /* countdown vivo: 16:03:30 menos 1s por segundo de vídeo */
  const total = 16 * 3600 + 3 * 60 + 30 - Math.floor(t / fps);
  const hh = Math.floor(total / 3600), mm = Math.floor((total % 3600) / 60), ss = total % 60;
  const colon = Math.floor(t / (0.5 * fps)) % 2 === 0 ? 1 : 0.35;
  const barW = interpolate(spring({ frame: Math.max(0, t - 16), fps, config: SPRING.counter }), [0, 1], [0, 18.6]);

  const rows: [string, string, string][] = [
    ['ME', 'KAELAINE SANTOS FERREIRA', '16:03:30'],
    ['ATIVAÇÃO', 'RICHARD DAVID BALBINO', '17:39:30'],
    ['REPARO', 'JULIERME LOMBARDI', '04:03:30'],
  ];

  return (
    <div style={{ width: 1240, display: 'flex', gap: 22, fontFamily: fonts.inter, opacity: enter, transform: `translateY(${interpolate(enter, [0, 1], [40, 0])}px)` }}>
      {/* lista à esquerda */}
      <div style={{ width: 360, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: COLOR.ink3, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Ordens em aberto · 112</div>
        {rows.map(([tag, nome, tempo], i) => (
          <div key={i} style={{ background: i === 0 ? 'rgba(249,115,22,0.10)' : COLOR.surface, border: `1px solid ${i === 0 ? 'rgba(249,115,22,0.3)' : COLOR.line}`, borderRadius: 12, padding: '12px 14px', opacity: rowSp(8 + i * 6), transform: `translateY(${interpolate(rowSp(8 + i * 6), [0, 1], [18, 0])}px)` }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{ fontSize: 9, fontWeight: 800, color: COLOR.brand, background: 'rgba(249,115,22,0.12)', borderRadius: 5, padding: '2px 6px' }}>{tag}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{nome}</span>
            </div>
            <div style={{ fontSize: 15, fontFamily: fonts.mono, color: GREEN, marginTop: 6, fontVariantNumeric: 'tabular-nums' }}>{tempo}</div>
          </div>
        ))}
      </div>

      {/* painel principal — HERO: countdown gigante */}
      <div style={{ flex: 1, background: COLOR.surface, border: `1px solid ${COLOR.line}`, borderRadius: 20, padding: '34px 42px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle 500px at 30% 40%, rgba(52,211,153,0.07), transparent 70%)` }} />
        <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.24em', color: GREEN }}>● NO PRAZO</div>
        <div style={{ fontSize: 128, fontWeight: 700, fontFamily: fonts.mono, color: GREEN, letterSpacing: '-0.02em', lineHeight: 1.1, textShadow: `0 0 60px ${GREEN}44`, fontVariantNumeric: 'tabular-nums' }}>
          {pad(hh)}<span style={{ opacity: colon }}>:</span>{pad(mm)}<span style={{ opacity: colon }}>:</span>{pad(ss)}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div style={{ fontSize: 13, color: COLOR.ink2 }}>dentro do prazo SLA · OS <b style={{ color: '#fff', fontFamily: fonts.mono }}>#7059780</b></div>
          <div style={{ textAlign: 'right', fontSize: 11, color: COLOR.ink3, lineHeight: 1.7 }}>
            <div>ABERTO EM <b style={{ color: COLOR.ink2 }}>07/07/2026 08:17</b></div>
            <div>ATENDER ATÉ <b style={{ color: '#fff' }}>10/07/2026 08:17</b></div>
          </div>
        </div>
        <div style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: COLOR.ink3, marginBottom: 6 }}>
            <span>SLA · 30H ÚTEIS</span><span style={{ color: GREEN, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{barW.toFixed(1)}% consumido</span>
          </div>
          <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden' }}>
            <div style={{ width: `${barW}%`, height: '100%', background: `linear-gradient(90deg, #059669, ${GREEN})` }} />
          </div>
        </div>
      </div>
    </div>
  );
};
