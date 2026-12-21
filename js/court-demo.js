import { clamp, heldBall, launch, hoop, stageFor, step, swipe, STEP } from './court/physics.js?v=98d7a245b57f';
import { createCourtArt } from './court/art.js?v=8de3b897a3e1';
import { courtSound } from './court/sound.js?v=c20c3c768295';

// Keep the records for gesture-based play separate from the older control scheme.
const recordKey = mode => 'mv-cancha-v2-' + mode;
function loadBest(mode) {
  try {return Number(localStorage.getItem(recordKey(mode))) || 0;} catch {return 0;}
}

export function initCourtDemo() {
  const id = name => document.getElementById('court-'+name);
  const canvas = id('canvas'), figure = document.getElementById('cancha');
  const panel = figure.querySelector('.arcade');
  const origin = id('origin'), strip = id('strip');
  const modes = [...panel.querySelectorAll('[data-mode]')];
  const scenes = [...panel.querySelectorAll('[data-scene]')];
  const dialog = id('dialog'), expand = id('expand'), pause = id('pause');
  const result = id('result'), again = id('again'), tip = id('tip');
  const menus = {options:id('modes'),places:id('scenes'),result:pause};
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const quiet = () => motion.matches || document.documentElement.classList.contains('paused');
  const sound = courtSound(id('audio'));
  let g, pointer, visible = false, pending = null, last = null, remainder = 0;
  const paint = createCourtArt(canvas, () => {if (g) paint(g);});

  function queue() {
    if (pending!==null || !visible || document.hidden || g.menu || g.ended) return;
    if (g.quiet && !g.ball && !g.stage.travel && !g.feedback && !(g.mode==='time' && g.attempts)) {
      last=null;
      return;
    }
    pending=requestAnimationFrame(frame);
  }
  function stop() {
    if (pending!==null) cancelAnimationFrame(pending);
    pending=last=null;
    remainder=0;
  }
  function syncOrigin() {
    origin.hidden=strip.hidden=!ready();
    if (origin.hidden || pointer) return;
    const {x,y}=heldBall(g.stage,g.aim);
    origin.style.left=(100*x/canvas.width)+'%';
    origin.style.top=(100*y/canvas.height)+'%';
  }
  function refresh() {
    tip.hidden=!!(g.aim || g.attempts || g.menu);
    syncOrigin();
    paint(g);
    queue();
  }
  function status() {
    const status=id('status');
    let text='', hot=false;
    if (g.mode==='time') {
      text='0:'+String(Math.ceil(g.clock)).padStart(2,'0');
      hot=g.clock<=10;
    } else if (g.mode==='extreme') {
      text='♥︎'.repeat(g.lives)+'♡'.repeat(3-g.lives);
      hot=true;
    } else if (g.streak>1) {
      text='Racha '+g.streak;
      hot=g.streak>=3;
    }
    status.textContent=text;
    status.setAttribute('aria-label',g.mode==='extreme' ? g.lives+(g.lives===1?' vida':' vidas') : text);
    status.classList.toggle('hot',hot);
  }
  function hud() {
    id('score').textContent=g.score+' pts';
    id('best').textContent='Récord '+g.best;
    status();
    pause.disabled=g.ended;
    for (const [name,button] of Object.entries(menus)) {
      const open=g.menu===name;
      id(name).hidden=!open;
      button.setAttribute(name==='result' ? 'aria-pressed' : 'aria-expanded', String(open));
    }
    pause.title=g.menu==='result' ? 'Volver a la cancha' : 'Pausar partida';
    pause.setAttribute('aria-label',pause.title);
    if (!result.hidden) {
      result.querySelector('strong').textContent=!g.ended ? 'Pausa' : g.mode==='time' ? '¡Tiempo!' : 'Fin de la partida';
      result.querySelector('span').textContent=g.score+' pts · '+g.made+' de '+g.attempts+' tiros';
      again.textContent=g.ended ? 'Volver a jugar' : 'Seguir';
      id('reset').hidden=g.ended;
    }
    id('modes').querySelector('span').textContent=modes.find(b=>b.dataset.mode===g.mode).firstChild.textContent;
    for (const b of modes) b.setAttribute('aria-pressed',String(b.dataset.mode===g.mode));
    panel.dataset.place=g.place;
    id('scenes').querySelector('span').textContent=scenes.find(b=>b.dataset.scene===g.place).textContent;
    for (const b of scenes) b.setAttribute('aria-pressed',String(b.dataset.scene===g.place));
  }
  function cancelAim() {
    if (pointer && canvas.hasPointerCapture(pointer.id)) canvas.releasePointerCapture(pointer.id);
    pointer=null;
    g.aim=null;
  }
  function reset(mode) {
    if (g) cancelAim();
    stop();
    g={
      mode,stage:stageFor(mode,0),place:g?.place || 'santiago',aim:null,ball:null,
      score:0,streak:0,lives:3,made:0,attempts:0,best:loadBest(mode),
      hit:-10,feedback:'',clock:45,time:0,ambient:g?.ambient || 0,
      menu:null,ended:false,night:document.querySelector('.intro-hero').classList.contains('night'),quiet:quiet()
    };
    canvas.inert=false;
    id('note').textContent=modes.find(b=>b.dataset.mode===mode).querySelector('small').textContent;
    hud();
    refresh();
  }
  function menu(name) {
    cancelAim();
    stop();
    g.menu=name || (g.ended ? 'result' : null);
    canvas.inert=!!g.menu;
    hud();
    refresh();
    if (!visible || document.hidden) return;
    const target=g.menu ? id(g.menu).querySelector('[aria-pressed=true]') || again : canvas;
    target.focus({preventScroll:true});
  }
  function changeScene(place) {
    if (place===g.place) return;
    g.from=g.quiet ? null : g.place;
    g.changeAt=g.time;
    g.place=place;
    id('note').textContent=scenes.find(b=>b.dataset.scene===place).textContent;
  }
  function finish() {
    g.ended=true;
    menu('result');
  }
  function flash(text,success) {
    g.success=success;
    g.messageTime=g.time;
    g.feedback=text;
    id('note').textContent=text;
  }
  function basket() {
    g.streak++;
    g.made++;
    const points=(g.stage.x<180 ? 3 : 2)+(g.streak>=3 ? 1 : 0);
    g.score+=points;
    if (g.score>g.best) {
      g.best=g.score;
      try {localStorage.setItem(recordKey(g.mode),String(g.best));} catch {}
    }
    const kind=g.streak>=3 ? '¡En racha!' : g.ball.board ? '¡Tablero!' : g.ball.rim ? '¡Adentro!' : '¡Limpio!';
    flash(kind+' +'+points,true);
    hud();
  }
  function resolveShot() {
    const made=g.ball.scored;
    g.ball=null;
    if (!g.lives || !g.clock) return finish();
    if (made) {
      g.stage=stageFor(g.mode,g.made);
      if (g.made%3===0) {
        const next=(scenes.findIndex(b=>b.dataset.scene===g.place)+1)%scenes.length;
        changeScene(scenes[next].dataset.scene);
      }
    }
    syncOrigin();
    hud();
  }
  function update() {
    g.time+=STEP;
    if (!g.quiet) g.ambient+=STEP;
    if (g.from && g.time-g.changeAt>.4) g.from=null;
    if (g.feedback && g.time-g.messageTime>1.05) g.feedback='';
    if (!g.ball || g.time<g.releaseAt) return;
    if (g.ball.over) {
      if (g.time>=g.returnAt) resolveShot();
      return;
    }
    const event=step(g.ball,g.stage,g.time);
    if (event) sound(event==='score' && g.mode==='extreme' ? 'win' : event);
    if (event==='score') {
      g.hit=g.time;
      g.impact=hoop(g.stage,g.time);
      basket();
    }
    if (event==='miss') {
      g.streak=0;
      if (g.mode==='extreme') g.lives--;
      const hint=g.ball.passed ? 'Tocó el '+(g.ball.board ? 'tablero' : 'aro') :
        g.ball.rim || g.ball.board ? '¡Casi!' : g.ball.long ? '¡Se pasó!' :
        g.ball.low ? 'Más arriba' : 'Faltó fuerza';
      flash(hint,false);
      hud();
    }
    if (g.ball.over) {
      g.bounceAt=g.time;
      g.returnAt=g.time+(g.mode==='time' ? .12 : .35);
    }
  }
  function frame(now) {
    pending=null;
    const elapsed=last===null ? 0 : Math.max(0,(now-last)/1000);
    last=now;
    const seconds=Math.ceil(g.clock);
    const moving=g.ball || g.stage.travel || g.feedback;
    // A ball released before the buzzer stays live.
    if (g.mode==='time' && g.attempts) {
      g.clock=Math.max(0,g.clock-elapsed);
      if (Math.ceil(g.clock)!==seconds) status();
      if (!g.clock && !g.ball) return finish();
    }
    remainder+=Math.min(.15,elapsed);
    while (!g.ended && remainder>=STEP) {
      remainder-=STEP;
      update();
    }
    if (!g.quiet || moving) paint(g);
    queue();
  }

  function ready() {
    return !g.ball && !g.menu && !g.ended;
  }
  function fire() {
    if (!ready() || !g.aim || pointer) return;
    g.releaseAt=g.time+(g.quiet ? 0 : .045);
    g.ball=launch(g.stage,g.aim);
    g.ball.low=g.aim.angle<37;
    g.attempts++;
    g.feedback='';
    g.aim=null;
    sound('throw');
    refresh();
  }
  // Solo el círculo y la franja reservan el gesto antes de pointerdown.
  function begin(e) {
    if (e.pointerType==='touch' && !dialog.open && e.target===canvas) return;
    if (!e.isPrimary || e.button!==0 || !ready() || pointer) return;
    canvas.focus({preventScroll:true});
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,unit:480/canvas.getBoundingClientRect().width};
    canvas.setPointerCapture(e.pointerId);
    g.feedback='';
    g.aim=null;
    g.from=null;
    refresh();
  }
  canvas.addEventListener('pointerdown',begin);
  origin.addEventListener('pointerdown',begin);
  strip.addEventListener('pointerdown',begin);
  // En pantalla completa también se puede apuntar desde el espacio libre.
  dialog.addEventListener('pointerdown',e=>{
    if (!dialog.open || e.target.closest('canvas, button, .court-layer')) return;
    begin(e);
  });
  function drag(e) {
    if (pointer?.id!==e.pointerId) return;
    const {x,y,unit}=pointer;
    g.aim=swipe((e.clientX-x)*unit,(y-e.clientY)*unit);
    tip.hidden=!!(g.aim || g.attempts);
    // The running frame already draws the live pointer. Quiet mode can be idle.
    if (pending===null) refresh();
  }
  canvas.addEventListener('pointermove',drag);
  canvas.addEventListener('pointerup',e=>{
    if (pointer?.id!==e.pointerId) return;
    drag(e);
    pointer=null;
    if (g.aim) fire();
    else refresh();
  });
  for (const event of ['pointercancel','lostpointercapture']) {
    canvas.addEventListener(event,e=>{
      if (pointer?.id!==e.pointerId) return;
      cancelAim();
      refresh();
    });
  }
  canvas.addEventListener('keydown',e=>{
    if (e.altKey || e.metaKey || e.ctrlKey || pointer || !ready()) return;
    if (['Enter',' '].includes(e.key)) {
      e.preventDefault();
      if (!e.repeat) fire();
      return;
    }
    const horizontal=e.key==='ArrowRight' ? 1 : e.key==='ArrowLeft' ? -1 : 0;
    const vertical=e.key==='ArrowUp' ? 1 : e.key==='ArrowDown' ? -1 : 0;
    if (!horizontal && !vertical) return;
    e.preventDefault();
    g.feedback='';
    g.from=null;
    g.aim ??= {speed:300,angle:50};
    g.aim.speed=clamp(g.aim.speed+horizontal*5,210,600);
    g.aim.angle=clamp(g.aim.angle+vertical,18,78);
    refresh();
  });
  panel.addEventListener('keydown',e=>{
    if (e.key!=='Escape') return;
    if (dialog.open) {
      e.preventDefault();
      dialog.close();
      return;
    }
    if ((g.menu && !g.ended) || (g.ended && g.menu!=='result')) {
      e.preventDefault();
      menu(null);
    } else if (g.aim || pointer) {
      e.preventDefault();
      cancelAim();
      refresh();
    }
  });
  for (const [name,button] of Object.entries(menus)) {
    button.onclick=()=>menu(g.menu===name ? null : name);
  }
  again.onclick=()=>{
    if (g.ended) reset(g.mode);
    menu(null);
  };
  id('reset').onclick=()=>{
    reset(g.mode);
    menu(null);
  };
  for (const b of modes) b.onclick=()=>{
    if (g.mode!==b.dataset.mode || g.ended) reset(b.dataset.mode);
    menu(null);
  };
  for (const b of scenes) b.onclick=()=>{
    changeScene(b.dataset.scene);
    menu(null);
  };
  document.getElementById('night').addEventListener('click',()=>{
    queueMicrotask(()=>{
      g.night=document.querySelector('.intro-hero').classList.contains('night');
      refresh();
    });
  });

  let pagePosition;
  const help = tip.innerHTML;
  const inlineLabel = canvas.getAttribute('aria-label');
  function sizeButton(open) {
    canvas.setAttribute('aria-label',open
      ? 'Básquet. Desliza desde cualquier punto y suelta. Con teclado, apunta con las flechas y lanza con Enter o espacio. Escape cierra la cancha.'
      : inlineLabel);
    expand.textContent = open ? 'Salir' : 'Jugar a pantalla completa';
    tip.innerHTML = open ? 'Desliza y suelta desde cualquier punto' : help;
    expand.setAttribute('aria-expanded',String(open));
  }
  expand.onclick=()=>{
    if (dialog.open) return dialog.close();
    cancelAim();
    pagePosition={top:scrollY,hash:location.hash};
    figure.style.height=figure.offsetHeight+'px';
    dialog.append(panel);
    dialog.showModal();
    sizeButton(true);
    (g.menu ? id(g.menu).querySelector('[aria-pressed=true]') || again : canvas).focus({preventScroll:true});
  };
  dialog.addEventListener('close',()=>{
    figure.append(panel);
    cancelAim();
    figure.style.height='';
    sizeButton(false);
    if (pagePosition.hash === location.hash) {
      expand.focus({preventScroll:true});
      window.scrollTo({top:pagePosition.top,behavior:'instant'});
    }
  });
  window.addEventListener('hashchange',()=>{if(dialog.open) dialog.close();});
  function visibility() {
    if (document.hidden || !visible) {
      cancelAim();
      stop();
      if (g.mode==='time' && g.attempts && !g.menu) menu('result');
    } else refresh();
  }
  function syncMotion() {
    g.quiet=quiet();
    g.from=null;
    stop();
    refresh();
  }
  reset('free');
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    visibility();
  }).observe(canvas);
  document.addEventListener('visibilitychange',visibility);
  document.addEventListener('mv-motion',syncMotion);
  motion.addEventListener('change',syncMotion);
}
