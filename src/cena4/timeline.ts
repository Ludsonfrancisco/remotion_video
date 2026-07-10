/* Todos os frames da Cena 4 — zero números mágicos no JSX.
   Cena 4 alongada (~27,2s / 815f) — com pausa dramática pós-"forja uma lenda".
   Estrutura: PAUSE (efeito "acabou" ~1s + silêncio 1,5s) → TYPING reveal "E tem muito mais" → features → mosaico → crédito.
   Typing: delay REVEAL+6, 19 chars @ 8cps → completa ~f152; hold até o fade em F1-8=167. */
export const T4 = {
  PAUSE: 0,      // tela preta + iris close "— FIM —" (~1s = 30f) — efeito "terminou"
  SILENCE_END: 45, // gap de meio segundo após o efeito (30→45) — pedido do diretor
  REVEAL: 45,    // "E tem muito mais..." volta digitando + trilha do Ato III
  F1: 175,       // Robô WhatsApp — 170f (features +30f: "passava rápido")
  F2: 345,       // Cronômetro de vencimento — 120f
  F3: 465,       // Controle de estoque — 120f
  F4: 585,       // Central de apresentações — 115f
  MOSAIC: 700,   // mosaico 2×2 vivo — 135f ("Um portal. Toda a operação." +1,5s)
  CREDIT: 835,   // crédito final — 145f
  END: 980,
} as const;
