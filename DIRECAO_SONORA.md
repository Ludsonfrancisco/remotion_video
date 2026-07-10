# #16 — DIREÇÃO MUSICAL E SOUND DESIGN — Dmais Portal

> Tratado como **um único sistema narrativo**: imagem, movimento, trilha e SFX não são
> disciplinas isoladas. Cada recomendação aqui considera o reforço conjunto.
> Diretor de áudio premiado (Apple / Stripe / Linear / Framer / Tesla).
> Vídeo-alvo: **Master Remotion — 1.870 frames @ 30fps ≈ 62,3s**, 4 cenas.

---

## 0. Estado atual (snapshot 09/07/2026)

- Master: `src/Master.tsx` (costura C1→C2→C3→C4 com TransitionSeries).
- **Offsets-mestre** (correção das transições com overlap):
  - C1 = `0` · C2 = `280` · C3 = `619` · C4 = `1170`.
- Áudio **antes deste trabalho**: nenhum — só imagem. Agora:
  - `public/audio/*.wav` — 16 SFX + 1 cama de textura (sintetizados proceduralmente em `scripts/gen_sfx.py` com numpy/scipy; **sem APIs externas**).
  - `src/audio/SoundLayer.tsx` — camada de áudio do Master, mapeada ao frame-mestre.
- **BGM**: ainda não composta/sourcing — este doc define a direção completa; o slot está reservado em `SoundLayer.tsx`.

---

## 1. Estrutura Musical

A peça têm 4 atos visuais e a trilha deve espelhar seus **4 arcos emocionais** dentro de ~62s:

| Atos | Cena | Tempo (m-frame) | Função musical |
|---|---|---|---|
| **Ato I — Pórtico** | C1 login→glass card | 0,0–9,3s (m000-280) | **Convite**: baixa densidade, expectativa |
| **Ato II — Investigação** | C2 financeiro→meta | 9,3–18,3s (m280-540) | **Curiosidade→conquista**: pulse crescente |
| **Ato III — Método + Lenda** | C3 equipe→coroa | 18,3–40,6s (m619-1194) | **Tensão→épicos**: o coração dramático do vídeo |
| **Ato IV — Expansão + fecho** | C4 features→crédito | 40,6–62,3s (m1170-1870) | **Confirmação → assinatura**: relax-resolve |

- **Progressão**: sim. A densidade instrumental cresce de Ato I → Ato III e **recua** no Ato IV até o silêncio do tail final.
- **Tensão**: concentra-se no Ato III (fórmula → coroa). É o pico.
- **Alívios**: o match-cut seco C2→C3 (`m619`, **silêncio de corte**, sem cue) é o primeiro respiro; o reveal `"E tem muito mais..."` (`m1210`) é o segundo.
- **Construção clímax-resolução**: 3 clímax escalonados —
  1. C2 frase *"É assim que grandes metas..."* (`m566`, impact-bass-1)
  2. C3 coroa do Lenda (`m1149`, impact-bass-1 + riser crest)
  3. C4 crédito *"Ludson Correa"* (`m1755`, impact-bass-2)
  — decrescendo em magnitude narrativa: économia → emocional → identidade. É progressivo, não telegrafado.
- **Resolução**: tail com reverb/decay no crédito (`m1783+`), chegando ao silêncio em ~62s.

Se a trilha permanecer a mesma durante o vídeo inteiro (intensidade/ritmo/instrumentação), perde-se a **escuta-do-tempo**: a música para de ser narrativa e vira decoração, o que é o que mais destrói peças tipo Linear/Stripe — ali a música respira com a UI.

---

## 2. Dinâmica

| Mf | Tempo | Evento | Dinâmica |
|---:|---:|---|---|
| `010` | 0,33s | começa a digitar | **textura baixa**, ar só |
| `055` | 1,83s | clique "Acessar" | **primeiro acento** seco |
| `075` | 2,50s | dashboard revela | whoosh — **micro-levantamento** |
| `135-190` | 4,5–6,3s | glass card + 5 acessos | **crescendo de relevos** (sparkle + chime + 5 pops) |
| `280` | 9,3s | fade C1→C2 | whoosh aterrissa — **respiro** |
| `363` | 12,1s | clique em Produção | acento seco (segundo micro-impacto) |
| `366` | 12,2s | mergulho de câmera | **queda** (downlifter implícito) |
| `396-485` | 13,2–16,2s | 3 cards + KPIs cascateando | **build-up curto** (pops em escada) |
| `524` | 17,5s | desfoque do último take | respiro |
| `566` | 18,9s | **CLÍMAX C2** | **DROP forte** (impact-bass-1) |
| `619` | 20,6s | match cut C2→C3 | **CORTE SECO silencioso** (baixíssimo) |
| `674` | 22,5s | clique em Técnicos | acento seco |
| `849` | 28,3s | riser inicia | **RIser 10s** montando p/ coroa |
| `999` | 33,3s | "100" central | ping — micro-pico local |
| `1084` | 36,1s | Lenda entra + fogo | **drop** (impact-bass-2) |
| `1149` | 38,3s | **CLÍMAX GERAL**: coroa | **DROP MÁXIMO** (impact-bass + riser crest + sparkle) |
| `1166` | 38,9s | slide C3→C4 aterra | whoosh — respiro |
| `1260-1665` | 42,0–55,5s | 4 features em mosaico | **groove de baixa densidade** UI (notifications, clicks, pings) |
| `1589` | 53,0s | riser whoosh-cinematic inicia | **build p/ crédito** |
| `1755` | 58,5s | **CLÍMAX C4** crédito | impact-bass-2 |
| `1783-1870` | 59,4–62,3s | palmbook + tail | **resolução** — chime + reverb tail → silêncio |

**Mudanças explícitas** — usar 4 camadas musicais:
1. **Bed** (sub + ar): do 0 ao 566.
2. **Pulse / groove** leve: entra no `m396` (Ato II) e sai no `m1084` (deixa o clímax do Lenda respirar em raw impact).
3. **Épico**: entra com o riser `m849`, crava no `m1149`, vaza em sustain até `m1166`.
4. **Resolve/outro**: entra no `m1755` e decai p/ silêncio.

Pausas dramáticas (não-zero): durante `m366-380` (pós-mergulho, ante o headline) e `m1052-1084` (zoom para a frase). Silêncio absoluto (com air-bed): só no frame `1870`.

---

## 3. Ritmo

- **BPM mestre: 92** (andante / movido-contido). Razões:
  - Suporta UI clicks como subdivisões (sem sudoer a BGM).
  - 92 BPM → semicorda colcheia = 0,652s (~20 frames). A maioria dos reveals de UI (`396/426/456`, `800/808/816/824`) cai numa janela de 0,4–0,8s — **quase gruda no beat** com ajuste de ±2f.
- **Pulsação**: utilizar **4-on-the-floor sutil** (kick muito filtrado, ~ -16 dBFS) só no Ato II (`m396-566`) e reentrar (com mais energia) em `m849-1149`. Retirar nos Ato I e Ato IV — eles pedem **aspereza urbana / ar**, não pulso.
- **Cadência interna das cenas**: cada card/anel usa mola (spring) Landing ~ no qual o counter ("ping") trova. A sincronização já está bom — referenciar a spring landing + 1f é a regra para os acentos.
- **Dessincronia a corrigir** (quando BGM chegar):
  - O **riser atual** (`gen_sfx` 10s) foi rota `m849→m1149` (= 300f) para **crest exatamente na coroa**. Se uma BGM comprada tiver seu próprio build, **deslocar** ou substituir; o riser só entra se a BGM não construir.
  - O `impact-bass-1` `m566` (C2) cai 4f antes do fim do plateau C2; é proposital (J-cut) — deixar.
- **Syncbeat recomendado**: master clock a 92 BPM, com downbeats alinhados a: `m075, m135, m363, m524, m566, m619, m919, m1149, m1755`. Use estes como âncora na edição da BGM.

---

## 4. Storytelling Musical — por cena

| Cena | Emoção-alvo | Como a música transmite |
|---|---|---|
| **C1** | **Curiosidade + segurança** | Piano Rhodes + ar alto + 1 pluck a cada 8 compassos. Aparecer "humano / confiável" — não pomposo. |
| **C2** | **Descoberta + ambição** | Adicionar pulse vez, **pad brilhante** (saw filtrado), ar-pequeno. Quando o card hero aterra (`m396`), trilha abre estéreo. No "É assim..." (`m566`), riso grave de baixo + 1 nota sustain. |
| **C3** | **Mistério método +* tensão épicos*** | **Strings sustentados** + ritual percussivo (taiko/c optim). No riser (`m849`), começa o **creep** harmônico (i iv i iv em tono menor). Na coroa (`m1149`), cadência resolutiva **maior relativa** — virar clave menor→maior pela primeira e única vez. |
| **C4** | **Extensão + assinatura** | Voltar ao Ato I material, mas com **mais calor** (sub entra). Após o último feature (`m1665`), a música sai quase total — só ar. Crédito `m1755` toca tema C1 **um semitom acima** = "concluído, elevado". |

Ferramentas psicológicas:
- **Curiosidade** = intervalos de 2ª maior + ar aberto.
- **Mistério** = 4ths/aumentados + sustain.
- **Segurança** = third maior + pad quente.
- **Tenso** = pad menor + qualche diss (+b9).
- **Épicos / valor** = +5th no bass + coro stretto.
- **Assinatura** = retorno do tema C1 incidido (+1st) + tail reverb.

---

## 5. Instrumentação (paleta híbrida)

| Elemento | Onde entra | Justificativa de posicionamento |
|---|---|---|
| **Piano Rhodes** | Ato I todo | Calor humano; oposto de "tech genérico". |
| **Pad saw filtrado** (pwm) | do `m396` | "Operação a partir de agora"; dá densidade sem escala. |
| **Pluck harmônico** ( Beginners) | pontualmente em reveals | Sentimento de "resposta curta" — Linear/Figma. |
| **Sub sine 60Hz** | Impactos + abaixo do groove Ato II | Massa — também fala Apple. |
| **Strings sust.** (4 vio, dry) | Ato III riser/clímax | Carga épicos. |
| **Perc ritual** (taiko/cymba xilofônica) | Ato III behind | "Método" + heroics. |
| **Bateria 4-on-the-floor filtrado** | Ato II (`m396-566`) + Ato III (`m849-1149`) | só se preciso — preferir **subpulse** sincopado em vetor |
| **FX cinemáticos** (braams longos) | só 1 antes do clímax C3 (`~m1000`) | sinalização — não abusar. |
| **Reverb tail global** | pontas | Costura as camadas. |

**Inversão recomendada**: NÃO usar sintetizadores chiptune/glitch como base — eles competem com os SFX digitais e barateiam o dark-corporate. Glitch fica reservado **só como accent** na transição de slide (`m1166`) — e mesmo assim, no SFX, não na melodia.

---

## 6. Sound Design (implementado)

SFX sintetizados em `public/audio/` — ver também §13:

- **Whooshes**: `whoosh`, `whoosh-short`, `whoosh-cinematic` — transições e mousedrags.
- **Risers / downlifters**: `riser` (10s, Ato III clímax pré-coroa); o mergulho de câmera `m366` atua como downlifter visual+`whoosh`.
- **Impacts**: `impact-bass-1` (hits secos: `m566` / `m1149`), `impact-bass-2` (hit com anticipation-swelling: `m1084` Lenda / `m1755` crédito).
- **Clicks / UI**: `click`, `click-soft`, `key-press`, `typing` — cliques nos menus (`m055` Acessar, `m363` Produção, `m674` Técnicos), digitação do login (`m010`).
- **Pops**: `pop` — spawn de cards e check-items (cascade C1 `m150-190` e C2 `m396/426/456`).
- **Sparkle/shimmer**: `sparkle` — reveals premium (glass card `m135`, copy `m688`, "E tem muito mais" `m1210`, "Ludson Correa" `m1765`, coroa `m1149`).
- **Chime**: `chime` — headlines que ganham peso narrativo (`m140` título acesso, `m384` "Cada dia", `m552` "Nenhum dia", `m1156` "forja lenda", `m1682` "Um portal", `m1783` palmbook).
- **Ping**: `ping` — contadores/acentos de dado (`m402/432/462` BRL, `m999` central "100", `m495` nota 0→99, `m1400` timer SLA).
- **Notification**: `notification` — Take WhatsApp (`m1260`) onde importa a sença de "mensagem chegando".
- **Glitch**: `glitch-1` disponível — usei somente como opção (slide/feature swap).
- **Texture / Air**: `air-bed.wav` — placeholder de ambiência (sub D2 + ar filtrado). **Substitui pela BGM** quando chegar.
- **Reverb/Delay/echo**: SGD LIE within SFX tails (tail de chime/ping e impact-bass). Para mix, ver §8.

Onde NÃO coloquei SFX (propositadamente):
- Match-cut `m619` — silêncio de corte (shortten dramático).
- Zooms de câmera lentos (são whoosh só quando há ação — ex. mergulho `m366`).
- Itens puramente decorativos (brasas) — não viram som; estariam competindo com hero.

---

## 7. Sincronização (verificação frame-a-frame)

| Verificação | Estado |
|---|---|
| Entradas coincidem com beat de 92 BPM | Dashboard `m075` ✓, clique `m363` ✓ (`m366` mergulho está 1f off-beat — J-cut, manter). |
| Mudanças de cena acompanham a música | fade C1→C2 (`m280`) marcado por whoosh; match-cut `m619` **silêncio** (a craca); slide C3→C4 (`m1166`) whoosh. |
| Escalas/zooms acompanham impacts | zoom ao encontro da frase C3 (`m1052`) → whoosh-short; mergulho `m366` → whoosh. ✓ |
| Textos entram em momentos fortes | headlines `m140/m384/m552/m1007/m1156` todos em chime. ✓ |
| Logo/nome aparece em momentos memoráveis | "Ludson Correa" `m1765` crava no clímax C4 `m1755` (impact-bass-2) +10f = nome flutua sobre o decay do impacto. ✓ |
| Clímax visual = clímax musical | Lenda coroa `m1149` = riser crest + impact-bass-1 + sparkle simultâneo. ✓ |

**Timing a re-sincronizar quando a BGM real chegar**: o master clock de 92 BPM deve começar exata em `m075` (não em `m0`), dando **3,5s de pré-roll em arutch** antes da música introdução — clássico Apple. Re-puxar todos os reveals da BGM para os atos visuais, NÃO o contrário.

---

## 8. Mixagem

- **Headroom-alvo**: -1 dBFS true peak (LUFS -14 a -16 to streaming, -18 se distribuição teatral). Manter BGM a -18 LUFS e SFX variando -12 a -8.
- **Volumes implantados** (ganhos SoundLayer, multiplicados por MASTER=0,85):
  - Bed "ar": **0,187** (soturno, quase subliminar) — deixa todo o espaço p/ BGM.
  - SFX: 0,28–0,81 conforme tipologia (`impact-bass` 0,75–0,81, `click` em ~0,60, `pop` em ~0,40, `sparkle`/`chime` em ~0,40).
- **Mixagem recomendada** (quando adicionar BGM):
  - BGM @ **-8 dBFS** sob os clímax (ducking de -3 dB em `m566/m1084/m1149/m1755`).
  - SFX sempre **acima da BGM** em 4-6 dB (clareia ação).
  - Filtrar a BGM abaixo de 80Hz no Ato I p/ não competir com sub dos impacts.
- **Eq**:
  - **Impact-bass**: HP 30Hz, reforço LF 60Hz, pull 250Hz p/ não "embolar" com voz.
  - **Sparkle/chime**: HP 4kHz p/ brilho sem harshness; corte 8kHz notch estreita.
  - **Bed ar**: HP 20Hz LP 200Hz — só o "sence-room".
- **Espaço estéreo**: Ato I narrowly center; Ato II expandir p/ ±40°; Ato III abrir a tudo (±90°) com riser saindo do centro p/ ampla; Ato IV abrir de volta p/ centro no tail. A cama "ar-bed" é mono — não competir com estéreo;"(ver).* 
- **Compressão**: 1 bus de drum-feel p/ todos os SFX (2:1, atk 5ms, rel 80ms, threshold -18) p/ gelá-los como familia. BGM compressa separadamente.
- **Cinematográfico final**: tail da última `chime` (`m1783`) + **reverb Caixa +1,2s**. The cut to silence em `1870` deve estar com o som já decaído >40dB.

---

## 9. Jornada Emocional

```
Curiosidade      █████░░░░░░░░░░░        Ato I   (m000-280)
Descoberta       ░░░░████████░░░░        Ato II  (m280-540)
Tensão           ░░░░░░░░██████████      Ato III (m619-1149)
Épicos           ░░░░░░░░░░░░████████  
Alívio/Confirma  ░░░░░░░░░░░░░░░░░░░░░░  Ato IV clímax (m1755)
Assinatura       ░░░░░░░░░░░░░░░░░░░░░░  tail (m1783-1870)
```

Evolução musical por fase:

- **Curiosidade** (C1): paleta **amostra-tudo-que-ainda-não-usamos**: Rhodes + ar. Quase "tech-no-tech".
- **Descoberta** (C2): entra pulse; **submerge** no mergulho de câmera `m366` e re-emerge brilhante no `m396`.
- **Tensão → Épicos** (C3): **i v IV v mudança**+braam+taiko+riser. `m849` é o "ponto sem retorno" — não há mais voltar atrás p/ UI-tech sound.
- **Alívio/Confirmação** (C4): glaseio mágico, relever da paleta C1 com **+1 semitone** = a marca "concluída".
- **Assinatura** (crédito): tail ao silêncio, sem "bifurcação" sonora — só eco do último chime.

---

## 10. Benchmark

| Marca | Caract sonora a emprestar |
|---|---|
| **Apple** (keynotes) | o **silêncio do match-cut** C2→C3; **3s de ar pré-music** p/ dar ritual. |
| **Stripe** | interface **clacks** tão nítidos quanto percussão; **bed** subliminar extremo. |
| **Linear** | o **pode sincopado** no Ato II — quase nada de "instrumento óbvio". |
| **Vercel / Framer** | **risers formais mas curtos** (não cheios): nosso riser 10s já é p/ coroa só. |
| **Notion / Raycast** | **signal-sound uniformidade**: cada SFX clic entrou p/ fazer parte de uma familia sonora única — a nossa paleta de 16 sons é exatamente isso. |
| **Figma / Arc** | **stars/sparkles** curto + chime progress enh pewo eticoendencia — fundamentos os mesmos usados em glass card C1 e revela C3/C4. |
| **Tesla** | **sub comunicando potência silent** — é o que o impact-bass comunica em `m566`, `m1149`, `m1755`. |

O **silêncio de corte** (`m619` match-cut) é o gesto mais memorável — é onde quase toda référence premium ocupa.

---

## 11. Recomendações finais para a BGM

- **Estilo**: **tech-corporativo minimal** + escalada **cinematographic ambient** na 2ª metade. Híbrido. Referências: *Coldspace — Plurality*; *ODE~ asdf* (D+ é enterprise, na empresa a mesma sample).
- **BPM**: **92** (alinhado à master clock, §3).
- **Tonalidade**: **C minor** (relativo Eb major). Por que: a peça começa em Cm (curiosidade, obscuridade), modula para **Eb maior** **uma única vez** no clímax `m1149` (coroa — virada da legenda), e **E major** no crédito (`m1755`, +1 st) p/ "assinatura elevada".
- **Estrutura**: Intro (m0-75) → A (m75-366) → A' (m396-566) → **Break-seco** (m619-794) → B / riser (m849-1149) → Outro (m1166-1755) → coda (m1783-1870). 7 segmentos.
- **Dinâmica**: pp no intro, **mf em A**, mp com sub em A', f no break, **ff no clímax `m1149`**, **mp-pp** no Ato IV, **ppp → niente** no coda.
- **Mood**: froid-profissional no início → neutro-rítmico → **épicos quentes** no clímax → caloroso-sign no fim.
- **Paleta sonora**: Rhodes + sub-sine + saw filtrado pad + strings sust. + taiko/cymarat **(nenhum EDM)**. 0 chiptune.
- **Tempo total**: 63s; loop não (one-shot).
- **Referências honestas**: *Apple WWDC sizzle*, *Linear changelog teaser*, *Framer product launch*, *Arc Browser reveal".

---

## 12. Timeline Musical Completa (frames-mestre → tempo)

Legenda: `m###` = frame-mestre. 30fps. T = tempo.

| T | m### | Camada | Cue / ação |
|---:|---:|---|---|
| 0,0 | `m000` | bed | ar (only) — silente antes da música |
| 0,3 | `m010` | SFX | typing (login digita admin@…) |
| 1,8 | `m055` | SFX | click "Acessar Sistema" |
| 2,5 | `m075` | BGM↓ | **INTRO ENTRA** (aixo 92 BPM) — Rhodes + ar |
| 4,5 | `m135` | SFX | sparkle — glass card aparece (desfoque) |
| 4,7 | `m140` | SFX | chime — "Autenticação Nível 1" |
| 5,0–6,3 | `m150-190` | SFX | 5 pops cascade (acessos) |
| 9,3 | `m280` | SFX | whoosh — fade C1→C2 |
| 10,7 | `m320` | SFX | whoosh-short (cursor viaja) |
| 12,1 | `m363` | SFX | click "Produção" (clique) |
| 12,2 | `m366` | SFX | whoosh — mergulho câmera |
| 12,8 | `m384` | SFX+BGM | chime — "Cada dia te aproxima" / BGM add pulse |
| 13,2 | `m396` | SFX | pop — card Dia Útil |
| 13,4 | `m402` | SFX | ping — counter sobe |
| 14,2 | `m426` | SFX | pop — Sábado |
| 15,2 | `m456` | SFX | pop — Dom/Feriado |
| 16,2 | `m485` | SFX | click-soft — KPIs |
| 17,5 | `m524` | SFX | whoosh-short — desfoque do último take |
| 17,9 | `m536` | SFX | sparkle — badge "Meta Diária" |
| 18,4 | `m552` | SFX | chime — "Nenhum dia é desperdiçado" |
| **18,9** | **`m566`** | **BGM+SFX** | **CLÍMAX C2** — impact-bass-1 (drop) |
| 20,6 | `m619` | **—** | **SILÊNCIO** (match-cut seco C2→C3) |
| 20,9 | `m627` | SFX | whoosh-short (cursor) |
| 22,5 | `m674` | SFX | click "Técnicos" |
| 22,9 | `m688` | SFX | sparkle — copy "Avaliar gente não é achismo" |
| 26,5 | `m794` | SFX | whoosh-short — TAKE 2 equipe |
| 26,7-27,5 | `m800-824` | SFX | 4 pops (KPIs cascateando) |
| 28,3 | `m849` | BGM+SFX | **RISER 10s inicia** (crava na coroa) |
| 30,6 | `m919` | SFX | ping — TAKE 3 "Como essas notas nascem" |
| 33,3 | `m999` | SFX | ping — "100" central |
| 33,6 | `m1007` | SFX | chime — "Excelência não é opinião" |
| 35,1 | `m1052` | SFX | whoosh-short — zoom à frase |
| 36,1 | `m1084` | BGM+SFX | impact-bass-2 — LENDA entra, fogo acende |
| 37,1 | `m1114` | SFX | ping — nota 0→99 sobe |
| **38,3** | **`m1149`** | **BGM+SFX** | **CLÍMAX GERAL** — impact-bass-1 + riser crest + sparkle (coroa) |
| 37,9 | `m1166` | SFX | whoosh — slide C3→C4 aterra |
| 38,7 | `m1156` | SFX | chime — "É assim que se forja uma lenda." |
| 40,3 | `m1210` | SFX | sparkle — "E tem muito mais" |
| 42,0 | `m1260` | SFX | notification — WhatsApp take (+whoosh-short) |
| 46,7 | `m1400` | SFX | ping — Timer SLA |
| 49,7 | `m1490` | SFX | click-soft — Estoque |
| 52,7 | `m1580` | SFX | click-soft — Decks |
| 53,0 | `m1589` | BGM+SFX | **whoosh-cinematic 5,54s** → crava no crédito |
| 55,5 | `m1665` | SFX | whoosh-short + pop — mosaico pull-in |
| 56,1 | `m1682` | SFX | chime — "Um portal. Toda a operação." |
| **58,5** | **`m1755`** | **BGM+SFX** | **CLÍMAX C4** — impact-bass-2 (crédito) |
| 58,8 | `m1765` | SFX | sparkle — "Ludson Correa" |
| 59,4 | `m1783` | SFX | chime — "um projeto palmbook" |
| 59,4-62,3 | `m1783-1870` | BGM | reverb tail → silêncio |

---

## 13. Plano de Sound Design — por cena (prioridade/intensidade)

Formato: `frame | cue | função narrativa | intens. | prior.`

### C1 — Acesso & Centro de Comando
- `m010` `typing` | Hum/oriza o login — antecipa o consecutivo | 0,35 | Méd
- `m055` `click`   | Confirma o primeiro gesto do usuário | 0,70 | **Alta**
- `m075` `whoosh-short` | Casa o surgimento do dashboard | 0,55 | Alta
- `m135` `sparkle` | Sinaliza o momento "premium/glass" (regra dos 2s do doc) | 0,40 | **Alta**
- `m140` `chime`   | Traz peso à headline de acesso | 0,40 | Alta
- `m150-190` `pop ×5` | Confirma cada nível de acesso em cascade | 0,42 | Méd
- `m278` `whoosh`  | Transição fade C1→C2 | 0,50 | Méd

### C2 — Inteligência Financeira + Meta Diária
- `m320` `whoosh-short` | Cursor "indicador-му" | 0,50 | Méd
- `m363` `click` | Coloca protagonismo na ação (clique Produção) | 0,70 | **Alta**
- `m366` `whoosh` | Mergulho de câmera — folga visual e ar切割 | 0,55 | Alta
- `m384` `chime` | "Cada dia" — emoção aspiracional chega | 0,42 | Alta
- `m396/426/456` `pop` | Cada card aterra com peso próprio | 0,45-0,50 | Mé
- `m402/432/462` `ping` | Contadores sobem — "a meta é viva" | 0,30 | Méd
- `m485` `click-soft` | Faixa KPI completa | 0,40 | Baix
- `m524` `whoosh-short` | Anuncia a transição o estática de força (desfoque) | 0,50 | Méd
- `m536` `sparkle` | Brilho do badge "Meta Diária" | 0,40 | Méd
- `m552` `chime` | Emphasizes à frase-motivadora | 0,40 | Alta
- **`m566` `impact-bass-1` 0,85** | **DROP do clímax de Cena 2** | **Alta**

### C3 — O Peso da Excelência
- `m627` `whoosh-short` | Cursor C3 | 0,50 | Méd
- `m674` `click` | Clique em Técnicos | 0,70 | Alta
- `m688` `sparkle` | Copy "é método" — cura para o fease-sen切 | 0,42 | Alta
- `m794` `whoosh-short` | TAKE 2 equipe abre | 0,55 | Méd
- `m800-824` `pop ×4` | KPIs cascateando | 0,36-0,40 | Méd
- `m919` `ping` | "Como essas notas nascem" | 0,45 | Méd
- `m999` `ping` | "100" central — pico local do Ato III | 0,50 | **Alta**
- `m1007` `chime` | "Excelência não é opinião" | 0,42 | Alta
- **`m849` `riser 10s`** | **BUILD p/ clímax** (intens. 0,30 p/ não sobrer escalonar BGM) | 0,30 | **Alta**
- `m1052` `whoosh-short` | Zoom ao encontro da frase | 0,50 | Méd
- **`m1084` `impact-bass-2` 0,85** | LENDA entra + fogo — drop secundário | **Alta**
- `m1114` `ping` | Nota sobe — "valor é a realização" | 0,40 | Alta
- **`m1149` `impact-bass-1` 0,95 + `sparkle` 0,50** | **CLÍMAX GERAL** — coroa, riser crest | **M máxima**
- `m1156` `chime` | "É assim que se forja uma lenda." | 0,45 | Alta

### C4 — E Tem Muito Mais + Crédito
- `m1166` `whoosh` | Slide C3→C4 aterra | 0,60 | Méd
- `m1210` `sparkle` | "E tem muito mais" reveal | 0,45 | Méd
- `m1260` `notification` | WhatsApp — chega mensagem (ajuda muito o UX) | 0,50 | **Alta**
- `m1263` `whoosh-short` | Push-in do take | 0,45 | Baix
- `m1400` `ping` | Timer SLA — pulso de urgência branda | 0,45 | Méd
- `m1490` `click-soft` | Estoque feature | 0,45 | Baix
- `m1580` `click-soft` | Apresentações feature | 0,45 | Baix
- `m1589` `whoosh-cinematic` | BUILD p/ crédito (5,54s) | 0,50 | **Alta**
- `m1665` `whoosh-short` | Mosaico pull-in | 0,50 | Méd
- `m1682` `chime` | "Um portal. Toda a operação." | 0,40 | Alta
- **`m1755` `impact-bass-2` 0,80** | **CLÍMAX C4** — crédito | **Alta**
- `m1765` `sparkle` | "Ludson Correa" — assinatura | 0,50 | **Alta**
- `m1783` `chime` | "um projeto palmbook" | 0,45 | Alta
- (tail) `m1870` | reverb decay → silêncio | — | — |

**Distribuição musical/SFX**: trilha = ~40% do tempo audível; impacts+texture+UI = ~60%. A cama `air-bed.wav` (SED) sustenta os 40% quando BGM não está, sem invadir o room narrativo.

---

## 14. Como executar

```bash
npm install      # se necessário
npm start        # Remotion Studio → verá/ouvirá a SoundLayer ativa
npm run build    # render MP4 final (out/master.mp4)
```

Para adicionar a BGM:
1. Colocar `public/audio/bgm.wav` (~63s, 92 BPM, Cm→EbM→E major).
2. Em `src/audio/SoundLayer.tsx`, descomentar o bloco SLOT BGM no final do componente `SoundLayer` e ajustar `volume` (sugerido `0.62`).
3. Re-render.

Estatado:
- `scripts/gen_sfx.py` — re-rode se quiser re-gerar a paleta (qualquer custo psych transformável).
- `public/audio/` — 17 wavs.
- `src/audio/SoundLayer.tsx` — 51 cues mapeados ao frame-mestre.
- `Master.tsx` — integra SoundLayer.