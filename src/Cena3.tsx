import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile } from 'remotion';
import React from 'react';
import { Users, Activity, Gauge, Ticket, Package, Pencil } from 'lucide-react';
import { fonts } from './design/fonts';
import { COLOR } from './design/tokens';
import { Embers } from './anim';
import { EASE } from './design/motion';

/* ============================================================
   CENA 3 — "O PESO DA EXCELÊNCIA"  (Case de Sucesso)
   ------------------------------------------------------------
   TAKE 1 (0-175)   BRIDGE — title "Equipe Técnica" + frase ANTES do clique (Drop m55) → reveal dashboard
   TAKE 2 (175-300) EQUIPE — KPIs (esq) + grid de cards autênticos do portal (dir)
   TAKE 3 (300-465) A FÓRMULA — anel dos 7 pesos → frase embaixo → espera 1,5s → zoom nela
   TAKE 4 (465-575) O LENDA — Flavio Mendes coroado
   ============================================================ */

const CRITERIA = [
  { name: 'Produtividade', short: 'R$ 1.066,59', sub: 'meta R$ 841,02 · acima', weight: 30, color: '#f97316' },
  { name: 'Qualidade da Instalação', short: '100%', sub: 'aprovado', weight: 15, color: '#10b981' },
  { name: 'Qualidade no Reparo', short: '100%', sub: 'aprovado', weight: 15, color: '#34d399' },
  { name: 'Prazo Instalação', short: '100%', sub: 'no prazo', weight: 13, color: '#facc15' },
  { name: 'Prazo Reparo', short: '100%', sub: 'no prazo', weight: 13, color: '#fde68a' },
  { name: 'Start do Dia', short: '09:12', sub: 'média de início', weight: 10, color: '#a78bfa' },
  { name: 'Dias Trabalhados', short: '23/24', sub: 'presença', weight: 5, color: '#38bdf8' },
];
const TOTAL_W = CRITERIA.reduce((s, c) => s + c.weight, 0);

/* Estilos por tier — réplica fiel do portal (technicians.html) */
const TIER = {
  lenda:  { border: 'linear-gradient(160deg,#f97316,#e11d48 55%,rgba(251,191,36,.55))', core: 'linear-gradient(175deg,#1c1114,#0d0b0c)', label: '#fb923c', foto: 'linear-gradient(160deg,#FFD9B8,#FEC5CC)', img: 'img/card-lenda.png' },
  ouro:   { border: 'linear-gradient(160deg,rgba(251,191,36,.8),rgba(180,83,9,.4) 60%,rgba(255,255,255,.06))', core: 'linear-gradient(175deg,#1a1508,#0d0c09)', label: '#fcd34d', foto: 'linear-gradient(160deg,#FBE8A6,#EFD177)', img: 'img/card-ouro.png' },
  prata:  { border: 'linear-gradient(160deg,rgba(203,213,225,.6),rgba(100,116,139,.28) 60%,rgba(255,255,255,.05))', core: 'linear-gradient(175deg,#14161a,#0c0c0e)', label: '#cbd5e1', foto: 'linear-gradient(160deg,#E7EDF4,#C4D0DE)', img: 'img/card-prata.png' },
  bronze: { border: 'linear-gradient(160deg,rgba(180,83,9,.65),rgba(120,53,15,.32) 60%,rgba(255,255,255,.05))', core: 'linear-gradient(175deg,#191007,#0d0b09)', label: '#d99b6c', foto: 'linear-gradient(160deg,#F0DCBB,#D9B98D)', img: 'img/card-bronze.png' },
};

const TEAM = [
  { name: 'Flavio Mendes', mat: 'flavio.m.dmais', code: 'FM', nota: 99, tier: 'lenda', estoque: 142, delta: 2.1 },
  { name: 'Ricardo Almeida', mat: 'ricardo.a.dmais', code: 'RA', nota: 96, tier: 'lenda', estoque: 128, delta: 1.4 },
  { name: 'Bruno Carvalho', mat: 'bruno.c.dmais', code: 'BC', nota: 94, tier: 'ouro', estoque: 115, delta: 0.8 },
  { name: 'Diego Martins', mat: 'diego.m.dmais', code: 'DM', nota: 92, tier: 'ouro', estoque: 108, delta: -0.3 },
  { name: 'Felipe Rocha', mat: 'felipe.r.dmais', code: 'FR', nota: 91, tier: 'ouro', estoque: 101, delta: 1.1 },
  { name: 'Gustavo Lima', mat: 'gustavo.l.dmais', code: 'GL', nota: 88, tier: 'ouro', estoque: 96, delta: 0.5 },
  { name: 'Lucas Fernandes', mat: 'lucas.f.dmais', code: 'LF', nota: 78, tier: 'prata', estoque: 84, delta: -1.2 },
  { name: 'Marcelo Dias', mat: 'marcelo.d.dmais', code: 'MD', nota: 72, tier: 'prata', estoque: 77, delta: 0.4 },
];

const RISE = (s: number) => interpolate(s, [0, 1], [40, 0]);

const MouseCursor: React.FC<{ x: number; y: number; scale: number; opacity: number }> = ({ x, y, scale, opacity }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${scale}) translate(-2px,-2px)`, opacity, zIndex: 999, pointerEvents: 'none' }}>
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" style={{ filter: 'drop-shadow(0 3px 8px rgba(0,0,0,0.7))' }}>
      <path d="M4.5 3v15.2l4.2-4.2 3.6 6.8 2.2-1.2-3.6-6.8h5.1L4.5 3z" fill="white" stroke="#050507" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  </div>
);

const Crown: React.FC<{ progress: number }> = ({ progress }) => {
  const rays = Array.from({ length: 18 }, (_, i) => {
    const ang = (i / 18) * Math.PI * 2;
    const dist = 60 + progress * 180;
    return { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist, i };
  });
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
      {rays.map(r => (
        <div key={r.i} style={{ position: 'absolute', width: 3, height: 3, borderRadius: '50%', background: '#fdba74', transform: `translate(${r.x}px,${r.y}px)`, opacity: progress * 0.8, boxShadow: '0 0 8px #f97316' }} />
      ))}
    </div>
  );
};

/* Card autêntico do portal */
const TierCard: React.FC<{ tech: typeof TEAM[0]; sp: number; frame: number; }> = ({ tech, sp, frame }) => {
  const ts = TIER[tech.tier as keyof typeof TIER];
  const isLenda = tech.tier === 'lenda';
  const fireOp = isLenda ? interpolate(frame, [265, 305], [0, 0.5], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
  return (
    <div style={{ position: 'relative', borderRadius: 18, padding: 1.5, background: ts.border, opacity: sp, transform: `translateY(${RISE(sp)}px) scale(${interpolate(sp, [0, 1], [0.9, 1])})` }}>
      {isLenda && fireOp > 0 && (
        <div style={{ position: 'absolute', inset: '-8px -10px -6px -10px', pointerEvents: 'none', opacity: fireOp, borderRadius: 22 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 65% 80% at 50% 100%, rgba(249,115,22,0.5), transparent 70%)', filter: 'blur(5px)' }} />
          <Embers frame={frame} intensity={0.4} count={6} />
        </div>
      )}
      <div style={{ position: 'relative', borderRadius: 16.5, background: ts.core, padding: '12px 13px 10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ position: 'absolute', top: 7, right: 7, color: 'rgba(255,255,255,0.3)' }}><Pencil size={11} /></div>
        {/* top: nota + retrato */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
          <div>
            <div style={{ fontFamily: fonts.grotesk, fontSize: 38, fontWeight: 700, lineHeight: 0.88, letterSpacing: '-0.045em', color: '#fff' }}>{tech.nota}</div>
            <div style={{ fontSize: 8.5, fontWeight: 800, letterSpacing: '0.22em', textTransform: 'uppercase', marginTop: 5, color: ts.label }}>{tech.tier}</div>
            <div style={{ fontSize: 9, fontWeight: 700, marginTop: 3, color: tech.delta >= 0 ? '#10b981' : '#f87171' }}>{tech.delta >= 0 ? '▲' : '▼'} {Math.abs(tech.delta).toFixed(1)}</div>
          </div>
          <div style={{ width: 52, height: 52, borderRadius: 13, overflow: 'hidden', flexShrink: 0, background: ts.foto, boxShadow: 'inset 0 0 0 1px rgba(15,23,42,.1)' }}>
            <Img src={staticFile(ts.img)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 14%' }} />
          </div>
        </div>
        {/* nome */}
        <div>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{tech.name}</div>
          <div style={{ fontSize: 9.5, color: 'rgba(255,255,255,0.4)', marginTop: 2, fontFamily: fonts.mono }}>{tech.mat}</div>
        </div>
        {/* footer chips + dot */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 'auto', paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 9, fontWeight: 600, color: 'rgba(255,255,255,0.6)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, padding: '3px 6px' }}><Package size={9} /> Estoque <b style={{ color: '#fff' }}>{tech.estoque}</b></span>
          <span style={{ fontSize: 9, fontWeight: 600, color: 'rgba(255,255,255,0.5)', fontFamily: fonts.mono }}>{tech.code}</span>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', marginLeft: 'auto', boxShadow: '0 0 8px rgba(16,185,129,.4)' }} />
        </div>
      </div>
    </div>
  );
};

export const Cena3_Excelencia: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  /* Takes esticados (rodada final do diretor):
     T1 +60f (bridge lê 2s antes do clique) · T2 +45f · T3 +105f (ponte +2s, zoom +1,5s) · T4 +81f (frase 4,7s) */
  const t1 = { s: 0, e: 235 };
  const t2 = { s: 235, e: 405 };
  const t3 = { s: 405, e: 675 };
  const t4 = { s: 675, e: 931 };

  const camScale = interpolate(frame, [0, 115, 235, 405, 675, 735, 931], [1.0, 1.12, 1.0, 0.95, 0.96, 1.15, 1.17], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const camX = interpolate(frame, [0, 115, 235, 405, 931], [0, 120, 0, 20, -8], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const camY = interpolate(frame, [0, 115, 235, 405, 675, 735, 931], [0, 70, 0, 15, -90, -150, -165], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const o1 = interpolate(frame, [t1.s, t1.s + 8, t1.e - 10, t1.e], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const o2 = interpolate(frame, [t2.s - 6, t2.s + 12, t2.e - 12, t2.e], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const o3 = interpolate(frame, [t3.s - 6, t3.s + 12, t3.e - 6, t3.e], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const o4 = interpolate(frame, [t4.s - 6, t4.s + 14, t4.e], [0, 1, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  /* TAKE 1 — BRIDGE NARRATIVO: frase visível 2s; mouse clica COM msg visível; msg some depois */
  const cursorAppear = 95, clickFrame = 115; // texto lê ~2s sozinho antes do cursor/clique
  const cursorOpacity = interpolate(frame, [cursorAppear, cursorAppear + 8, t1.e - 20, t1.e - 8], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cursorMove = spring({ frame: Math.max(0, frame - cursorAppear), fps, config: { damping: 18, stiffness: 60 } });
  const cursorX = interpolate(cursorMove, [0, 1], [1100, 372], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cursorY = interpolate(cursorMove, [0, 1], [640, 24], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const clickAnim = spring({ frame: Math.max(0, frame - clickFrame), fps, config: { damping: 10, stiffness: 120 } });
  const cursorScale = interpolate(clickAnim, [0, 0.5, 1], [1, 0.82, 1], { extrapolateRight: 'clamp' });
  const ripple = interpolate(frame, [clickFrame, clickFrame + 16], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const rippleScale = interpolate(ripple, [0, 1], [0.2, 2.6]);
  const rippleOp = interpolate(ripple, [0, 0.8, 1], [0.85, 0.85, 0]);
  const navActive = frame >= clickFrame;

  /* Dashboard desfocado durante a frase; clarifica gradativamente após o clique */
  /* após o clique o dashboard (cabeçalho incluso) fica NÍTIDO — o desfoque
     que protege a leitura vive no painel de vidro atrás do texto-bridge */
  const dashBlur = interpolate(frame, [0, 18, clickFrame, clickFrame + 28], [16, 16, 16, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const dashDim = interpolate(frame, [0, 18, clickFrame, clickFrame + 28], [0.22, 0.22, 0.22, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  /* Copy: entra m4, VISÍVEL até m80 (bem depois do clique m55). SOME em m95 */
  const copyOp = interpolate(frame, [4, 16, t1.e - 6, t1.e], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }); // +0,4s de hold no texto
  const titleRise = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 90 } });
  const copyRise = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 13, stiffness: 80 } });
  const copyRise2 = spring({ frame: Math.max(0, frame - 26), fps, config: { damping: 13, stiffness: 80 } });

  /* TAKE 2 */
  const teamHead = spring({ frame: Math.max(0, frame - t2.s), fps, config: { damping: 14 } });
  const kpiSpr = [t2.s + 6, t2.s + 14, t2.s + 22, t2.s + 30].map(d => spring({ frame: Math.max(0, frame - d), fps, config: { damping: 14 } }));
  const kpiBase = spring({ frame: Math.max(0, frame - t2.s), fps, config: { damping: 16, stiffness: 55 } });
  const kpiVals = { tec: Math.floor(interpolate(kpiBase, [0, 1], [0, 28])), sla: interpolate(kpiBase, [0, 1], [70, 98.4]), os: Math.floor(interpolate(kpiBase, [0, 1], [0, 524])) };
  const cardSpr = TEAM.map((_, i) => spring({ frame: Math.max(0, frame - (t2.s + 16 + i * 7)), fps, config: { damping: 13, stiffness: 90 } }));

  /* TAKE 3 */
  const ringIntro = spring({ frame: Math.max(0, frame - t3.s - 6), fps, config: { damping: 14 } });
  const C = 2 * Math.PI * 130;
  let acc = 0;
  const segs = CRITERIA.map((c) => { const frac = c.weight / TOTAL_W; const start = acc; acc += frac; return { ...c, frac, start }; });
  const segSprings = segs.map((_, i) => spring({ frame: Math.max(0, frame - (t3.s + 14 + i * 10)), fps, config: { damping: 13, stiffness: 85 } }));
  const center100 = spring({ frame: Math.max(0, frame - (t3.s + 80)), fps, config: { damping: 12, stiffness: 110 } });
  const formulaBridge = spring({ frame: Math.max(0, frame - t3.s), fps, config: { damping: 14 } });
  const phraseAppear = interpolate(frame, [t3.s + 88, t3.s + 104], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  /* zoom antecipado (110) → chega em 137 e SEGURA ~1s (28f) até o fim do take */
  /* ponte "como essas notas nascem" ganha +2s; zoom em +152 → chega em +179
     e SEGURA 91f (~3s) na frase em destaque */
  const restFade = interpolate(frame, [t3.s + 152, t3.s + 167], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const zoomProg = interpolate(frame, [t3.s + 152, t3.s + 179], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const contentScale = interpolate(zoomProg, [0, 1], [1, 2.4]);
  const contentY = interpolate(zoomProg, [0, 1], [0, -200]);

  /* TAKE 4 */
  const champCard = spring({ frame: Math.max(0, frame - (t4.s + 6)), fps, config: { damping: 12, stiffness: 65 } });
  const fireIgnite = interpolate(frame, [t4.s + 12, t4.s + 50], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const fireFlicker = 0.82 + 0.18 * Math.sin(frame * 0.35) + 0.06 * Math.sin(frame * 0.9);
  const gradeCount = Math.floor(interpolate(spring({ frame: Math.max(0, frame - (t4.s + 30)), fps, config: { damping: 16, stiffness: 55 } }), [0, 1], [0, 99]));
  const crownProgress = interpolate(frame, [t4.s + 65, t4.s + 100], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const champCopy = spring({ frame: Math.max(0, frame - (t4.s + 72)), fps, config: { damping: 14 } });
  /* frase-lenda CRESCE continuamente após pousar (destaque de encerramento) */
  const champGrow = interpolate(frame, [t4.s + 78, t4.e], [1, 1.22], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.camera });
  /* ZOOM DE DESTAQUE na frase (drop já aconteceu na entrada do card):
     câmera mergulha na frase em 537→557 e SEGURA ~2s; card esmaece p/ trás */
  const phraseZoom = interpolate(frame, [t4.s + 72, t4.s + 92], [1, 1.55], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.camera });
  const cardRecede = interpolate(frame, [t4.s + 72, t4.s + 90], [1, 0.22], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  /* PULSO "ofegante" da frase durante o hold: respiração leve (~0,9s por ciclo),
     só depois do zoom assentar — acompanha o SFX de respiração no SoundLayer */
  const breatheGate = interpolate(frame, [t4.s + 92, t4.s + 106], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const breathe = 1 + 0.03 * Math.sin(frame * 0.24) * breatheGate;

  const cx = 0, cy = 0, r = 130;

  return (
    <AbsoluteFill style={{ backgroundColor: COLOR.bg, color: COLOR.ink, fontFamily: fonts.inter, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${camScale}) translate(${camX}px, ${camY}px)` }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)`, backgroundSize: '40px 40px', opacity: 0.5 }} />
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle 800px at 50% 120%, rgba(249,115,22,0.05), transparent 60%)' }} />
      </div>

      {/* ============ TAKE 1 — ABERTURA ============ */}
      <AbsoluteFill style={{ display: (frame < t1.s - 6 || frame > t1.e) ? 'none' : 'block', opacity: o1, zIndex: 10 }}>
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${camScale}) translate(${camX}px, ${camY}px)`, padding: '0 60px', filter: `blur(${dashBlur}px)`, opacity: dashDim }}>
          {/* nav principal (items alinhados) */}
          <div style={{ height: '48px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '40px', background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(10px)', marginBottom: '20px' }}>
            <Img src={staticFile('logo.png')} style={{ height: '28px', objectFit: 'contain' }} />
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              {['Home', 'Estoque', 'Técnicos', 'Relatórios'].map((label) => {
                const isTech = label === 'Técnicos';
                const active = isTech && navActive;
                return (
                  <span key={label} style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', height: '32px', padding: '0 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, color: active ? '#f97316' : 'rgba(255,255,255,0.5)', background: active ? 'rgba(249,115,22,0.12)' : 'transparent', border: '1px solid ' + (active ? 'rgba(249,115,22,0.3)' : 'transparent') }}>
                    {label}
                    {isTech && ripple > 0 && (<div style={{ position: 'absolute', top: '50%', left: '50%', width: '56px', height: '56px', background: 'rgba(249,115,22,0.2)', border: '2px solid #f97316', borderRadius: '50%', pointerEvents: 'none', transform: `translate(-50%,-50%) scale(${rippleScale})`, opacity: rippleOp, zIndex: 5 }} />)}
                  </span>
                );
              })}
            </div>
            <div style={{ marginLeft: 'auto', width: '30px', height: '30px', borderRadius: '50%', background: '#f97316', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700 }}>RA</div>
          </div>
          {/* sub-tabs (igual Cena 2) */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '16px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <div style={{ background: 'rgba(249,115,22,0.12)', border: '1px solid rgba(249,115,22,0.25)', color: '#f97316', padding: '8px 16px', borderRadius: '10px', fontSize: '13px', fontWeight: 700 }}>Visão Geral</div>
              <div style={{ color: 'rgba(255,255,255,0.4)', padding: '8px 16px', fontSize: '13px', fontWeight: 600 }}>Produção</div>
              <div style={{ color: 'rgba(255,255,255,0.4)', padding: '8px 16px', fontSize: '13px', fontWeight: 600 }}>Composição</div>
              <div style={{ color: 'rgba(255,255,255,0.4)', padding: '8px 16px', fontSize: '13px', fontWeight: 600 }}>Operação Hoje</div>
            </div>
          </div>
          {/* filtros */}
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '16px', marginBottom: '28px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}><label style={{ fontSize: '10px', fontWeight: 750, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em' }}>CICLO</label><div style={{ background: '#111013', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px', padding: '10px 14px', width: '160px', fontSize: '13px', fontWeight: 600, color: '#fff' }}>Junho/2026</div></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}><label style={{ fontSize: '10px', fontWeight: 750, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em' }}>DE</label><div style={{ background: '#111013', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px', padding: '10px 14px', width: '140px', fontSize: '13px', fontWeight: 600, color: '#fff' }}>11/06/2026</div></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}><label style={{ fontSize: '10px', fontWeight: 750, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em' }}>ATÉ</label><div style={{ background: '#111013', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px', padding: '10px 14px', width: '140px', fontSize: '13px', fontWeight: 600, color: '#fff' }}>10/07/2026</div></div>
          </div>
          {/* bloco Atenção + projeção */}
          <div style={{ background: '#110f13', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '24px', padding: '36px 40px', display: 'grid', gridTemplateColumns: '7fr 3.5fr', gap: '40px' }}>
            <div>
              <span style={{ fontSize: '10px', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.15em' }}>• Resumo do Ciclo · 21 de 22 dias úteis</span>
              <h1 style={{ fontSize: '48px', fontWeight: 800, color: '#facc15', margin: '16px 0 12px 0', letterSpacing: '-0.02em' }}>Atenção</h1>
              <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.85)', lineHeight: 1.6, margin: '0 0 24px 0', maxWidth: '520px' }}>Faltam <strong style={{ color: '#fff', fontWeight: 700 }}>R$ 70.645,20</strong> para a meta do ciclo.</p>
              <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', padding: '6px 12px', borderRadius: '8px', color: '#10b981', fontSize: '12px', fontWeight: 700, display: 'inline-block' }}>+0,3% vs. ciclo anterior</div>
            </div>
            <div style={{ borderLeft: '1px solid rgba(255,255,255,0.05)', paddingLeft: '40px' }}>
              <span style={{ fontSize: '10px', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>• Projeção vs Meta</span>
              <div style={{ marginTop: '16px', display: 'flex', alignItems: 'baseline', gap: '4px' }}><span style={{ fontSize: '72px', fontWeight: 900, fontFamily: fonts.mono, color: '#facc15' }}>87</span><span style={{ fontSize: '32px', fontWeight: 850, color: '#facc15' }}>%</span></div>
              <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '999px', overflow: 'hidden', margin: '14px 0 20px 0' }}><div style={{ width: '87%', height: '100%', background: 'linear-gradient(90deg, #eab308, #facc15)' }} /></div>
              <div style={{ fontSize: '13px' }}><span style={{ color: 'rgba(255,255,255,0.4)' }}>Meta:</span> <strong style={{ color: 'rgba(255,255,255,0.6)', fontFamily: fonts.mono }}>R$ 380.000,00</strong></div>
            </div>
          </div>
        </div>

        <MouseCursor x={cursorX} y={cursorY} scale={cursorScale} opacity={cursorOpacity} />

        {/* copy — BRIDGE: visível m4-m95; mouse clica m55 COM a mensagem aparecendo.
             Painel de VIDRO local atrás do texto (desfoque só aqui — o cabeçalho
             do dashboard fica nítido após o clique, pedido do diretor). */}
        <AbsoluteFill style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: copyOp, zIndex: 20 }}>
          <div style={{ textAlign: 'center', padding: '44px 80px', borderRadius: '28px', background: 'rgba(7,7,10,0.55)', backdropFilter: 'blur(14px)', border: '1px solid rgba(255,255,255,0.07)', boxShadow: '0 40px 90px rgba(0,0,0,0.5)' }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#f97316', letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '24px', opacity: titleRise, transform: `translateY(${RISE(titleRise)}px)` }}>— Equipe Técnica</div>
            <div style={{ fontSize: '56px', fontWeight: 800, color: '#fff', lineHeight: 1.1, letterSpacing: '-0.03em', opacity: copyRise, transform: `translateY(${RISE(copyRise)}px)` }}>Avaliar gente não é achismo.</div>
            <div style={{ fontSize: '56px', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.03em', marginTop: '6px', opacity: copyRise2, transform: `translateY(${RISE(copyRise2)}px)` }}><span style={{ color: '#f97316' }}>É método</span> — número por número,<br />sem preferência, sem exceção.</div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>

      {/* ============ TAKE 2 — EQUIPE + CARDS ============ */}
      <AbsoluteFill style={{ display: (frame < t2.s - 6 || frame > t2.e) ? 'none' : 'flex', opacity: o2, transform: `scale(${camScale}) translate(${camX}px, ${camY}px)`, zIndex: 10, padding: '46px 64px', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', opacity: teamHead, transform: `translateY(${RISE(teamHead)}px)` }}>
          <div style={{ width: '46px', height: '46px', borderRadius: '13px', background: 'rgba(249,115,22,0.14)', border: '1px solid rgba(249,115,22,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Users size={22} color="#f97316" /></div>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#f97316', letterSpacing: '0.25em', textTransform: 'uppercase' }}>Equipe técnica</div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: '#fff', letterSpacing: '-0.02em' }}>{kpiVals.tec} Técnicos Ativos</div>
          </div>
        </div>
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '3.2fr 7fr', gap: '28px', minHeight: 0 }}>
          {/* KPIs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              { icon: Users, label: 'Técnicos ativos', value: `${kpiVals.tec}`, sub: '18 veteranos · 10 em ascensão', sp: kpiSpr[0] },
              { icon: Activity, label: 'SLA médio', value: `${kpiVals.sla.toFixed(1)}%`, sub: 'pontualidade excelente', sp: kpiSpr[1] },
              { icon: Gauge, label: 'OS no ciclo', value: `${kpiVals.os}`, sub: 'ordens produtivas', sp: kpiSpr[2] },
              { icon: Ticket, label: 'Ticket médio', value: 'R$ 75,57', sub: 'por ordem produtiva', sp: kpiSpr[3] },
            ].map((t, i) => (
              <div key={i} style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '14px', padding: '14px 18px', opacity: t.sp, transform: `translateY(${RISE(t.sp)}px)` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.45)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}><t.icon size={13} color="#f97316" /> {t.label}</div>
                <div style={{ fontSize: '26px', fontWeight: 800, color: '#fff', fontFamily: fonts.mono, margin: '5px 0 2px 0' }}>{t.value}</div>
                <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>{t.sub}</div>
              </div>
            ))}
          </div>
          {/* GRID de cards (réplica do portal) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', alignContent: 'start' }}>
            {TEAM.map((tech, i) => <TierCard key={i} tech={tech} sp={cardSpr[i]} frame={frame} />)}
          </div>
        </div>
      </AbsoluteFill>

      {/* ============ TAKE 3 — A FÓRMULA ============ */}
      <AbsoluteFill style={{ display: (frame < t3.s - 6 || frame > t3.e) ? 'none' : 'flex', justifyContent: 'center', alignItems: 'center', opacity: o3, transform: `scale(${camScale}) translate(${camX}px, ${camY}px)`, zIndex: 10 }}>
        <div style={{ transform: `translateY(${contentY}px) scale(${contentScale})`, transformOrigin: '50% 72%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ opacity: restFade }}>
            <div style={{ textAlign: 'center', marginBottom: '28px', opacity: formulaBridge, transform: `translateY(${RISE(formulaBridge)}px)` }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#f97316', letterSpacing: '0.28em', textTransform: 'uppercase' }}>Como essas notas nascem</div>
              <div style={{ fontSize: '28px', fontWeight: 700, color: '#fff', marginTop: '6px', letterSpacing: '-0.02em' }}>7 critérios · soma ponderada</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '80px' }}>
              <div style={{ position: 'relative', width: 340, height: 340, transform: `scale(${interpolate(ringIntro, [0, 1], [0.7, 1])})`, opacity: ringIntro }}>
                <svg width="340" height="340" viewBox="-170 -170 340 340" style={{ overflow: 'visible' }}>
                  <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="24" />
                  {segs.map((s, i) => { const p = segSprings[i]; const dash = s.frac * C * p; return (<g key={i} transform={`rotate(${s.start * 360 - 90})`}><circle cx={cx} cy={cy} r={r} fill="none" stroke={s.color} strokeWidth="24" strokeLinecap="round" strokeDasharray={`${dash} ${C}`} style={{ filter: `drop-shadow(0 0 6px ${s.color}88)` }} /></g>); })}
                </svg>
                {segs.map((s, i) => { const p = segSprings[i]; const midAng = (s.start + s.frac / 2) * 2 * Math.PI - Math.PI / 2; const lx = 170 + Math.cos(midAng) * 158; const ly = 170 + Math.sin(midAng) * 158; return (<div key={i} style={{ position: 'absolute', left: lx, top: ly, transform: `translate(-50%,-50%) scale(${p})`, opacity: p }}><div style={{ fontSize: '13px', fontWeight: 800, color: s.color, fontFamily: fonts.mono, textAlign: 'center', textShadow: '0 0 10px rgba(0,0,0,0.85)' }}>{s.weight}</div></div>); })}
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: center100, transform: `scale(${interpolate(center100, [0, 1], [0.5, 1])})` }}>
                  <div style={{ fontSize: '82px', fontWeight: 900, color: '#fff', fontFamily: fonts.mono, lineHeight: 1, textShadow: '0 0 40px rgba(249,115,22,0.5)' }}>100</div>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.45)', letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: '4px' }}>Overall</div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '420px' }}>
                {CRITERIA.map((c, i) => { const p = spring({ frame: Math.max(0, frame - (t3.s + 22 + i * 10)), fps, config: { damping: 14 } }); return (<div key={i} style={{ display: 'flex', alignItems: 'center', gap: '14px', opacity: p, transform: `translateX(${interpolate(p, [0, 1], [-30, 0])}px)` }}><div style={{ width: '6px', height: '30px', borderRadius: '3px', background: c.color, boxShadow: `0 0 12px ${c.color}` }} /><div style={{ width: '34px', textAlign: 'center', fontSize: '15px', fontWeight: 800, color: c.color, fontFamily: fonts.mono }}>{c.weight}</div><div style={{ flex: 1 }}><div style={{ fontSize: '15px', fontWeight: 650, color: '#fff' }}>{c.name}</div><div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>{c.sub}</div></div><div style={{ fontSize: '19px', fontWeight: 800, color: '#fff', fontFamily: fonts.mono, minWidth: '130px', textAlign: 'right' }}>{c.short}</div></div>); })}
              </div>
            </div>
          </div>
          {/* FRASE embaixo — espera 1,5s → zoom ao encontro dela */}
          <div style={{ marginTop: '44px', textAlign: 'center', opacity: phraseAppear }}>
            <div style={{ fontSize: '58px', fontWeight: 800, color: '#fff', letterSpacing: '-0.03em', lineHeight: 1.1, textShadow: '0 0 60px rgba(0,0,0,0.8)' }}>Excelência não é opinião.</div>
            <div style={{ fontSize: '58px', fontWeight: 800, color: '#f97316', letterSpacing: '-0.03em', lineHeight: 1.1, marginTop: '8px', textShadow: '0 0 60px rgba(249,115,22,0.4)' }}>É matemática.</div>
          </div>
        </div>
      </AbsoluteFill>

      {/* ============ TAKE 4 — O LENDA ============ */}
      <AbsoluteFill style={{ display: frame < t4.s - 6 ? 'none' : 'flex', justifyContent: 'center', alignItems: 'center', opacity: o4, transform: `scale(${camScale}) translate(${camX}px, ${camY}px)`, zIndex: 10 }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle 600px at 50% 50%, transparent 30%, rgba(7,7,10,0.85) 75%)' }} />
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${phraseZoom})`, transformOrigin: '50% 82%' }}>
          {crownProgress > 0 && <Crown progress={crownProgress} />}
          <div style={{ position: 'absolute', inset: '-90px -50px -25px -50px', pointerEvents: 'none', opacity: fireIgnite * cardRecede }}>
            <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 70% 100% at 50% 100%, rgba(249,115,22,${0.55 * fireFlicker}), rgba(225,29,72,${0.25 * fireFlicker}) 45%, transparent 72%)`, filter: 'blur(10px)' }} />
            <Embers frame={frame} intensity={fireIgnite} count={14} />
          </div>
          <div style={{ position: 'relative', width: '560px', textAlign: 'center', padding: '44px 50px', borderRadius: '28px', background: 'linear-gradient(160deg, rgba(40,25,15,0.92), rgba(15,12,16,0.94))', border: '1px solid rgba(249,115,22,0.55)', boxShadow: '0 40px 100px rgba(249,115,22,0.25), inset 0 1px 0 rgba(255,255,255,0.15)', backdropFilter: 'blur(6px)', opacity: champCard * cardRecede, transform: `translateY(${interpolate(champCard, [0, 1], [50, 0])}px) scale(${interpolate(champCard, [0, 1], [0.85, 1])})` }}>
            <div style={{ position: 'absolute', top: 0, left: '15%', width: '70%', height: '2px', background: 'linear-gradient(90deg, transparent, #f97316, transparent)' }} />
            <div style={{ fontSize: '12px', fontWeight: 800, color: '#f97316', letterSpacing: '0.3em', textTransform: 'uppercase' }}>★ Tier Lenda</div>
            <div style={{ margin: '22px auto 16px', width: '92px', height: '92px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '34px', fontWeight: 900, color: '#fff', background: 'linear-gradient(135deg, #f97316, #e11d48)', border: '2px solid rgba(255,255,255,0.25)', boxShadow: '0 0 40px rgba(249,115,22,0.6)' }}>FM</div>
            <div style={{ fontSize: '40px', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>Flavio Mendes</div>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', marginTop: '4px' }}>Técnico Especialista · Dmais Portal</div>
            <div style={{ marginTop: '30px', display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Nota Geral</span>
              <span style={{ fontSize: '96px', fontWeight: 900, color: '#f97316', fontFamily: fonts.mono, lineHeight: 1, textShadow: '0 0 50px rgba(249,115,22,0.7)' }}>{gradeCount}</span>
            </div>
          </div>
          {/* frase-lenda: pousa, CRESCE continuamente e pulsa com o fogo */}
          <div style={{ marginTop: '40px', textAlign: 'center', opacity: champCopy, transform: `translateY(${RISE(champCopy)}px) scale(${interpolate(champCopy, [0, 1], [0.82, 1]) * champGrow * breathe})` }}>
            <div style={{
              fontSize: '44px', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em',
              textShadow: `0 0 ${Math.round(26 + 26 * fireFlicker)}px rgba(249,115,22,${(0.30 + 0.28 * fireFlicker).toFixed(3)})`
            }}>
              É assim que se forja <span style={{ color: '#f97316', textShadow: `0 0 ${Math.round(34 + 30 * fireFlicker)}px rgba(249,115,22,${(0.55 + 0.3 * fireFlicker).toFixed(3)})` }}>uma lenda.</span>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
