import { $ } from './dom.js?v=eda65346e763';

export function initShowcase({ profiles, screens }) {
  const world = $('.world-scene');
  const canvas = $('#model');
  const controls = $('.object-controls');
  const poster = $('.model-poster');
  const stops = [...document.querySelectorAll('[data-stop]')];
  const chapters = [...document.querySelectorAll('.world-project')];
  const cases = chapters.map(item=>item.dataset.case);
  const stations = cases.map(name => $('#proyecto-' + name));
  const categories = ['Cambiar filtro', 'Probar teclado', 'Cambiar pantalla'];
  const tvTitles = ['Catálogo', 'Series', 'Audio y subtítulos'];
  const hints = $('.model-hint');
  const scoreboard = [...profiles].sort((a,b)=>b.trust-a.trust);
  const positions = [0,0,0];
  const years = $('.year-picker');
  const views = Object.values(screens);
  let active = -1, studio, keysTimer, ready = false;
  const surface=$('.object-view');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scanDuration = 1180;
  let inView = false, seen = false, scanStart = -Infinity;
  function clearPosterScan() {
    $('.projection',surface)?.remove();
    scanStart = -Infinity;
  }
  function scan() {
    clearPosterScan();
    if (reduced.matches || document.documentElement.classList.contains('paused')) return;
    scanStart = performance.now();
    if (studio && !studio.lost()) return studio.scan(scanStart, scanDuration);
    // A tinted scan of the poster is also available without WebGL.
    const copy = poster.cloneNode();
    copy.className = 'projection';
    surface.append(copy);
    const wipe = copy.animate([
      {clipPath:'polygon(-16% 0,100% 0,100% 100%,-40% 100%)'},
      {clipPath:'polygon(137% 0,100% 0,100% 100%,113% 100%)'}
    ], {duration:scanDuration, fill:'forwards'});
    wipe.onfinish = () => copy.remove();
  }
  document.addEventListener('mv-motion',clearPosterScan);
  reduced.addEventListener('change',clearPosterScan);
  surface.addEventListener('pointerdown',clearPosterScan);
  let frame=0;
  function setLabel() {
    const item = positions[active];
    const profile = scoreboard[positions[0]];
    const labels = [
      profile.name + ' · ' + profile.trust.toFixed(1).replace('.',',') + ' / 100',
      'Escribe en tu teclado o toca «Probar teclado»',
      'MatiFlix · ' + tvTitles[positions[2]]
    ];
    hints.textContent=labels[active];
    if (studio) {
      if (active===0) studio.change(profile);
      if (active===2) studio.change(item);
    }
    if (!studio || studio.lost()) {
      poster.src='./assets/scene/'+cases[active]+(item || '')+'.webp';
    }
  }
  function select(index, animate=true) {
    if (index < 0 || index===active) return;
    clearInterval(keysTimer);
    active=index;
    frame=0;
    world.dataset.view=cases[index];
    for (let i=0;i<chapters.length;i++) {
      stops[i].setAttribute('aria-pressed', String(i===active));
      chapters[i].hidden=i!==active;
      chapters[i].classList.toggle('arrive', i===active && animate);
    }
    poster.src='./assets/scene/'+cases[index]+'.webp';
    canvas.setAttribute('aria-label',['Router con el índice global de DNS','Teclado mecánico de Teclea.io','Televisor con MatiFlix'][index]);
    $('.act',controls).textContent=categories[index];
    studio?.show(index);
    setLabel();
    if (inView && animate) scan();
  }
  // Each project and its 3D model share a selection. The router only shows
  // the global DNS ranking, in the same order as the prerendered images.
  stations.forEach((station, index) => {
    station.addEventListener('mv-preview', ({detail}) => {
      positions[index] = detail;
      if (index === active) {
        frame = 0;
        setLabel();
      }
    });
  });
  function interact() {
    clearPosterScan();
    frame=0;
    studio?.face();
    if (active===1) {
      poster.src='./assets/scene/teclea.webp';
      const word='TECLEA.IO';
      clearInterval(keysTimer);
      let count=0;
      keysTimer=setInterval(()=>{
        studio?.change(word[count]);
        count++;
        hints.textContent=word.slice(0,count)+'▌';
        if (count>=word.length) clearInterval(keysTimer);
      },160);
      return;
    }
    const next = (positions[active]+1) % (active===0?scoreboard.length:views.length);
    stations[active].dispatchEvent(new CustomEvent('mv-preview', { detail: next }));
  }
  function turn(direction) {
    clearPosterScan();
    if (studio && !studio.lost()) return studio.rotate(direction*Math.PI/4);
    frame=(frame+direction+8)%8;
    const name=cases[active];
    if (!frame) {setLabel();return;}
    poster.src='./assets/scene/angles/'+name+'-'+frame+'.webp';
  }
  for (const [i,button] of stops.entries()) {
    button.addEventListener('click',()=>select(i));
    button.addEventListener('keydown',e=>{
      if (!['ArrowRight','ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      const target=(i+(e.key==='ArrowRight'?1:stops.length-1))%stops.length;
      stops[target].focus();
      select(target);
    });
  }
  $('.act',controls).onclick=interact;
  $('.turn-left',controls).onclick=()=>turn(-1);
  $('.turn-right',controls).onclick=()=>turn(1);
  canvas.addEventListener('modeltap',interact);
  canvas.addEventListener('webglcontextlost',()=>{
    frame=0;
    poster.src='./assets/scene/'+cases[active]+(positions[active] || '')+'.webp';
  });
  document.addEventListener('keydown',e=>{
    if (!inView || !world.offsetWidth || active!==1 || e.ctrlKey || e.altKey || e.metaKey || !/^[a-zñ0-9]$/i.test(e.key) ||
      e.target.closest('input,textarea,select,[contenteditable]')) return;
    clearInterval(keysTimer);
    studio?.change(e.key);
    hints.textContent='Tecla '+e.key.toUpperCase();
  });
  document.addEventListener('mv-case', e=>select(cases.indexOf(e.detail),false));
  $('.platform').hidden=false;
  $('.stage').hidden=false;
  world.classList.add('ready');
  select(0,false);
  // Keep the fallback fully navigable even on devices without WebGL 2.
  let from=null;
  surface.addEventListener('pointerdown',e=>{
    if (!surface.classList.contains('webgl')) from=e.clientX;
  });
  surface.addEventListener('pointercancel',()=>{from=null;});
  surface.addEventListener('pointerup',e=>{
    if (from===null || surface.classList.contains('webgl')) return;
    if (Math.abs(e.clientX-from)>14) turn(e.clientX>from?1:-1);
    else interact();
    from=null;
  });
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    if (!inView) clearPosterScan();
    if (!seen && entry.intersectionRatio >= .5) {
      seen = true;
      scan();
    }
  },{threshold:[0,.5]}).observe(surface);
  const load=new IntersectionObserver(async ([entry])=>{
    if (!entry.isIntersecting || ready) return;
    load.disconnect();
    ready=true;
    // Leave the first frames to the intro. Skipping it cancels its CSS animation.
    const intro = $('.welcome').getAnimations?.()[0];
    if (intro) await intro.finished.catch(() => {});
    try {
      // Keep the final supersampled frame visible after the render loop stops.
      // WebKit can discard a freshly resized buffer before compositing it.
      const gl=canvas.getContext('webgl2',{
        alpha:true, antialias:false, stencil:false, preserveDrawingBuffer:true,
        powerPreference:'high-performance'
      });
      if (!gl) return;
      const {createStudio}=await import('./scene/studio.js?v=29b72659e7d8');
      studio=createStudio(canvas,gl,cases,views);
      studio.show(active);
      if (performance.now()-scanStart < scanDuration) studio.scan(scanStart, scanDuration);
      setLabel();
    } catch {
      studio=null;
      surface.classList.remove('webgl');
    }
  },{rootMargin:'48px'});
  load.observe(surface);

  years.hidden=false;
  for (const button of years.querySelectorAll('button')) {
    button.addEventListener('click',()=>{
      for (const option of years.children) option.setAttribute('aria-pressed',String(option===button));
      for (const row of document.querySelectorAll('.history-list li')) {
        row.hidden=button.textContent!=='Todos' && !$('time',row).dateTime.startsWith(button.textContent);
      }
    });
  }
}
