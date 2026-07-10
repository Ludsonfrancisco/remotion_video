import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono';
import { loadFont as loadGrotesk } from '@remotion/google-fonts/SpaceGrotesk';

// loadFont() registra um delayRender interno: o frame 0 só renderiza com a
// fonte pronta. Sem isso o render headless cai em Arial/Courier (bug C1 da auditoria).
const inter = loadInter();
const mono = loadMono();
const grotesk = loadGrotesk();

export const fonts = {
  inter: `${inter.fontFamily}, system-ui, sans-serif`,
  mono: `${mono.fontFamily}, monospace`,
  grotesk: `${grotesk.fontFamily}, monospace`,
} as const;
