import {
  TYPING_LINES,
  KB_ROWS,
  STRIP_ACCENT,
  FINGER_MAP,
  FINGER_SLOTS,
  DNS_CATEGORIES,
  DNS_PROFILES,
  ORSAY_VIEWS
} from './data.js?v=e17aa8c551b9';
import { $, bindCopy } from './js/dom.js?v=eda65346e763';
import { initCity } from './js/city.js?v=a923e786f96c';
import { initShowcase } from './js/showcase.js?v=ac7e2ca47ceb';
import { initTypingDemo } from './js/typing-demo.js?v=f13fdb2b577e';
import { initDnsExplorer } from './js/dns-explorer.js?v=6825f63e851c';
import { initStudyResults } from './js/study-results.js?v=d30764b526ca';
import { initOrsayViewer } from './js/orsay-viewer.js?v=0289a2630a1e';
import { initCourtDemo } from './js/court-demo.js?v=54dbc6b0c263';
import { initNavigation } from "./js/navigation.js?v=31f46910b3e2";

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
initCourtDemo();
initCity();
initShowcase({ profiles: DNS_PROFILES, screens: ORSAY_VIEWS });
initNavigation();

bindCopy($('#copy-email'), $('#contact-email'), $('#copy-status'), 'Correo copiado', 'Correo seleccionado');
bindCopy($('#copy-discord'), $('#discord-user'), $('#discord-status'), 'Usuario copiado', 'Usuario seleccionado');
