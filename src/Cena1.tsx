import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile } from 'remotion';
import React from 'react';
import { fonts } from './design/fonts';
import { COLOR } from './design/tokens';
import { LayoutDashboard, Package, CalendarClock, Users, Presentation, Grid2X2, Timer, ArrowUpRight, Search, Bell, Settings, CheckCircle2 } from 'lucide-react';

export const Cena1_CentroDeComando: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ----- ANIMAÇÕES DO LOGIN (0 a 70 frames) -----
  const loginEntrance = spring({ frame, fps, config: { damping: 14, mass: 1 } });
  const loginScale = interpolate(loginEntrance, [0, 1], [0.6, 1]); 
  const loginOpacity = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: 'clamp' });
  const loginOut = interpolate(frame, [60, 75], [0, 1], { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' });
  const loginFinalOpacity = interpolate(loginOut, [0, 1], [1, 0]);
  const loginFinalScale = interpolate(loginOut, [0, 1], [1, 3]); 

  const typingFrame = Math.max(0, frame - 10);
  const usernameText = "rafaela@dmais.com.br".substring(0, Math.floor(typingFrame / 2));
  const passFrame = Math.max(0, frame - 35);
  const passText = "••••••••".substring(0, Math.floor(passFrame / 2));
  
  const btnClickScale = spring({ frame: Math.max(0, frame - 55), fps, config: { damping: 12 } });
  const btnScale = interpolate(btnClickScale, [0, 0.5, 1], [1, 0.95, 1], { extrapolateRight: 'clamp' });
  const btnText = frame > 55 ? "Autenticando..." : "Acessar Sistema";

  // ----- ANIMAÇÕES DO DASHBOARD (A partir do frame 75) -----
  const dashEntrance = spring({ frame: Math.max(0, frame - 75), fps, config: { damping: 14 } });
  
  // ZOOM CONTÍNUO
  const cameraZoom = interpolate(frame, [75, 300], [1, 1.8], { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' });
  const cameraPanX = interpolate(frame, [75, 300], [0, 250], { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' });
  const cameraPanY = interpolate(frame, [75, 300], [0, 80], { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' });
  
  const dashScale = interpolate(dashEntrance, [0, 1], [0.8, 1]) * cameraZoom;
  const dashOpacity = interpolate(frame, [75, 90], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Desfoque aos 2s (Frame 135)
  const dashBlur = interpolate(frame, [135, 155], [0, 12], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const dashDim = interpolate(frame, [135, 155], [1, 0.3], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const getRise = (delayFrames: number) => {
    return spring({ frame: Math.max(0, frame - (75 + delayFrames)), fps, config: { damping: 12 } });
  };

  // ----- TEXTOS DE COPY PREMIUM (Surgem em cascata) -----
  /* card segura até 262 (+0,7s) — 5 bullets são o argumento de venda, precisam de leitura */
  const textBgOpacity = interpolate(frame, [135, 155, 262, 282], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const textBgScale = interpolate(frame, [262, 292], [1, 0.92], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  
  const titleRise = spring({ frame: Math.max(0, frame - 140), fps, config: { damping: 14 } });
  const item1Rise = spring({ frame: Math.max(0, frame - 148), fps, config: { damping: 14 } });
  const item2Rise = spring({ frame: Math.max(0, frame - 154), fps, config: { damping: 14 } });
  const item3Rise = spring({ frame: Math.max(0, frame - 160), fps, config: { damping: 14 } });
  const item4Rise = spring({ frame: Math.max(0, frame - 166), fps, config: { damping: 14 } });
  const item5Rise = spring({ frame: Math.max(0, frame - 172), fps, config: { damping: 14 } });

  const clockSeconds = 14 + Math.floor(frame / fps);
  const displaySeconds = clockSeconds.toString().padStart(2, '0');

  return (
    <AbsoluteFill style={{ backgroundColor: COLOR.bg, color: COLOR.ink, fontFamily: fonts.inter }}>
      <div style={{ position: 'absolute', inset: 0, zIndex: 0, background: 'radial-gradient(720px 460px at 6% 4%, rgba(249,115,22,0.13), transparent 58%), radial-gradient(640px 520px at 98% 96%, rgba(225,29,72,0.07), transparent 60%)', transform: `scale(${cameraZoom}) translateX(${cameraPanX}px) translateY(${cameraPanY}px)` }} />
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', transform: `scale(${loginScale * loginFinalScale})`, opacity: loginOpacity * loginFinalOpacity, zIndex: 10, display: frame > 80 ? 'none' : 'flex' }}>
        <div style={{ width: '500px', background: 'linear-gradient(145deg, rgba(255,255,255,0.06), rgba(255,255,255,0.01))', backdropFilter: 'blur(30px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', padding: '50px', boxShadow: `0 30px 60px rgba(0,0,0,0.6)`, display: 'flex', flexDirection: 'column', gap: '24px', position: 'relative' }}>
          <div style={{ position: 'absolute', top: 0, left: '10%', width: '80%', height: '1px', background: 'linear-gradient(90deg, transparent, rgba(249,115,22,0.8), transparent)' }} />
          <Img
            src={staticFile('logo.png')}
            style={{ height: '50px', objectFit: 'contain', margin: '0 auto 10px auto' }} />
          <div style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '16px 20px', fontSize: '18px', color: '#94a3b8', display: 'flex', alignItems: 'center' }}><span style={{ opacity: 0.5, marginRight: 15 }}>✉️</span>{usernameText} {frame % 15 < 7 && frame < 35 && <span style={{ width: 2, height: 20, background: '#f97316', marginLeft: 5 }} />}</div>
          <div style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '16px 20px', fontSize: '18px', color: '#94a3b8', display: 'flex', alignItems: 'center' }}><span style={{ opacity: 0.5, marginRight: 15 }}>🔒</span>{passText} {frame % 15 < 7 && frame >= 35 && frame < 55 && <span style={{ width: 2, height: 20, background: '#f97316', marginLeft: 5 }} />}</div>
          <div style={{ marginTop: '10px', background: frame > 55 ? '#059669' : 'linear-gradient(90deg, #f97316, #e11d48)', padding: '18px', borderRadius: '12px', textAlign: 'center', fontSize: '20px', fontWeight: 600, color: 'white', transform: `scale(${btnScale})`, transition: 'background 0.2s' }}>{btnText}</div>
        </div>
      </AbsoluteFill>
      {/* DASHBOARD */}
      <AbsoluteFill style={{ opacity: dashOpacity * dashDim, filter: `blur(${dashBlur}px)`, display: frame < 60 ? 'none' : 'flex', flexDirection: 'column', zIndex: 5, transform: `scale(${dashScale}) translateX(${cameraPanX}px) translateY(${cameraPanY}px)` }}>
        
        <div style={{ width: '100%', height: '64px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', padding: '0 32px', background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(10px)', opacity: getRise(0), transform: `translateY(${interpolate(getRise(0), [0, 1], [-20, 0])}px)` }}>
          <Img
            src={staticFile('logo.png')}
            style={{ height: '32px', objectFit: 'contain' }} />
          <div style={{ marginLeft: '40px', display: 'flex', gap: '24px', fontSize: '13px', fontWeight: 500, color: 'rgba(255,255,255,0.5)' }}>
            <span style={{ color: 'white' }}>Home</span><span>Estoque</span><span>Técnicos</span><span>Relatórios</span>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '20px', color: 'rgba(255,255,255,0.6)' }}>
            <Search size={18} /><Bell size={18} /><Settings size={18} />
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#f97316', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '12px' }}>RA</div>
          </div>
        </div>

        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(0, 4.6fr) minmax(0, 7.5fr)', alignItems: 'center', gap: '50px', padding: '0 40px', maxWidth: '1440px', margin: '0 auto', width: '100%' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.78)', padding: '6px 12px', borderRadius: '999px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.10)', opacity: getRise(2), transform: `translateY(${interpolate(getRise(2), [0, 1], [20, 0])}px)` }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#f97316', boxShadow: '0 0 0 4px rgba(249,115,22,0.14)' }} /> Portal D+
            </div>
            <h1 style={{ fontFamily: fonts.inter, fontSize: '52px', fontWeight: 600, lineHeight: 1.0, letterSpacing: '-0.03em', color: '#fff', marginTop: '18px', opacity: getRise(5), transform: `translateY(${interpolate(getRise(5), [0, 1], [20, 0])}px)` }}>
              Olá, <span style={{ color: '#f97316' }}>Rafaela</span>
            </h1>
            <p style={{ marginTop: '12px', fontSize: '14.5px', lineHeight: 1.5, color: 'rgba(255,255,255,0.58)', opacity: getRise(8), transform: `translateY(${interpolate(getRise(8), [0, 1], [20, 0])}px)` }}>
              Bem-vindo de volta, <b style={{ color: 'rgba(255,255,255,0.92)', fontWeight: 600 }}>rafaela@dmais.com.br</b><br/>Acesso total ao portal.
            </p>
            <div style={{ marginTop: '30px', paddingTop: '24px', borderTop: '1px solid rgba(255,255,255,0.07)', width: '100%', opacity: getRise(11), transform: `translateY(${interpolate(getRise(11), [0, 1], [20, 0])}px)` }}>
              <div style={{ fontSize: '50px', fontWeight: 600, color: '#fff', lineHeight: 1, fontFamily: fonts.mono }}>
                09:42<span style={{ color: '#f97316' }}>:{displaySeconds}</span>
              </div>
            </div>
          </div>

          <div style={{ padding: '8px', borderRadius: '28px', background: 'rgba(255,255,255,0.028)', border: '1px solid rgba(255,255,255,0.09)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '16px', borderRadius: '21px', background: 'linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0))' }}>
              
              <div style={{ fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.16em', color: 'rgba(255,255,255,0.40)', marginBottom: '-4px', opacity: getRise(10), transform: `translateY(${interpolate(getRise(10), [0, 1], [20, 0])}px)` }}>Gestão</div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ gridColumn: '1 / -1', position: 'relative', display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', borderRadius: '14px', background: 'linear-gradient(180deg, rgba(249,115,22,0.10), rgba(249,115,22,0.02))', border: '1px solid rgba(249,115,22,0.24)', opacity: getRise(13), transform: `translateY(${interpolate(getRise(13), [0, 1], [20, 0])}px)` }}>
                  <div style={{ width: '38px', height: '38px', flex: '0 0 auto', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(249,115,22,0.16)', border: '1px solid rgba(249,115,22,0.30)', color: '#fdba74' }}><LayoutDashboard size={18} /></div>
                  <div style={{ minWidth: 0, flex: 1 }}><div style={{ fontSize: '14px', fontWeight: 650, color: '#fff' }}>Financeiro</div><div style={{ fontSize: '11px', color: 'rgba(253,186,116,0.72)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Projeções, produção, ciclos e receita.</div></div>
                  <ArrowUpRight size={18} color="#fdba74" />
                </div>
                
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', borderRadius: '14px', background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))', border: '1px solid rgba(255,255,255,0.10)', opacity: getRise(16), transform: `translateY(${interpolate(getRise(16), [0, 1], [20, 0])}px)` }}>
                  <div style={{ width: '38px', height: '38px', flex: '0 0 auto', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.10)', color: 'rgba(255,255,255,0.78)' }}><Package size={18} /></div>
                  <div style={{ minWidth: 0, flex: 1 }}><div style={{ fontSize: '14px', fontWeight: 650, color: '#fff' }}>Estoque</div><div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.58)' }}>Saldo por técnico.</div></div>
                </div>

                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', borderRadius: '14px', background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))', border: '1px solid rgba(255,255,255,0.10)', opacity: getRise(19), transform: `translateY(${interpolate(getRise(19), [0, 1], [20, 0])}px)` }}>
                  <div style={{ width: '38px', height: '38px', flex: '0 0 auto', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.10)', color: 'rgba(255,255,255,0.78)' }}><CalendarClock size={18} /></div>
                  <div style={{ minWidth: 0, flex: 1 }}><div style={{ fontSize: '14px', fontWeight: 650, color: '#fff' }}>Agendamento</div><div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.58)' }}>Logística reversa.</div></div>
                </div>

                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', borderRadius: '14px', background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))', border: '1px solid rgba(255,255,255,0.10)', opacity: getRise(22), transform: `translateY(${interpolate(getRise(22), [0, 1], [20, 0])}px)` }}>
                  <div style={{ width: '38px', height: '38px', flex: '0 0 auto', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.10)', color: 'rgba(255,255,255,0.78)' }}><Users size={18} /></div>
                  <div style={{ minWidth: 0, flex: 1 }}><div style={{ fontSize: '14px', fontWeight: 650, color: '#fff' }}>Técnicos</div><div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.58)' }}>Diretório detalhado.</div></div>
                </div>

                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', borderRadius: '14px', background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))', border: '1px solid rgba(255,255,255,0.10)', opacity: getRise(25), transform: `translateY(${interpolate(getRise(25), [0, 1], [20, 0])}px)` }}>
                  <div style={{ width: '38px', height: '38px', flex: '0 0 auto', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.10)', color: 'rgba(255,255,255,0.78)' }}><Presentation size={18} /></div>
                  <div style={{ minWidth: 0, flex: 1 }}><div style={{ fontSize: '14px', fontWeight: 650, color: '#fff' }}>Apresentações</div><div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.58)' }}>Decks e propostas.</div></div>
                </div>
              </div>

              <div style={{ fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.16em', color: 'rgba(255,255,255,0.40)', marginBottom: '-4px', marginTop: '10px', opacity: getRise(27), transform: `translateY(${interpolate(getRise(27), [0, 1], [20, 0])}px)` }}>Operação</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', borderRadius: '14px', background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))', border: '1px solid rgba(255,255,255,0.10)', opacity: getRise(30), transform: `translateY(${interpolate(getRise(30), [0, 1], [20, 0])}px)` }}>
                  <div style={{ width: '38px', height: '38px', flex: '0 0 auto', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.10)', color: 'rgba(255,255,255,0.78)' }}><Grid2X2 size={18} /></div>
                  <div style={{ minWidth: 0, flex: 1 }}><div style={{ fontSize: '14px', fontWeight: 650, color: '#fff' }}>Backlog</div><div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.58)' }}>Fila de ordens.</div></div>
                </div>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', borderRadius: '14px', background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))', border: '1px solid rgba(255,255,255,0.10)', opacity: getRise(33), transform: `translateY(${interpolate(getRise(33), [0, 1], [20, 0])}px)` }}>
                  <div style={{ width: '38px', height: '38px', flex: '0 0 auto', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.10)', color: 'rgba(255,255,255,0.78)' }}><Timer size={18} /></div>
                  <div style={{ minWidth: 0, flex: 1 }}><div style={{ fontSize: '14px', fontWeight: 650, color: '#fff' }}>Prazo</div><div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.58)' }}>SLA de atendimento.</div></div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ display: frame < 135 || frame > 270 ? 'none' : 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 20, transform: `scale(${textBgScale})` }}>
        
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at center, rgba(0,0,0,0.4), transparent)', opacity: textBgOpacity, zIndex: -1 }} />
        
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.1)',
          backdropFilter: 'blur(16px)',
          padding: '40px 60px',
          borderRadius: '32px',
          boxShadow: '0 40px 80px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.1)',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          opacity: textBgOpacity
        }}>
          
          <div style={{ fontSize: '16px', fontWeight: 600, color: '#f97316', letterSpacing: '0.15em', textTransform: 'uppercase', opacity: titleRise, transform: `translateY(${interpolate(titleRise, [0, 1], [20, 0])}px)` }}>
            Autenticação Nível 1: Acesso Total
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '5px' }}>
            
            <div style={{ fontSize: '32px', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '16px', opacity: item1Rise, transform: `translateY(${interpolate(item1Rise, [0, 1], [20, 0])}px)` }}>
              <CheckCircle2 color="#f97316" size={32} /> Inteligência Financeira e Projeções
            </div>
            
            <div style={{ fontSize: '32px', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '16px', opacity: item2Rise, transform: `translateY(${interpolate(item2Rise, [0, 1], [20, 0])}px)` }}>
              <CheckCircle2 color="#f97316" size={32} /> Gestão de Performance Técnica
            </div>
            
            <div style={{ fontSize: '32px', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '16px', opacity: item3Rise, transform: `translateY(${interpolate(item3Rise, [0, 1], [20, 0])}px)` }}>
              <CheckCircle2 color="#f97316" size={32} /> Monitoramento Analítico de SLA
            </div>

            <div style={{ fontSize: '32px', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '16px', opacity: item4Rise, transform: `translateY(${interpolate(item4Rise, [0, 1], [20, 0])}px)` }}>
              <CheckCircle2 color="#f97316" size={32} /> Rastreabilidade Global de Estoque
            </div>

            <div style={{ fontSize: '32px', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '16px', opacity: item5Rise, transform: `translateY(${interpolate(item5Rise, [0, 1], [20, 0])}px)` }}>
              <CheckCircle2 color="#f97316" size={32} /> Automação de Relatórios Estratégicos
            </div>

          </div>

        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
