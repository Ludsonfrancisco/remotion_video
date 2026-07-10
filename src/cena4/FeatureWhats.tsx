import React from 'react';
import { interpolate, spring, useVideoConfig, Easing } from 'remotion';
import { fonts } from '../design/fonts';
import { SPRING } from '../design/motion';
import { TypeText } from '../anim';

/* Cores do WhatsApp dark — marca externa, locais a este componente. */
const WA = {
  bg: '#0b141a',
  header: '#111b21',
  panel: '#202c33',
  bubbleOut: '#054644', /* bubble de saída (robô) — verde-escuro WA */
  bubbleIn: '#202c33',  /* bubble de entrada */
  green: '#25D366',     /* logo / botão enviar */
  greenStatus: '#00a884',
  tickBlue: '#53bdeb',
  tickGray: '#8696a0',
  name: '#f97316',
  input: '#2a3942',
  inkSoft: 'rgba(233,237,239,0.45)',
  ink: '#e9edef',
};

/* ====== Glyphs SVG inline (determinismo de render, sem depender de OS) ====== */

const WhatsAppGlyph: React.FC<{ size?: number }> = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="#fff">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

const BackArrow: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#e9edef" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);

const PhoneIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#aebac1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const VideoIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#aebac1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 7l-7 5 7 5V7z" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
  </svg>
);

const MenuDots: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="#aebac1">
    <circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" />
  </svg>
);

const EmojiIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8696a0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><line x1="9" y1="9" x2="9.01" y2="9" /><line x1="15" y1="9" x2="15.01" y2="9" />
  </svg>
);

const ClipIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8696a0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
  </svg>
);

const CameraIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8696a0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" />
  </svg>
);

const SendIcon: React.FC<{ lit?: boolean }> = ({ lit = false }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill={lit ? WA.green : '#8696a0'}>
    <path d="M2 21l21-9L2 3v7l15 2-15 2v7z" />
  </svg>
);

/* Tick duplo SVG — fiel ao WhatsApp real (em vez de char ✓✓ que renderiza diferente por OS). */
const DoubleTick: React.FC<{ color: string; size?: number }> = ({ color, size = 15 }) => (
  <svg width={size * 1.7} height={size} viewBox="0 0 28 16" fill="none" style={{ display: 'inline-block', verticalAlign: '-2px' }}>
    <path d="M2 8.5L6.5 13L14 4" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10 8.5L14.5 13L22 4" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ====== TypingDots — 3 pontos bounce em cascata ====== */
const TypingDots: React.FC<{ local: number; start: number }> = ({ local, start }) => {
  const lo = local - start;
  if (lo < 0 || lo > 16) return null;
  const bounce = (i: number) => {
    const phase = (lo - i * 2) % 6;
    if (phase < 0 || phase > 3) return 0;
    const p = phase / 3;
    return -Math.sin(p * Math.PI) * 3.5;
  };
  return (
    <div style={{ display: 'flex', gap: 4, padding: '0 4px', alignItems: 'center', height: 16 }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'rgba(233,237,239,0.55)', transform: `translateY(${bounce(i)}px)` }} />
      ))}
    </div>
  );
};

/* Background doodle do WhatsApp — pattern SVG sutil de motivos. */
const WhatsAppDoodle: React.FC = () => {
  const tile = (
    <svg width="280" height="280" viewBox="0 0 280 280" xmlns="http://www.w3.org/2000/svg" opacity="0.045">
      <g fill="none" stroke="#e9edef" strokeWidth="1.4">
        {/* balão discurso */}
        <path d="M40 50c0-8 7-15 15-15h50c8 0 15 7 15 15v25c0 8-7 15-15 15H70l-15 12v-12h-0c-8 0-15-7-15-15z" />
        {/* estrela */}
        <path d="M200 30l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" />
        {/* rosto smile */}
        <circle cx="230" cy="120" r="14" /><circle cx="225" cy="116" r="1.5" fill="#e9edef" /><circle cx="235" cy="116" r="1.5" fill="#e9edef" /><path d="M222 124c2 3 5 4 8 4s6-1 8-4" />
        {/* coração */}
        <path d="M60 160c-3-6-12-6-15 0-3-6-12-6-15 0 0 6 15 14 15 14s15-8 15-14z" />
        {/* raio */}
        <path d="M160 200l-8 18 6 0-4 16 14-20-6 0z" />
        {/* xícara */}
        <path d="M210 220h-12v10c0 8 5 14 12 14s12-6 12-14v-10z" /><path d="M222 224c4 0 7 3 7 7s-3 7-7 7" />
        {/* envelope */}
        <rect x="20" y="220" width="28" height="18" rx="2" /><path d="M20 222l14 9 14-9" />
      </g>
    </svg>
  );
  const url = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='280' height='280' viewBox='0 0 280 280' opacity='0.045'><g fill='none' stroke='%23e9edef' stroke-width='1.4'><path d='M40 50c0-8 7-15 15-15h50c8 0 15 7 15 15v25c0 8-7 15-15 15H70l-15 12v-12c-8 0-15-7-15-15z'/><path d='M200 30l4 12 12 4-12 4-4 12-4-12-12-4 12-4z'/><circle cx='230' cy='120' r='14'/><circle cx='225' cy='116' r='1.5' fill='%23e9edef'/><circle cx='235' cy='116' r='1.5' fill='%23e9edef'/><path d='M222 124c2 3 5 4 8 4s6-1 8-4'/><path d='M60 160c-3-6-12-6-15 0-3-6-12-6-15 0 0 6 15 14 15 14s15-8 15-14z'/><path d='M160 200l-8 18 6 0-4 16 14-20-6 0z'/><path d='M210 220h-12v10c0 8 5 14 12 14s12-6 12-14v-10z'/><path d='M222 224c4 0 7 3 7 7s-3 7-7 7'/><rect x='20' y='220' width='28' height='18' rx='2'/><path d='M20 222l14 9 14-9'/></g></svg>`)}`;
  return (
    <div style={{ position: 'absolute', inset: 0, backgroundImage: `url("${url}")`, backgroundRepeat: 'repeat', opacity: 1, pointerEvents: 'none' }} />
  );
};

/* ====== Bubble — entrada via spring landing (slide-up + scale) ====== */
const Bubble: React.FC<{ arriveAt: number; local: number; maxW?: number; bg: string; children: React.ReactNode }> = ({ arriveAt, local, maxW = 560, bg, children }) => {
  const { fps } = useVideoConfig();
  const arrive = spring({ frame: Math.max(0, local - arriveAt), fps, config: SPRING.landing });
  return (
    <div style={{
      maxWidth: maxW,
      background: bg,
      borderRadius: '4px 14px 14px 14px',
      padding: '10px 14px',
      opacity: arrive,
      transform: `translateY(${interpolate(arrive, [0, 1], [22, 0])}px) scale(${interpolate(arrive, [0, 1], [0.92, 1])})`,
      transformOrigin: '0 100%',
      boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
    }}>
      {children}
    </div>
  );
};

export const FeatureWhats: React.FC<{ t: number }> = ({ t }) => {
  const { fps } = useVideoConfig();

  /* Status dinâmico do header — alterna online / digitando... */
  const bubble1Arrive = 22;
  const bubble2Arrive = 82;
  const typing1 = t > 6 && t < bubble1Arrive;
  const typing2 = t > 60 && t < bubble2Arrive;
  const status = typing1 || typing2 ? 'typing' : 'online';

  /* Botão enviar acende quando o robô "envia" a bubble 2. */
  const sendLit = t >= 78 && t <= 90;

  /* Ticks: cinza (enviando) → azul (enviado) → verde (lido). */
  const tick1 = interpolate(t, [bubble1Arrive + 4, bubble1Arrive + 10, bubble1Arrive + 28, bubble1Arrive + 34], [0, 1, 1, 2], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tick2 = interpolate(t, [bubble2Arrive + 4, bubble2Arrive + 10, bubble2Arrive + 28, bubble2Arrive + 34], [0, 1, 1, 2], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tickColor = (s: number) => (s === 0 ? WA.tickGray : s === 1 ? WA.tickBlue : WA.greenStatus);

  const hdrIn = spring({ frame: Math.max(0, t), fps, config: SPRING.entrance });

  return (
    <div style={{ width: 980, height: 780, borderRadius: 18, overflow: 'hidden', background: WA.bg, boxShadow: '0 40px 90px rgba(0,0,0,0.7)', fontFamily: fonts.inter, display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <WhatsAppDoodle />

      {/* ============ HEADER WhatsApp ============ */}
      <div style={{ position: 'relative', background: WA.header, padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 14, borderBottom: '1px solid rgba(255,255,255,0.06)', zIndex: 5, opacity: hdrIn }}>
        <BackArrow />
        {/* avatar com logo WhatsApp */}
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: WA.green, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(37,211,102,0.3)' }}>
          <WhatsAppGlyph size={21} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: WA.ink, display: 'flex', alignItems: 'center', gap: 10 }}>
            Giro da Operação
          </div>
          <div style={{ fontSize: 11.5, color: WA.inkSoft, display: 'flex', alignItems: 'center', gap: 4, height: 16 }}>
            {status === 'typing' ? (
              <>
                <span style={{ color: WA.tickBlue }}>digitando</span>
                <TypingDots local={t} start={typing1 ? 6 : 60} />
              </>
            ) : (
              <>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: WA.greenStatus, display: 'inline-block' }} />
                online
              </>
            )}
          </div>
        </div>
        {/* ícones de call / vídeo / menu */}
        <PhoneIcon />
        <VideoIcon />
        <MenuDots />
        <div style={{ position: 'absolute', top: 10, right: 14, fontSize: 9, color: WA.greenStatus, fontWeight: 800, letterSpacing: '0.12em', background: 'rgba(0,168,132,0.12)', padding: '3px 7px', borderRadius: 5, border: '1px solid rgba(0,168,132,0.3)' }}>BOT</div>
      </div>

      {/* ============ CONVERSA ============ */}
      <div style={{ flex: 1, padding: '22px 26px', display: 'flex', flexDirection: 'column', gap: 12, position: 'relative', zIndex: 2 }}>

        {/* bubble 1 — tabela de backlog (resumo) */}
        <Bubble arriveAt={bubble1Arrive} local={t} maxW={520} bg={WA.bubbleIn}>
          <div style={{ fontSize: 12, fontWeight: 700, color: WA.name }}>Dmais Agendamento</div>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: WA.ink, margin: '6px 0 8px' }}>BACKLOG DMAIS (Todas as Cidades)</div>
          <div style={{ borderRadius: 8, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)' }}>
            {[
              ['Serra', '187', true], ['Viana', '92', false], ['Aracruz', '167', true], ['Cariacica', '44', false], ['Total', '543', false],
            ].map(([cid, val, hot], i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 10px', fontSize: 12, fontFamily: fonts.mono, background: i % 2 ? 'rgba(255,255,255,0.03)' : 'transparent', color: WA.ink }}>
                <span style={{ opacity: 0.75 }}>{cid}</span>
                <b style={{ color: hot ? '#fb923c' : WA.ink }}>{val}</b>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 10.5, color: WA.inkSoft, textAlign: 'right', marginTop: 6, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 5 }}>
            <span>14:10</span>
            <DoubleTick color={tickColor(tick1)} />
          </div>
        </Bubble>

        {/* bubble 2 — HERO: resumo do giro pousa com pop + botão enviar pisca */}
        <Bubble arriveAt={bubble2Arrive} local={t} maxW={560} bg={WA.bubbleIn}>
          <div style={{ border: '1px solid rgba(249,115,22,0.25)', borderRadius: 10, padding: '10px 12px' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: WA.name }}>Dmais Agendamento</div>
            <div style={{ fontSize: 14.5, fontWeight: 800, color: WA.ink, margin: '6px 0 8px' }}>📊 GIRO DA OPERAÇÃO · Atualização das 14h</div>
            <div style={{ fontSize: 13, lineHeight: 1.75, color: 'rgba(233,237,239,0.85)', fontFamily: fonts.mono }}>
              <TypeText text={'Instalações: 33 (↓26)\nViana: -13 no backlog\nSerra: -8 no backlog\nIbiraçu: +1 · Bora ativar!'} delay={bubble2Arrive + 4} cps={28} fontSize={13} color="rgba(233,237,239,0.85)" cursor={false} wrap frame={t} />
            </div>
            <div style={{ fontSize: 10.5, textAlign: 'right', marginTop: 6, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 5 }}>
              <span style={{ color: WA.inkSoft }}>14:11</span>
              <DoubleTick color={tickColor(tick2)} />
            </div>
          </div>
        </Bubble>
      </div>

      {/* ============ INPUT BAR — campo de enviar mensagem ============ */}
      <div style={{ background: WA.header, padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 14, borderTop: '1px solid rgba(255,255,255,0.06)', position: 'relative', zIndex: 5 }}>
        <EmojiIcon />
        <div style={{
          flex: 1,
          background: WA.input,
          borderRadius: 8,
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          fontSize: 13.5,
          color: WA.inkSoft,
        }}>
          <span>Mensagem</span>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 12 }}>
            <ClipIcon />
            <CameraIcon />
          </div>
        </div>
        {/* botão enviar — acende em verde quando o robô envia */}
        <div style={{
          width: 44, height: 44, borderRadius: '50%',
          background: sendLit ? WA.green : 'rgba(255,255,255,0.04)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'background 0.2s',
          boxShadow: sendLit ? '0 0 22px rgba(37,211,102,0.7)' : 'none',
          transform: sendLit ? 'scale(1.08)' : 'scale(1)',
        }}>
          <SendIcon lit={sendLit} />
        </div>
      </div>
    </div>
  );
};