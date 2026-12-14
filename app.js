import {
  PARTICLE_FORMS,
  TYPING_LINES,
  KB_ROWS,
  STRIP_ACCENT,
  FINGER_MAP,
  FINGER_SLOTS,
  DNS_CATEGORIES,
  DNS_PROFILES,
  ORSAY_VIEWS,
  COURT_CONFIG
} from './data.js?v=134d5de437a6';
import { $, bindCopy } from './js/dom.js?v=eda65346e763';
import { initParticlesUI } from './js/particles-ui.js?v=b5aa1c8ec186';
import { initTypingDemo } from './js/typing-demo.js?v=0285ef3f0574';
import { initDnsExplorer } from './js/dns-explorer.js?v=247e074ddede';
import { initStudyResults } from './js/study-results.js?v=3d9246499df1';
import { initOrsayViewer } from './js/orsay-viewer.js?v=9cb4b08da72a';
import { initCourtDemo } from './js/court-demo.js?v=86ca930f4896';
import { initBenchNav } from './js/bench-nav.js?v=92151c7b5b5b';

initStudyResults();
initDnsExplorer({ categories: DNS_CATEGORIES, profiles: DNS_PROFILES });
initParticlesUI(PARTICLE_FORMS);
initTypingDemo({
  lines: TYPING_LINES,
  kbRows: KB_ROWS,
  stripAccent: STRIP_ACCENT,
  fingerMap: FINGER_MAP,
  fingerSlots: FINGER_SLOTS
});
initOrsayViewer(ORSAY_VIEWS);
initCourtDemo(COURT_CONFIG);
initBenchNav();

bindCopy($('#copy-email'), $('#contact-email'), $('#copy-status'), 'Correo copiado', 'Correo seleccionado');
bindCopy($('#copy-discord'), $('#discord-user'), $('#discord-status'), 'Usuario copiado', 'Usuario seleccionado');
