import {
  TYPING_LINES,
  KB_ROWS,
  STRIP_ACCENT,
  FINGER_MAP,
  FINGER_SLOTS,
  DNS_CATEGORIES,
  DNS_PROFILES,
  ORSAY_VIEWS,
  COURT_CONFIG
} from './data.js?v=c6de578045c4';
import { $, bindCopy } from './js/dom.js?v=eda65346e763';
import { initCity } from './js/city.js?v=d6e92fd3c3af';
import { initShowcase } from './js/showcase.js?v=b079219d4382';
import { initTypingDemo } from './js/typing-demo.js?v=0285ef3f0574';
import { initDnsExplorer } from './js/dns-explorer.js?v=b21cc45e3d8f';
import { initStudyResults } from './js/study-results.js?v=0ab52f665887';
import { initOrsayViewer } from './js/orsay-viewer.js?v=9cb4b08da72a';
import { initCourtDemo } from './js/court-demo.js?v=e3fde4b38f9d';
import { initNavigation } from "./js/navigation.js?v=19c4dda26a51";

initStudyResults();
initDnsExplorer({ categories: DNS_CATEGORIES, profiles: DNS_PROFILES });
initTypingDemo({
  lines: TYPING_LINES,
  kbRows: KB_ROWS,
  stripAccent: STRIP_ACCENT,
  fingerMap: FINGER_MAP,
  fingerSlots: FINGER_SLOTS
});
initOrsayViewer(ORSAY_VIEWS);
initCourtDemo(COURT_CONFIG);
initCity();
initShowcase({ profiles: DNS_PROFILES, screens: ORSAY_VIEWS });
initNavigation();

bindCopy($('#copy-email'), $('#contact-email'), $('#copy-status'), 'Correo copiado', 'Correo seleccionado');
bindCopy($('#copy-discord'), $('#discord-user'), $('#discord-status'), 'Usuario copiado', 'Usuario seleccionado');
