import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import React from 'react';
import { Calendar, ChevronDown, Target, Zap, Sun, Zap as Bolt, Moon, Sparkles, ArrowUpRight } from 'lucide-react';
import { fonts } from './design/fonts';
import { COLOR } from './design/tokens';

/* ============================================================
   CENA 2 — INTELIGÊNCIA FINANCEIRA + META DIÁRIA
   ------------------------------------------------------------
   ATO 1 (0-83)   Resumo Financeiro (base: financeiro.png)
   CLIQUE (83)    Cursor clica na aba "Produção"
   TRANSIÇÃO (86-100)  Mergulho de câmera
   ATO 3 (100-300) Meta Diária aspiracional (base: meta-diaria.png)
   ============================================================ */

const MouseCursor: React.FC<{ x: number; y: number; scale: number; opacity: number }> = ({ x, y, scale, opacity }) => (
  <div style={{
    position: 'absolute', left: x, top: y,
    transform: `scale(${scale}) translate(-2px, -2px)`,
    opacity, zIndex: 999, pointerEvents: 'none'
  }}>
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" style={{ filter: 'drop-shadow(0 3px 8px rgba(0,0,0,0.7))' }}>
      <path d="M4.5 3v15.2l4.2-4.2 3.6 6.8 2.2-1.2-3.6-6.8h5.1L4.5 3z" fill="white" stroke="#050507" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  </div>
);

/* Anel de peso (ring) para cada tipo de dia */
const WeightRing: React.FC<{ pct: number; color: string }> = ({ pct, color }) => {
  const r = 26;
  const c = 2 * Math.PI * r;
  const dash = (pct / 100) * c;
  return (
    <svg width="68" height="68" viewBox="0 0 68 68" style={{ overflow: 'visible' }}>
      <circle cx="34" cy="34" r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="5" />
      <circle
        cx="34" cy="34" r={r} fill="none" stroke={color} strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${c}`}
        transform="rotate(-90 34 34)"
        style={{ filter: `drop-shadow(0 0 6px ${color}99)` }}
      />
      <text x="34" y="39" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="800" fontFamily="monospace">{pct}%</text>
    </svg>
  );
};

export const Cena2_Financeiro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  /* ===== TIMELINE (cena esticada p/ 395f — banner + frases finais com respiro) ===== */
  const cursorAppearFrame = 70;
  const clickFrame = 113;
  const cursorFadeOutFrame = 125;
  const transitionStart = 116;

  /* Cursor */
  const cursorOpacity = interpolate(frame, [cursorAppearFrame, cursorAppearFrame + 10, cursorFadeOutFrame, cursorFadeOutFrame + 10], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cursorMoveProgress = spring({ frame: Math.max(0, frame - cursorAppearFrame), fps, config: { damping: 18, stiffness: 60, mass: 1 } });
  const cursorX = interpolate(cursorMoveProgress, [0, 1], [1180, 215], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cursorY = interpolate(cursorMoveProgress, [0, 1], [680, 55], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const clickAnim = spring({ frame: Math.max(0, frame - clickFrame), fps, config: { damping: 10, stiffness: 120 } });
  const cursorScale = interpolate(clickAnim, [0, 0.5, 1], [1, 0.82, 1], { extrapolateRight: 'clamp' });

  /* Ripple */
  const rippleProgress = interpolate(frame, [clickFrame, clickFrame + 16], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const rippleScale = interpolate(rippleProgress, [0, 1], [0.2, 2.6]);
  const rippleOpacity = interpolate(rippleProgress, [0, 0.8, 1], [0.85, 0.85, 0]);

  /* Transição mergulho */
  const transProgress = spring({ frame: Math.max(0, frame - transitionStart), fps, config: { damping: 14, mass: 1, stiffness: 45 } });
  const page1Opacity = interpolate(transProgress, [0, 0.6], [1, 0]);
  const page1Scale = interpolate(transProgress, [0, 1], [1, 1.05]);
  const page2Opacity = interpolate(transProgress, [0.3, 1], [0, 1]);
  const page2Scale = interpolate(transProgress, [0, 1], [0.95, 1]);

  /* Câmera — VIAJA junto com o cursor até a aba Produção (40→83), mergulha no clique e volta no Ato 3 */
  const cameraScale = interpolate(frame, [0, 70, 113, 135, 175, 425], [1.0, 1.0, 1.2, 1.22, 1.0, 1.03], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cameraX = interpolate(frame, [0, 70, 113, 135, 175, 425], [0, 0, 165, 130, 0, 6], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cameraY = interpolate(frame, [0, 70, 113, 135, 175, 425], [0, 0, 95, 75, 0, -6], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  /* Contadores */
  const s1 = spring({ frame, fps, config: { damping: 15, stiffness: 55 } });
  const s2 = spring({ frame: Math.max(0, frame - transitionStart), fps, config: { damping: 15, stiffness: 55 } });

  /* Cada card conta seu número só quando ENTRA (sincronizado ao pousar) */
  const s2_util = spring({ frame: Math.max(0, frame - 152), fps, config: { damping: 16, stiffness: 55 } });
  const s2_sab = spring({ frame: Math.max(0, frame - 182), fps, config: { damping: 16, stiffness: 55 } });
  const s2_dom = spring({ frame: Math.max(0, frame - 212), fps, config: { damping: 16, stiffness: 55 } });

  const p1_realizado = Math.floor(interpolate(s1, [0, 1], [0, 309354]));
  const p1_projecao = Math.floor(interpolate(s1, [0, 1], [0, 331224]));
  const p1_hoje = Math.floor(interpolate(s1, [0, 1], [0, 4443]));
  const p1_pct = Math.floor(interpolate(s1, [0, 1], [0, 87]));
  const p1_faltam = Math.floor(interpolate(s1, [0, 1], [0, 70645]));

  const p2_diaUtil = Math.floor(interpolate(s2_util, [0, 1], [0, 15322]));
  const p2_sabado = Math.floor(interpolate(s2_sab, [0, 1], [0, 7661]));
  const p2_dom = Math.floor(interpolate(s2_dom, [0, 1], [0, 3064]));
  const p2_diaUtilEquipe = Math.floor(interpolate(s2, [0, 1], [0, 14731]));
  const p2_tecnicos = Math.floor(interpolate(s2, [0, 1], [0, 21]));
  const p2_ticket = interpolate(s2, [0, 1], [0, 75.57]);
  const p2_progresso = interpolate(s2, [0, 1], [0, 81.4]);

  const isTab2Active = frame >= clickFrame;

  /* ===== ATO 3: CARDS ENTRAM UM DE CADA VEZ ===== */
  const headlineRise = spring({ frame: Math.max(0, frame - 134), fps, config: { damping: 14 } });
  const cardUtilRise = spring({ frame: Math.max(0, frame - 146), fps, config: { damping: 13, stiffness: 90 } });
  const cardSabRise = spring({ frame: Math.max(0, frame - 176), fps, config: { damping: 13, stiffness: 90 } });
  const cardDomRise = spring({ frame: Math.max(0, frame - 206), fps, config: { damping: 13, stiffness: 90 } });
  const kpiRise = spring({ frame: Math.max(0, frame - 235), fps, config: { damping: 14 } });
  const footerRise = spring({ frame: Math.max(0, frame - 258), fps, config: { damping: 14 } });

  /* ===== ÚLTIMO TAKE: DESFOQUE + FRASE FINAL ===== */
  const blurAmount = interpolate(frame, [284, 308], [0, 16], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const dimAmount = interpolate(frame, [284, 308], [0, 0.62], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  /* entrada antecipada + stagger apertado: última linha assenta ~334 e segura 1,6s até o preto (381) */
  const phraseRise = spring({ frame: Math.max(0, frame - 288), fps, config: { damping: 13, stiffness: 80 } });
  const phraseRise2 = spring({ frame: Math.max(0, frame - 300), fps, config: { damping: 14 } });
  const phraseRise3 = spring({ frame: Math.max(0, frame - 314), fps, config: { damping: 14 } });

  const riseY = (s: number) => interpolate(s, [0, 1], [30, 0]);

  /* ===== BRIDGE: banner "Painel Financeiro" no início da C2 =====
     Visível ~2,5s (75f) — segurado +0,8s a pedido do diretor; sai pouco
     antes do clique em "Produção" (f83). */
  const bridgeOp = interpolate(frame, [0, 10, 90, 100], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const bridgeRise = spring({ frame: Math.max(0, frame - 2), fps, config: { damping: 14, stiffness: 90 } });
  const bridgeBlur = interpolate(frame, [0, 8, 90, 100], [0, 6, 6, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const bridgeDim = interpolate(frame, [0, 8, 90, 100], [0, 0.45, 0.45, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{
      backgroundColor: COLOR.bg,
      color: COLOR.ink,
      fontFamily: fonts.inter,
      padding: '40px 60px',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      transform: `scale(${cameraScale}) translateX(${cameraX}px) translateY(${cameraY}px)`,
      position: 'relative'
    }}>

      <MouseCursor x={cursorX} y={cursorY} scale={cursorScale} opacity={cursorOpacity} />

      {/* BRIDGE — banner "Painel Financeiro" (1,5s) sobre fundo desfocado */}
      <AbsoluteFill style={{
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        zIndex: 60, pointerEvents: 'none',
        background: `rgba(10,10,12,${bridgeDim})`,
        backdropFilter: `blur(${bridgeBlur}px)`,
        opacity: bridgeOp > 0 ? 1 : 0,
      }}>
        <div style={{ textAlign: 'center', opacity: bridgeOp, transform: `translateY(${interpolate(bridgeRise, [0,1], [30, 0])}px) scale(${interpolate(bridgeRise,[0,1],[0.92,1])})` }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#f97316', letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '14px' }}>— Inteligência Financeira —</div>
          <div style={{ fontSize: '72px', fontWeight: 800, color: '#fff', letterSpacing: '-0.03em', lineHeight: 1.0, textShadow: '0 0 60px rgba(249,115,22,0.45)' }}>Painel <span style={{ color: '#f97316' }}>Financeiro</span></div>
          <div style={{ marginTop: '20px', fontSize: '20px', fontWeight: 600, color: 'rgba(255,255,255,0.6)', letterSpacing: '0.02em' }}>Agora vamos abordar a meta diária.</div>
        </div>
      </AbsoluteFill>

      {/* Grid de fundo */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 0, opacity: 0.5,
        backgroundImage: `linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)`,
        backgroundSize: '40px 40px'
      }} />
      {/* Glow */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 0,
        background: 'radial-gradient(circle 800px at 50% 120%, rgba(249,115,22,0.05), transparent 60%), radial-gradient(circle 500px at 15% 15%, rgba(16,185,129,0.03), transparent 70%)'
      }} />

      {/* ============ HEADER (some no mergulho) ============ */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '16px', marginBottom: '24px',
        zIndex: 10, opacity: page1Opacity
      }}>
        <div style={{ display: 'flex', gap: '8px', position: 'relative' }}>
          <div style={{
            background: !isTab2Active ? 'rgba(249,115,22,0.12)' : 'transparent',
            border: '1px solid ' + (!isTab2Active ? 'rgba(249,115,22,0.25)' : 'transparent'),
            color: !isTab2Active ? '#f97316' : 'rgba(255,255,255,0.4)',
            padding: '8px 16px', borderRadius: '10px', fontSize: '13px', fontWeight: 700
          }}>Visão Geral</div>
          <div style={{
            background: isTab2Active ? 'rgba(249,115,22,0.12)' : 'transparent',
            border: '1px solid ' + (isTab2Active ? 'rgba(249,115,22,0.25)' : 'transparent'),
            color: isTab2Active ? '#f97316' : 'rgba(255,255,255,0.4)',
            padding: '8px 16px', borderRadius: '10px', fontSize: '13px', fontWeight: 700, position: 'relative'
          }}>
            Produção
            {rippleProgress > 0 && (
              <div style={{
                position: 'absolute', top: '50%', left: '50%', width: '60px', height: '60px',
                background: 'rgba(249,115,22,0.2)', border: '2px solid #f97316', borderRadius: '50%',
                pointerEvents: 'none', transform: `translate(-50%,-50%) scale(${rippleScale})`, opacity: rippleOpacity, zIndex: 5
              }} />
            )}
          </div>
          <div style={{ color: 'rgba(255,255,255,0.4)', padding: '8px 16px', fontSize: '13px', fontWeight: 600 }}>Composição</div>
          <div style={{ color: 'rgba(255,255,255,0.4)', padding: '8px 16px', fontSize: '13px', fontWeight: 600 }}>Operação Hoje</div>
          <div style={{ color: 'rgba(255,255,255,0.4)', padding: '8px 16px', fontSize: '13px', fontWeight: 600 }}>Histórico</div>
        </div>
        <div style={{ display: 'flex', gap: '20px', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          <span style={{ color: 'rgba(255,255,255,0.4)' }}>Ciclo: <b style={{ color: '#10b981' }}>11/06 a 10/07</b></span>
          <span style={{ color: 'rgba(255,255,255,0.4)' }}>Dia: <b style={{ color: '#e11d48' }}>1 dia útil restante</b></span>
        </div>
      </div>

      {/* ============ BARRA DE FILTROS (some no mergulho) ============ */}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '16px', marginBottom: '28px', zIndex: 10, opacity: page1Opacity }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '10px', fontWeight: 750, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em' }}>CICLO</label>
          <div style={{ background: '#111013', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px', padding: '10px 14px', width: '160px', fontSize: '13px', fontWeight: 600, color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>Junho/2026 <ChevronDown size={14} color="rgba(255,255,255,0.4)" /></div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '10px', fontWeight: 750, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em' }}>DE</label>
          <div style={{ background: '#111013', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px', padding: '10px 14px', width: '140px', fontSize: '13px', fontWeight: 600, color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>11/06/2026 <Calendar size={14} color="rgba(255,255,255,0.4)" /></div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '10px', fontWeight: 750, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em' }}>ATÉ</label>
          <div style={{ background: '#111013', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px', padding: '10px 14px', width: '140px', fontSize: '13px', fontWeight: 600, color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>10/07/2026 <Calendar size={14} color="rgba(255,255,255,0.4)" /></div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1, maxWidth: '220px' }}>
          <label style={{ fontSize: '10px', fontWeight: 750, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em' }}>MATRÍCULA</label>
          <div style={{ background: '#111013', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', color: 'rgba(255,255,255,0.25)' }}>ex.: joao.s.dmais</div>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button style={{ background: '#ea580c', border: 'none', borderRadius: '10px', padding: '10px 24px', color: '#fff', fontSize: '13px', fontWeight: 700 }}>Aplicar</button>
          <button style={{ background: '#1a181c', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px', padding: '10px 20px', color: 'rgba(255,255,255,0.7)', fontSize: '13px', fontWeight: 600 }}>Limpar</button>
        </div>
      </div>

      <div style={{ flex: 1, position: 'relative' }}>

        {/* ===================================================== */}
        {/* ATO 1 — RESUMO FINANCEIRO                              */}
        {/* ===================================================== */}
        {frame < transitionStart + 15 && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', gap: '24px', opacity: page1Opacity, transform: `scale(${page1Scale})` }}>

            <div style={{
              background: '#110f13', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '24px',
              padding: '40px 44px', display: 'grid', gridTemplateColumns: '7fr 3.5fr', gap: '40px',
              flex: 1, alignItems: 'center'
            }}>
              {/* Esquerda: o gatilho */}
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <span style={{ fontSize: '10px', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.15em' }}>• Resumo do Ciclo · 21 de 22 dias úteis</span>
                <h1 style={{ fontSize: '48px', fontWeight: 800, color: '#facc15', margin: '16px 0 12px 0', letterSpacing: '-0.02em' }}>Atenção</h1>
                <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.85)', lineHeight: 1.6, margin: '0 0 24px 0', maxWidth: '520px' }}>
                  Faltam <strong style={{ color: '#fff', fontWeight: 700 }}>R$ {p1_faltam.toLocaleString('pt-BR')},20</strong> para a meta. O sistema já recalculou o caminho — basta um clique para vê-lo.
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', padding: '6px 12px', borderRadius: '8px', color: '#10b981', fontSize: '12px', fontWeight: 700 }}>+0,3% vs. ciclo anterior</div>
                </div>
              </div>

              {/* Direita: projeção vs meta */}
              <div style={{ borderLeft: '1px solid rgba(255,255,255,0.05)', paddingLeft: '40px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <span style={{ fontSize: '10px', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>• Projeção vs Meta</span>
                <div style={{ marginTop: '16px', display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                  <span style={{ fontSize: '72px', fontWeight: 900, fontFamily: fonts.mono, color: '#facc15' }}>{p1_pct}</span>
                  <span style={{ fontSize: '32px', fontWeight: 850, color: '#facc15' }}>%</span>
                </div>
                <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '999px', overflow: 'hidden', margin: '14px 0 20px 0' }}>
                  <div style={{ width: `${p1_pct}%`, height: '100%', background: 'linear-gradient(90deg, #eab308, #facc15)' }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                  <div><span style={{ color: 'rgba(255,255,255,0.4)' }}>Projeção:</span> <strong style={{ color: '#facc15', fontFamily: fonts.mono }}>R$ {p1_projecao.toLocaleString('pt-BR')},90</strong></div>
                  <div><span style={{ color: 'rgba(255,255,255,0.4)' }}>Meta do ciclo:</span> <strong style={{ color: 'rgba(255,255,255,0.6)', fontFamily: fonts.mono }}>R$ 380.000,00</strong></div>
                </div>
              </div>
            </div>

            {/* Grid inferior: 3 cards distintos (sem repetir valores) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
              <div style={{ background: '#110f13', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '20px 24px' }}>
                <span style={{ fontSize: '9px', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>• Realizado no Ciclo</span>
                <div style={{ fontSize: '22px', fontWeight: 800, color: '#fff', fontFamily: fonts.mono, margin: '8px 0' }}>R$ {p1_realizado.toLocaleString('pt-BR')},80</div>
                <span style={{ fontSize: '11px', color: '#10b981', fontWeight: 600 }}>+3,9% vs ciclo anterior</span>
              </div>
              <div style={{ background: '#110f13', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '20px 24px' }}>
                <span style={{ fontSize: '9px', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>• Projeção de Fechamento</span>
                <div style={{ fontSize: '22px', fontWeight: 800, color: '#fff', fontFamily: fonts.mono, margin: '8px 0' }}>R$ {p1_projecao.toLocaleString('pt-BR')},90</div>
                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>R$ {p1_faltam.toLocaleString('pt-BR')},20 até a meta</span>
              </div>
              <div style={{ background: '#110f13', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '20px 24px' }}>
                <span style={{ fontSize: '9px', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>• Realizado Hoje · 09/07</span>
                <div style={{ fontSize: '22px', fontWeight: 800, color: '#fff', fontFamily: fonts.mono, margin: '8px 0' }}>R$ {p1_hoje.toLocaleString('pt-BR')},70</div>
                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>Meta do dia: R$ 15.322,58</span>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================== */}
        {/* ATO 3 — META DIÁRIA (ASPIRACIONAL)                     */}
        {/* ===================================================== */}
        {frame >= transitionStart && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', gap: '30px', opacity: page2Opacity, transform: `scale(${page2Scale})` }}>

            {/* HEADLINE ASPIRACIONAL */}
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', opacity: headlineRise, transform: `translateY(${riseY(headlineRise)}px)` }}>
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.22em', color: '#f97316', padding: '6px 14px', borderRadius: '999px', background: 'rgba(249,115,22,0.08)', border: '1px solid rgba(249,115,22,0.25)' }}>
                  <Sparkles size={13} /> Produção · Meta Diária
                </div>
                <h1 style={{ fontSize: '52px', fontWeight: 800, color: '#fff', margin: '14px 0 6px 0', letterSpacing: '-0.03em', lineHeight: 1.0 }}>
                  Cada dia te aproxima <span style={{ color: '#f97316' }}>da conquista.</span>
                </h1>
                <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.55)', maxWidth: '620px', margin: 0, lineHeight: 1.5 }}>
                  A Meta Diária respeita o peso de cada dia — útil, sábado ou feriado — e transforma o calendário inteiro em movimento rumo à meta.
                </p>
              </div>
            </div>

            {/* 3 CARDS DIFERENCIADOS (tamanho + cor + design refletem o peso) */}
            <div style={{ display: 'flex', gap: '22px', alignItems: 'stretch', flex: 1 }}>

              {/* DIA ÚTIL — 100% — HERO */}
              <div style={{
                flex: 1.7, opacity: cardUtilRise, transform: `translateY(${riseY(cardUtilRise)}px) scale(${interpolate(cardUtilRise,[0,1],[0.92,1])})`,
                background: 'linear-gradient(155deg, rgba(249,115,22,0.16), rgba(249,115,22,0.03) 70%)',
                border: '1px solid rgba(249,115,22,0.4)', borderRadius: '26px', padding: '32px 34px',
                position: 'relative', overflow: 'hidden',
                boxShadow: '0 25px 60px -15px rgba(249,115,22,0.35), inset 0 1px 0 rgba(255,255,255,0.1)'
              }}>
                <div style={{ position: 'absolute', top: 0, left: '8%', width: '84%', height: '2px', background: 'linear-gradient(90deg, transparent, #f97316, transparent)' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fdba74', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                      <Sun size={16} /> Dia Útil
                    </div>
                    <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.45)', marginTop: '6px' }}>Tração total · motor no máximo</div>
                  </div>
                  <WeightRing pct={100} color="#f97316" />
                </div>
                <div style={{ marginTop: '34px' }}>
                  <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>Meta diária</div>
                  <div style={{ fontSize: '62px', fontWeight: 900, color: '#fff', fontFamily: fonts.mono, letterSpacing: '-0.03em', textShadow: '0 0 40px rgba(249,115,22,0.4)', lineHeight: 1 }}>
                    <span style={{ fontSize: '28px', color: '#f97316', fontWeight: 700, verticalAlign: 'top' }}>R$</span>{p2_diaUtil.toLocaleString('pt-BR')}<span style={{ fontSize: '28px', color: 'rgba(255,255,255,0.5)' }}>,58</span>
                  </div>
                </div>
                <div style={{ marginTop: 'auto', paddingTop: '26px', fontSize: '18px', fontWeight: 700, color: '#fdba74', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Zap size={18} fill="#f97316" /> O dia de virar o jogo.
                </div>
              </div>

              {/* SÁBADO — 50% — MÉDIO */}
              <div style={{
                flex: 1.1, opacity: cardSabRise, transform: `translateY(${riseY(cardSabRise)}px) scale(${interpolate(cardSabRise,[0,1],[0.92,1])})`,
                background: 'linear-gradient(155deg, rgba(250,204,21,0.12), rgba(250,204,21,0.02) 70%)',
                border: '1px solid rgba(250,204,21,0.32)', borderRadius: '26px', padding: '32px 30px',
                position: 'relative', overflow: 'hidden',
                boxShadow: '0 20px 50px -18px rgba(250,204,21,0.25)'
              }}>
                <div style={{ position: 'absolute', top: 0, left: '10%', width: '80%', height: '1.5px', background: 'linear-gradient(90deg, transparent, #facc15, transparent)' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fde68a', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                      <Bolt size={16} /> Sábado
                    </div>
                    <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.42)', marginTop: '6px' }}>Meia força · operação reduzida</div>
                  </div>
                  <WeightRing pct={50} color="#facc15" />
                </div>
                <div style={{ marginTop: '28px' }}>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>Meta proporcional</div>
                  <div style={{ fontSize: '46px', fontWeight: 850, color: '#fff', fontFamily: fonts.mono, letterSpacing: '-0.02em', lineHeight: 1 }}>
                    <span style={{ fontSize: '22px', color: '#facc15', fontWeight: 700, verticalAlign: 'top' }}>R$</span>{p2_sabado.toLocaleString('pt-BR')}<span style={{ fontSize: '22px', color: 'rgba(255,255,255,0.5)' }}>,29</span>
                  </div>
                </div>
                <div style={{ marginTop: 'auto', paddingTop: '22px', fontSize: '15px', fontWeight: 650, color: '#fde68a' }}>
                  Meio caminho, mesma direção.
                </div>
              </div>

              {/* DOM/FERIADO — 20% — COMPACTO */}
              <div style={{
                flex: 0.8, opacity: cardDomRise, transform: `translateY(${riseY(cardDomRise)}px) scale(${interpolate(cardDomRise,[0,1],[0.92,1])})`,
                background: 'linear-gradient(155deg, rgba(167,139,250,0.13), rgba(167,139,250,0.02) 70%)',
                border: '1px solid rgba(167,139,250,0.3)', borderRadius: '26px', padding: '32px 26px',
                position: 'relative', overflow: 'hidden',
                boxShadow: '0 18px 44px -18px rgba(167,139,250,0.22)'
              }}>
                <div style={{ position: 'absolute', top: 0, left: '12%', width: '76%', height: '1.5px', background: 'linear-gradient(90deg, transparent, #a78bfa, transparent)' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#c4b5fd', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                      <Moon size={16} /> Dom / Feriado
                    </div>
                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '6px' }}>Plantão mínimo · frio na barriga</div>
                  </div>
                  <WeightRing pct={20} color="#a78bfa" />
                </div>
                <div style={{ marginTop: '28px' }}>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>Meta de plantão</div>
                  <div style={{ fontSize: '38px', fontWeight: 850, color: '#fff', fontFamily: fonts.mono, letterSpacing: '-0.02em', lineHeight: 1 }}>
                    <span style={{ fontSize: '18px', color: '#a78bfa', fontWeight: 700, verticalAlign: 'top' }}>R$</span>{p2_dom.toLocaleString('pt-BR')}<span style={{ fontSize: '18px', color: 'rgba(255,255,255,0.5)' }}>,52</span>
                  </div>
                </div>
                <div style={{ marginTop: 'auto', paddingTop: '20px', fontSize: '14px', fontWeight: 650, color: '#c4b5fd' }}>
                  Mesmo no descanso, a meta avança.
                </div>
              </div>
            </div>

            {/* FAIXA DE KPIs (valores distintos, não repetidos nos cards) */}
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px',
              opacity: kpiRise, transform: `translateY(${riseY(kpiRise)}px)`
            }}>
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', padding: '16px 20px' }}>
                <div style={{ fontSize: '9px', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>• R$/Dia Útil · Equipe</div>
                <div style={{ fontSize: '20px', fontWeight: 800, color: '#fff', fontFamily: fonts.mono, margin: '6px 0 2px 0' }}>R$ {p2_diaUtilEquipe.toLocaleString('pt-BR')},18</div>
                <span style={{ fontSize: '11px', color: '#10b981', fontWeight: 600 }}>+2,4% vs ciclo anterior</span>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', padding: '16px 20px' }}>
                <div style={{ fontSize: '9px', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>• Técnicos Ativos</div>
                <div style={{ fontSize: '20px', fontWeight: 800, color: '#fff', fontFamily: fonts.mono, margin: '6px 0 2px 0' }}>{p2_tecnicos}</div>
                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>18 veteranos · 3 novos</span>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', padding: '16px 20px' }}>
                <div style={{ fontSize: '9px', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>• Ticket Médio · Equipe</div>
                <div style={{ fontSize: '20px', fontWeight: 800, color: '#fff', fontFamily: fonts.mono, margin: '6px 0 2px 0' }}>R$ {p2_ticket.toFixed(2).replace('.', ',')}</div>
                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>por ordem produtiva</span>
              </div>
              <div style={{ background: 'linear-gradient(135deg, rgba(249,115,22,0.1), rgba(249,115,22,0.02))', border: '1px solid rgba(249,115,22,0.28)', borderRadius: '14px', padding: '16px 20px', position: 'relative' }}>
                <div style={{ fontSize: '9px', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>• Progresso da Meta</div>
                <div style={{ fontSize: '20px', fontWeight: 800, color: '#fdba74', fontFamily: fonts.mono, margin: '6px 0 2px 0' }}>{p2_progresso.toFixed(1)}%</div>
                <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden', marginTop: '4px' }}>
                  <div style={{ width: `${p2_progresso}%`, height: '100%', background: 'linear-gradient(90deg, #f97316, #fdba74)' }} />
                </div>
              </div>
            </div>

            {/* FOOTER MOTIVACIONAL */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px',
              opacity: footerRise, transform: `translateY(${riseY(footerRise)}px)`,
              fontSize: '14px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.04em'
            }}>
              <Target size={16} color="#f97316" />
              Meta do ciclo · R$ 380.000,00 · recalculada em tempo real a cada dia
              <ArrowUpRight size={14} color="#fdba74" />
            </div>

          </div>
        )}
      </div>

      {/* ============ ÚLTIMO TAKE: DESFOQUE + FRASE FINAL ============ */}
      <AbsoluteFill style={{ display: frame < 280 ? 'none' : 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 50 }}>
        {/* Camada de desfoque por cima da Meta Diária */}
        <div style={{ position: 'absolute', inset: 0, backdropFilter: `blur(${blurAmount}px)`, background: `rgba(10,10,12,${dimAmount})` }} />
        {/* Glow laranja no centro */}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle 700px at 50% 45%, rgba(249,115,22,0.12), transparent 65%)' }} />

        <div style={{ position: 'relative', textAlign: 'center', padding: '0 80px', maxWidth: '1200px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '10px',
            fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.28em',
            color: '#f97316', padding: '8px 18px', borderRadius: '999px',
            background: 'rgba(249,115,22,0.08)', border: '1px solid rgba(249,115,22,0.3)',
            marginBottom: '34px',
            opacity: phraseRise, transform: `translateY(${riseY(phraseRise)}px)`
          }}>
            <Sparkles size={14} /> Meta Diária · Dmais Portal
          </div>

          <div style={{
            fontSize: '72px', fontWeight: 800, color: '#fff', lineHeight: 1.08, letterSpacing: '-0.03em',
            textShadow: '0 0 60px rgba(249,115,22,0.25)',
            opacity: phraseRise2, transform: `translateY(${riseY(phraseRise2)}px)`
          }}>
            Nenhum dia é desperdiçado.<br />
            Nenhum esforço é ignorado.
          </div>

          <div style={{
            marginTop: '28px', fontSize: '40px', fontWeight: 700, color: '#f97316', lineHeight: 1.2, letterSpacing: '-0.02em',
            opacity: phraseRise3, transform: `translateY(${riseY(phraseRise3)}px)`
          }}>
            É assim que grandes metas são conquistadas.
          </div>
        </div>
      </AbsoluteFill>

      {/* ============ CORTE FINAL: texto some DE VEZ → preto + silêncio ============
           A trilha morre junto (SoundLayer m600-612); ~0,5s de vazio total antes
           do DROP da Cena 3 ("Avaliar gente não é achismo"). Mudança de clímax. */}
      <AbsoluteFill style={{
        display: frame < 409 ? 'none' : 'flex',
        background: '#000',
        opacity: interpolate(frame, [411, 419], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
        zIndex: 90, pointerEvents: 'none'
      }} />
    </AbsoluteFill>
  );
};
