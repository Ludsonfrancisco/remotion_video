# Spec — Cena 4: "E Tem Muito Mais" (encerramento do vídeo Dmais Portal)

**Data:** 09/07/2026 · **Status:** Aprovada pelo usuário (implementação aguarda prints)
**Duração:** 420 frames @ 30fps ≈ 14s · **Resolução:** 1920×1080
**Pré-requisito de implementação:** prints das 4 features em `public/refs/` (fornecidos pelo usuário).

## 1. Função narrativa

A Cena 3 termina no clímax emocional ("É assim que se forja uma lenda."). A Cena 4:
1. dá o **respiro** pós-clímax (pausa quase preta),
2. vira a chave com **"E tem muito mais..."** (beat "but wait, there's more"),
3. re-acelera numa **montagem de 4 features** com cortes progressivamente mais rápidos,
4. recua para um **mosaico 2×2 vivo** ("um portal, toda a operação"),
5. fecha no **crédito de autor**: "Ludson Correa" / "um projeto palmbook".

O vídeo termina no crédito — não há tela de logo/CTA. (Blueprint anterior da auditoria — convergência→logo→tagline→CTA — descartado pelo usuário.)

## 2. Estrutura de takes (timeline)

| Take | Frames | Dur | Conteúdo |
|---|---|---|---|
| 0 — Pausa + Reveal | 0–75 | 2,5s | Tela quase preta, brasas residuais (`Embers` intensidade 0.15), grain. ~1s de silêncio visual. Aos ~35f, "E tem muito mais" entra por máscara linha a linha; reticências "..." digitam via `TypeText`. Push-in lentíssimo 1.0→1.03. |
| 1 — Robô WhatsApp | 75–141 | 2,2s | UI de chat dark (recriada dos prints): mensagem de backlog se digita (`TypeText`) e "envia" — bubble pop (`SpringIn`/`bump`) + check duplo verde. Caption laranja uppercase: nome da feature. |
| 2 — Cronômetro de vencimento | 141–195 | 1,8s | Countdown regressivo grande (fonte mono, `tabular-nums`) + anel esvaziando (draw-on reverso de `strokeDasharray`). Pulso vermelho (`COLOR.danger`) quando urge. |
| 3 — Controle de estoque | 195–240 | 1,5s | Linhas de saldo por técnico cascateiam (`Stagger` step `STAGGER.tight`) com números via `useCountUp`. |
| 4 — Central de apresentações | 240–279 | 1,3s | Grid de thumbnails de decks pop em stagger 3f — rajada final. |
| 5 — Mosaico | 279–339 | 2s | Câmera recua (scale 1→0.48, `EASE.camera`; `CameraMotionBlur` opcional): 4 telas se organizam em mosaico 2×2, miniaturas continuam animando. Legenda inferior: "Um portal. Toda a operação." (copy substituível). |
| 6 — Crédito | 339–420 | 2,7s | Preto + grain + vinheta. "Ludson Correa" (Inter 800, ~64px) por máscara; embaixo, mono uppercase tracking largo, `COLOR.ink2`: "um projeto palmbook". Uma brasa laranja mínima. Fade final. |

Regras de motion: 1 hero motion por take; corte seco no beat com `bump()` de escala no impacto; cortes acelerando (66→54→45→39f) para urgência crescente.

## 3. Ajuste na Cena 3

Remover o beat do logo D+ (`logoRise`, frames ~560–575 de `Cena3.tsx`) — era placeholder de encerramento. A frase "forja uma lenda" segura até o fim; as brasas fazem a ponte visual para o Take 0 da Cena 4.

## 4. Arquitetura

- `src/Cena4.tsx` — primeira cena 100% sobre a fundação nova: `design/tokens.ts`, `design/motion.ts` (nenhum spring inline, câmera só com `EASE.camera`), primitivos de `src/anim/` (`FadeUp`, `SpringIn`, `Stagger`, `TypeText`, `bump`, `useCountUp`).
- `src/Cena4.timeline.ts` (ou `timeline.ts` co-locado) — todos os frames nomeados; zero números mágicos no JSX.
- 4 mini-UIs como componentes internos (`FeatureWhats`, `FeatureTimer`, `FeatureEstoque`, `FeatureDecks`) que recebem `progress`/frames locais — reutilizados em tela cheia (takes 1–4) e em miniatura (mosaico take 5).
- Registro em `Root.tsx`: `<Composition id="Cena4" durationInFrames={420} .../>`. Total do vídeo: ~54,5s.
- Componente `RevealText` (máscara por linha) criado em `src/anim/` como parte desta cena — vira primitivo do projeto.

## 5. Fidelidade e dados

- Features recriadas em JSX fiéis aos prints (mesma lógica do financeiro/TierCards) — nunca screenshot cru.
- Prints de referência: `public/refs/` (aguardando usuário).
- Até os prints chegarem: dados plausíveis fictícios no padrão do projeto (nomes/valores coerentes com Cenas 1–3); ajuste fino de layout após prints.

## 6. Critérios de sucesso

1. Transição C3→C4 sem salto de cor/energia (brasas contínuas, mesmo `COLOR.bg`).
2. Cada feature legível no seu tempo (título + 1 ideia visual; sem texto denso).
3. Mosaico com as 4 miniaturas comprovadamente animando (não freeze-frames).
4. Crédito sóbrio — sem efeito espalhafatoso; é assinatura, não fogos.
5. Still de verificação renderizado por take (7 stills) antes do aceite.
