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
} from './data.js?v=fc81aae21859';
import { $, bindCopy } from './js/dom.js?v=eda65346e763';
import { initConstellation } from "./js/constellation.js?v=9893280f3373";
import { initTypingDemo } from './js/typing-demo.js?v=0285ef3f0574';
import { initDnsExplorer } from './js/dns-explorer.js?v=a2709957b488';
import { initStudyResults } from './js/study-results.js?v=4f8043e99c7a';
import { initOrsayViewer } from './js/orsay-viewer.js?v=9cb4b08da72a';
import { initCourtDemo } from './js/court-demo.js?v=1d2bdd0a7a95';
import { initNavigation } from "./js/navigation.js?v=ada9459ed210";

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
initNavigation();
initConstellation(document.getElementById("knot"));

bindCopy($('#copy-email'), $('#contact-email'), $('#copy-status'), 'Correo copiado', 'Correo seleccionado');
bindCopy($('#copy-discord'), $('#discord-user'), $('#discord-status'), 'Usuario copiado', 'Usuario seleccionado');
