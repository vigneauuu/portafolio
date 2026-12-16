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
import { initCity } from './js/city.js?v=d6e92fd3c3af';
import { initShowcase } from './js/showcase.js?v=dda9b1b3038f';
import { initTypingDemo } from './js/typing-demo.js?v=0285ef3f0574';
import { initDnsExplorer } from './js/dns-explorer.js?v=f5afb0e0257d';
import { initStudyResults } from './js/study-results.js?v=978fadf02b89';
import { initOrsayViewer } from './js/orsay-viewer.js?v=9cb4b08da72a';
import { initNavigation } from "./js/navigation.js?v=9d0cf49c4e41";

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
initCity();
initShowcase({ profiles: DNS_PROFILES, screens: ORSAY_VIEWS });
initNavigation();

const openCourtBtn = $('#open-court');
if (openCourtBtn) {
  let courtController = null;
  let courtPromise = null;
  openCourtBtn.addEventListener('click', async () => {
    const teaser = $('#court-teaser');
    const arcade = $('#court-arcade');
    if (!arcade) return;
    openCourtBtn.disabled = true;
    try {
      if (!courtController) {
        courtPromise ??= import('./js/court-demo.js?v=8a4051ed4eb2');
        const { initCourtDemo } = await courtPromise;
        if (teaser) teaser.hidden = true;
        arcade.hidden = false;
        openCourtBtn.setAttribute('aria-expanded', 'true');
        courtController = initCourtDemo({
          onClose() {
            arcade.hidden = true;
            if (teaser) teaser.hidden = false;
            openCourtBtn.setAttribute('aria-expanded', 'false');
            openCourtBtn.focus({ preventScroll: true });
          }
        });
      } else {
        if (teaser) teaser.hidden = true;
        arcade.hidden = false;
        openCourtBtn.setAttribute('aria-expanded', 'true');
        courtController.open();
      }
    } catch (err) {
      courtPromise = null;
      if (teaser) teaser.hidden = false;
      arcade.hidden = true;
      openCourtBtn.setAttribute('aria-expanded', 'false');
      throw err;
    } finally {
      openCourtBtn.disabled = false;
    }
  });
}

bindCopy($('#copy-email'), $('#contact-email'), $('#copy-status'), 'Correo copiado', 'Correo seleccionado');
bindCopy($('#copy-discord'), $('#discord-user'), $('#discord-status'), 'Usuario copiado', 'Usuario seleccionado');
