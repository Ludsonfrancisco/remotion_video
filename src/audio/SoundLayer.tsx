import React from 'react';
import { Audio, Sequence, interpolate, staticFile } from 'remotion';
import { T4 } from '../cena4/timeline';

/* ============================================================
   SOUND LAYER — Dmais Portal
   ------------------------------------------------------------
   Camada de sound design do Master (2.624f @ 30fps ≈ 87,5s).
   Mapeia SFX proceduralmente sintetizados (public/audio/*.wav)
   aos beats-mestre da capa + 4 cenas.

   Offsets-mestre (TransitionSeries sobrepõe as transições):
     CAPA = 0 (45f)
     C1 = 45 − 12 (fade)          = 33
     C2 = 33 + 300 − 20 (fade)    = 313
     C3 = 313 + 425 − 1 (corte)   = 737
     C4 = 737 + 931 − 24 (slide)  = 1644
   Total: 1644 + 980 (C4) = 2624.

   Trilha musical — 3 clipes premium (HeyGen retrieve), um por arco:
     ATO I  (m0000-m0790)  bgm-atoA-v2.wav — groove desde a capa;
                            morre com o preto da Meta Diária (~0,5s silêncio)
     ATO II (m0737-m1312)  bgm-atoB.mp3 — DROP com o texto da C3 (clímax muda)
     PAUSA  (início da C4) silêncio (efeito "acabou" + 0,5s) — só air-bed
     ATO III               bgm-atoC.mp3 — resolve (typing + features + crédito)
   ============================================================ */

const FPS = 30;
const MASTER_LEN = 2624;

/** Ganho-mestre da camada de SFX. Deixa headroom p/ BGM + VO. */
const MASTER = 0.85;

/** Caminho do SFX na pasta public/audio/. */
const S = (name: string) => staticFile(`audio/${name}.wav`);

/* catálogo de SFX gerados + duração approx. em frames (30fps).
   usado só p/ dimensionar a janela do Sequence (áudio é cortado
   no fim da janela; folga de +2f evita cut audible). */
const DURF: Record<string, number> = {
  click: 8,
  'click-soft': 9,
  'key-press': 8,
  typing: 47,
  pop: 20,
  ping: 42,
  chime: 78,
  sparkle: 57,
  whoosh: 19,
  'whoosh-short': 15,
  'whoosh-cinematic': 170,
  'impact-bass-1': 66,
  'impact-bass-2': 80,
  riser: 302,
  notification: 76,
  'glitch-1': 82,
  'air-bed': 1890,
};

type Cue = { f: number; s: keyof typeof DURF; v?: number };

/* --- helpers de offset-mestre -------------------------------- */
const C1_START = 33;    // capa 45 − 12 (fade)
const C2_START = 313;   // 33 + 300 − 20 (fade)
const C3_START = 737;   // 313 + 425 − 1 (corte seco)
const C4_START = 1644;  // 737 + 931 − 24 (slide)
const C1 = (n: number) => C1_START + n;
const C2 = (n: number) => C2_START + n;
const C3 = (n: number) => C3_START + n;
const C4 = (n: number) => C4_START + n;

/* ============================================================
   CUE TIMELINE — mestre (frames @ 30fps)
   ============================================================ */

// C1 — ACESSO & CENTRO DE COMANDO (login → dashboard → glass card)
const C1_CUES: Cue[] = [
  // abertura SEM hit: o teclado da trilha abre sozinho; o bumbo contínuo
  // entra na "volta" do groove (ver re-edição do ATO I no JSX abaixo).
  { f: C1(10), s: 'typing', v: 0.35 },       // digitação do login (admin@...)
  { f: C1(55), s: 'click', v: 0.7 },         // botão "Acessar Sistema"
  { f: C1(75), s: 'whoosh-short', v: 0.55 }, // dashboard aparece
  // glass card "Autenticação Nível 1": SÓ um sparkle sutil — os 5 pops +
  // chime destoavam da trilha (feedback do diretor). Itens entram mudos.
  { f: C1(135), s: 'sparkle', v: 0.22 },
  { f: C1(278), s: 'whoosh', v: 0.5 },       // fade C1→C2 aterra
];

// C2 — INTELIGÊNCIA FINANCEIRA + META DIÁRIA (re-timed p/ 395f)
const C2_CUES: Cue[] = [
  // banner "Painel Financeiro": SÓ sparkle — o impact aqui "engasgava" com o groove
  { f: C2(2), s: 'sparkle', v: 0.35 },
  { f: C2(70), s: 'whoosh-short', v: 0.5 },  // cursor viaja p/ aba Produção
  { f: C2(113), s: 'click', v: 0.7 },        // CLIQUE Produção + ripple
  { f: C2(116), s: 'whoosh', v: 0.55 },      // mergulho de câmera
  // REVISÃO DE SOM: chime da headline removido (tom puro solto); pings dos
  // contadores removidos (bip sintético cru 1,4kHz — metralhadora de bips);
  // pops mais baixos: os cards falam por si.
  { f: C2(146), s: 'pop', v: 0.4 },          // card Dia Útil (hero)
  { f: C2(176), s: 'pop', v: 0.36 },         // card Sábado
  { f: C2(206), s: 'pop', v: 0.34 },         // card Dom/Feriado
  { f: C2(235), s: 'click-soft', v: 0.4 },   // faixa KPI pousa
  { f: C2(284), s: 'whoosh-short', v: 0.5 }, // desfoque sobe (último take)
  // (sparkle+chime das frases finais REMOVIDOS — "som aleatório"; só o clímax)
  { f: C2(314), s: 'impact-bass-1', v: 0.85 },// CLÍMAX C2: "É assim que grandes metas"
];

// C3 — O PESO DA EXCELÊNCIA (BRIDGE → fórmula → LENDA)
// Agora copy entra ANTES do clique (m4) como bridge narrativo.
const C3_CUES: Cue[] = [
  { f: C3(0), s: 'impact-bass-2', v: 0.9 },  // DROP: sai do silêncio direto no impacto + trilha aventura
  // (sparkle/chime/ping do bridge REMOVIDOS — soavam como "efeito solto" sobre o drop)
  { f: C3(115), s: 'click', v: 0.75 },       // CLIQUE Técnicos (após 2s de leitura do bridge)
  { f: C3(115), s: 'impact-bass-1', v: 0.7 },// impacto do drop
  { f: C3(235), s: 'whoosh-short', v: 0.55 },// TAKE 2 equipe revela
  // KPIs: 4 pops viravam metralhadora — só o primeiro e o último, baixos
  { f: C3(247), s: 'pop', v: 0.34 },         // KPI 1
  { f: C3(271), s: 'pop', v: 0.34 },         // KPI 4
  // (ping do take 3 e do "100" removidos — tom puro solto; o whoosh e o
  //  desenho do anel carregam o momento)
  { f: C3(485), s: 'pop', v: 0.4 },          // centro "100" pousa (pop curto, não bipe)
  { f: C3(493), s: 'chime', v: 0.32 },       // "É matemática." (mais discreto)
  // RISER 10s → crava exatamente na COROA do Lenda (t4.s+65 = C3(740))
  { f: C3(438), s: 'riser', v: 0.3 },
  { f: C3(557), s: 'whoosh-short', v: 0.5 }, // zoom ao encontro da frase (hold ~3s)
  // DROP DE VERDADE na entrada do card "Tier Lenda · Flavio Mendes":
  // bass-1 (ataque) + bass-2 (corpo) empilhados = o drop pedido pelo diretor
  { f: C3(675), s: 'impact-bass-1', v: 0.9 },
  { f: C3(675), s: 'impact-bass-2', v: 0.85 },
  // (ping da nota removido — o riser já está subindo por baixo; menos é mais)
  { f: C3(740), s: 'impact-bass-1', v: 0.95 },// coroa revelada
  { f: C3(740), s: 'sparkle', v: 0.5 },      // shimmer da coroa
  { f: C3(747), s: 'whoosh-short', v: 0.55 },// ZOOM de destaque na frase-lenda (hold 4,7s)
];

// C4 — PAUSA + "E tem muito mais" + features → mosaico → crédito final
const C4_CUES: Cue[] = [
  // PAUSE: efeito "acabou" (m1240-m1270, 1s) — baixa impacto sutil
  { f: C4(0), s: 'impact-bass-1', v: 0.35 },  // thud final do clímax C3
  // SILEÊNCIO m1270-m1315 (1,5s) — sem cues, só ar-bed
  // APÓS O SILÊNCIO: digitação "E tem muito mais..." letra-a-letra
  // As tecladas individuais (key-press × 16) são geradas abaixo no JSX.
  { f: C4(T4.REVEAL), s: 'sparkle', v: 0.35 },     // reveal headline (só 1 — dobrado soava solto)
  // FEATURES — sons curtos e percussivos; notification (tom de 2,5s) fora
  { f: C4(T4.F1), s: 'pop', v: 0.5 },           // WhatsApp: mensagem chega (pop curto)
  { f: C4(T4.F1) + 3, s: 'whoosh-short', v: 0.45 },
  { f: C4(T4.F2), s: 'click-soft', v: 0.5 },    // Cronômetro SLA
  { f: C4(T4.F3), s: 'click-soft', v: 0.45 },   // Gestão de Estoque
  { f: C4(T4.F4), s: 'click-soft', v: 0.45 },   // Central de apresentações
  { f: C4(T4.MOSAIC), s: 'whoosh-short', v: 0.5 }, // mosaico pull-in
  { f: C4(T4.MOSAIC) + 17, s: 'chime', v: 0.3 },    // "Um portal. Toda a operação."
  // CRÉDITO — trilha de impacto para terminar: drop + cauda cinematográfica
  { f: C4(T4.CREDIT), s: 'impact-bass-2', v: 0.85 }, // crédito revela (DROP)
  { f: C4(T4.CREDIT), s: 'whoosh-cinematic', v: 0.45 }, // cauda épica sob o crédito
  { f: C4(T4.CREDIT) + 10, s: 'sparkle', v: 0.4 },  // "Ludson Correa"
  { f: C4(T4.CREDIT) + 28, s: 'chime', v: 0.36 },   // "um projeto palmbook"
  { f: C4(T4.END - 45), s: 'impact-bass-1', v: 0.6 }, // botão final — fecha o vídeo
];

const ALL_CUES: Cue[] = [...C1_CUES, ...C2_CUES, ...C3_CUES, ...C4_CUES];

/* ============================================================
   COMPONENTES
   ============================================================ */

/** Um SFX pontual posicionado num frame-mestre. */
const Sfx: React.FC<{ cue: Cue }> = ({ cue }) => {
  const dur = DURF[cue.s] + 2;
  return (
    <Sequence from={cue.f} durationInFrames={dur} layout="none">
      <Audio src={S(cue.s)} volume={(cue.v ?? 0.5) * MASTER} />
    </Sequence>
  );
};

export const SoundLayer: React.FC = () => {
  return (
    <>
      {/* Cama de textura "ar" — mantém a peça viva; loop (asset 1890f < master).
           DUCK nos dois silêncios dramáticos (preto C2→C3 e pausa pós-Lenda):
           o "silêncio" fica mais fundo sem morrer digitalmente. */}
      <Sequence from={0} durationInFrames={MASTER_LEN} layout="none">
        <Audio
          src={S('air-bed')}
          volume={(f) => {
            const base = 0.22 * MASTER;
            const duck1 = interpolate(f, [718, 726, 735, 741], [1, 0.32, 0.32, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            const duck2 = interpolate(f, [C4_START - 6, C4_START + 4, C4_START + T4.REVEAL - 6, C4_START + T4.REVEAL + 8], [1, 0.32, 0.32, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            return base * duck1 * duck2;
          }}
          loop
        />
      </Sequence>

      {/* SFX pontuais mapeados ao frame-mestre */}
      {ALL_CUES.map((cue, i) => (
        <Sfx key={i} cue={cue} />
      ))}

      {/* DIGITAÇÃO "E tem muito mais..." — 16 key-press sincronizados ao TypeText (8 cps).
           Começa em C4(T4.REVEAL + 6), um key a cada ~3,75 frames. Cada tecla casada ao char. */}
      {Array.from({ length: 16 }, (_, i) => {
        const keyFrame = C4(T4.REVEAL + 6) + Math.round(i * (30 / 8));
        return (
          <Sequence key={`key-${i}`} from={keyFrame} durationInFrames={DURF['key-press'] + 2} layout="none">
            <Audio src={S('key-press')} volume={0.35 * MASTER} />
          </Sequence>
        );
      })}

      {/* === BGM — 3 clipes premium (HeyGen retrieve), um por arco ===
           A troca de estilo NÃO acontece mais no clímax da C2: o Ato I segue
           inteiro até o match cut C2→C3 (m619) e faz crossfade de 15f com o
           Ato II, mascarado pelo impact-bass do corte.
           BGM @ 0,30-0,52 → SFX impactos (0,28-0,81) cortam por cima. */}

      {/* ATO I — bgm-atoA-v2 (groove com bumbo desde cedo), trilha ÚNICA e
           contínua por C1+C2. FINAL DRAMÁTICO: o texto da Meta Diária some
           "de vez" (preto na C2 ~m606) e a trilha morre junto (fade 600→612)
           → ~0,5s de SILÊNCIO total → drop do Ato II com o texto da C3. */}
      {/* fade musical de ~1,1s (não corta o groove no meio do compasso) —
           começa a morrer junto com o desfoque final e zera no preto (m724) */}
      <Sequence from={0} durationInFrames={726} layout="none">
        <Audio
          src={staticFile('audio/bgm-atoA-v2.wav')}
          volume={(f) => interpolate(f, [0, 690, 724], [0.34, 0.34, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
          loop
        />
      </Sequence>

      {/* ATO II — aventura/clímax. DROP SECO no início da C3, junto com o texto
           "Avaliar gente não é achismo" (clímax muda aqui). Até a pausa. */}
      <Sequence from={C3_START} durationInFrames={C4_START - C3_START} layout="none">
        {/* micro fade-in anti-click + DUCK durante o hold da frase-lenda
             (C3 local 762→910): trilha desce p/ 0,26 e a respiração fica em destaque */}
        <Audio
          src={staticFile('audio/bgm-atoB.mp3')}
          volume={(f) => interpolate(f, [0, 6, 762, 776, 900, 914], [0, 0.42, 0.42, 0.26, 0.26, 0.42], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
          loop
        />
      </Sequence>

      {/* RESPIRAÇÃO OFEGANTE (homem, ritmada) EM DESTAQUE — começa CRAVADA no
           primeiro pulso do texto (pico da senoide em C3≈766 → master 1503 ≈ 50,1s).
           O sample tem ritmo próprio de arfada e decai sozinho em ~4s (morre no iris);
           por cima, um swell leve na MESMA fase do pulso visual. */}
      {/* CORAÇÃO NO BPM DO TEXTO: heart-bpm.wav = 1 ciclo lub-dub reamostrado
           para 0,873s (= período exato do pulso, sin·0.24 ≈ 68,7 BPM) × 7.
           O "lub" cai no PICO de cada pulso do texto (início m1503 ≈ 50,1s → ~55s). */}
      <Sequence from={C3_START + 766} durationInFrames={147} layout="none">
        <Audio
          src={staticFile('audio/heart-bpm.wav')}
          volume={(f) => {
            const ramp = interpolate(f, [0, 4, 133, 147], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            const pulse = 0.5 + 0.5 * Math.sin((766 + f) * 0.24); // fase idêntica ao texto
            return ramp * (0.6 + 0.25 * pulse); // 0,60 → 0,85, batida cravada no pulso
          }}
        />
      </Sequence>

      {/* PAUSA (início da C4) — SEM BGM. Só air-bed + SFX do "acabou" */}

      {/* ATO III — resolve VOLTA junto com o typing (C4 + REVEAL), volume 0,52 */}
      <Sequence from={C4_START + T4.REVEAL} durationInFrames={MASTER_LEN - (C4_START + T4.REVEAL)} layout="none">
        <Audio src={staticFile('audio/bgm-atoC.mp3')} volume={0.52} loop />
      </Sequence>
    </>
  );
};