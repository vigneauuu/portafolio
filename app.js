import {
  TYPING_LINES,
  KB_ROWS,
  STRIP_ACCENT,
  FINGER_MAP,
  FINGER_SLOTS,
  DNS_CATEGORIES,
  DNS_PROFILES,
  ORSAY_VIEWS
} from './data.js?v=330f8310926f';
import { $, bindCopy } from './js/dom.js?v=eda65346e763';
import { initCity } from './js/city.js?v=017d97f05a90';
import { initShowcase } from './js/showcase.js?v=18e59d914746';
import { initTypingDemo } from './js/typing-demo.js?v=fb4faa4d756d';
import { initDnsExplorer } from './js/dns-explorer.js?v=240efd85fb08';
import { initStudyResults } from './js/study-results.js?v=4b41111a58fb';
import { initOrsayViewer } from './js/orsay-viewer.js?v=0289a2630a1e';
import { initCourtDemo } from './js/court-demo.js?v=c40ba2d43e14';
import { initNavigation } from "./js/navigation.js?v=e9c23387e16c";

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
