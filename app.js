import {
  PARTICLE_FORMS,
  TYPING_LINES,
  KB_ROWS,
  STRIP_ACCENT,
  FINGER_MAP,
  DNS_CATEGORIES,
  DNS_PROFILES,
  ORSAY_VIEWS,
  COURT_CONFIG
} from './data.js';
import { $, bindCopy } from './js/dom.js';
import { initParticlesUI } from './js/particles-ui.js';
import { initTypingDemo } from './js/typing-demo.js';
import { initDnsExplorer } from './js/dns-explorer.js';
import { initOrsayViewer } from './js/orsay-viewer.js';
import { initCourtDemo } from './js/court-demo.js';
import { initScrollThemes } from './js/scroll-themes.js';

initParticlesUI(PARTICLE_FORMS);
initTypingDemo({
  lines: TYPING_LINES,
  kbRows: KB_ROWS,
  stripAccent: STRIP_ACCENT,
  fingerMap: FINGER_MAP
});
initDnsExplorer({ categories: DNS_CATEGORIES, profiles: DNS_PROFILES });
initOrsayViewer(ORSAY_VIEWS);
initCourtDemo(COURT_CONFIG);
initScrollThemes();

bindCopy($('#copy-email'), $('#contact-email'), $('#copy-status'), 'Correo copiado', 'Correo seleccionado para copiar');
bindCopy($('#copy-discord'), $('#discord-user'), $('#discord-status'), 'Usuario copiado', 'Usuario seleccionado para copiar');
