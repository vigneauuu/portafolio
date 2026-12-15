import { clamp, launch, hoop, step, stops, STEP } from './court/physics.js?v=4f95babf1c51';
import { createCourtArt } from './court/art.js?v=24838c50ca53';
import { courtSound } from './court/sound.js?v=c20c3c768295';

const positions = [110,208,78,150,237,47,189,122];
const pointValue = x => x < 180 ? 3 : 2;
const instructions = {
  free:'Toca la cancha para moverte. Desde fuera del arco sumas 3 puntos.',
  time:'Tienes 45 segundos desde el primer tiro. Cada acierto te cambia de lugar.',
  line:'Encesta en 5 estaciones. Al tercer fallo termina el viaje.'
};
const timeLabel = t => Math.ceil(t)===1 ? '1 segundo' : Math.ceil(t)+' segundos';
const recordKey = mode => 'mv-cancha-v1-' + mode;
function loadBest(mode) {
  try {return Number(localStorage.getItem(recordKey(mode))) || 0;} catch {return 0;}
}

export function initCourtDemo() {
  const id = name => document.getElementById('court-'+name);
  const canvas = id('canvas'), figure = document.getElementById('cancha');
  const panel = figure.querySelector('.arcade'), modes = [...panel.querySelectorAll('[data-mode]')];
  const dialog = id('dialog'), expand = id('expand'), pause = id('pause');
  const result = id('result'), again = result.querySelector('button');
  const power = id('power'), angle = id('angle'), shoot = id('throw');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const quiet = () => motion.matches || document.documentElement.classList.contains('paused');
  const sound = courtSound(id('audio'));
  let g, pointer, visible = false, pending = null, last = null, remainder = 0;
  const paint = createCourtArt(canvas, () => {if (g) paint(g);});

  function queue() {
    if (pending !== null || !visible || document.hidden || g.paused || g.ended) return;
    if (g.quiet && !g.ball && !g.stage.travel && !g.feedback && !(g.mode==='time' && g.attempts)) {
      last=null;
      return;
    }
    pending = requestAnimationFrame(frame);
  }
  function stop() {
    if (pending !== null) cancelAnimationFrame(pending);
    pending = last = null;
    remainder = 0;
  }
  function refresh() {
    paint(g);
    queue();
  }
  function syncAim() {
    power.value = g.power;
    angle.value = g.angle;
    for (const input of [power,angle]) {
      const fraction = (input.valueAsNumber - Number(input.min)) / (Number(input.max) - Number(input.min));
      input.style.setProperty('--fill',fraction*100+'%');
    }
    document.getElementById('power-value').textContent = g.power + '%';
    document.getElementById('angle-value').textContent = g.angle + '°';
    power.setAttribute('aria-valuetext',g.power+' por ciento');
    angle.setAttribute('aria-valuetext',g.angle+' grados');
  }
  function hud() {
    id('score').textContent = g.score+' pts';
    const route = g.mode==='line';
    const streak = id('streak');
    streak.textContent = route ? '♥︎'.repeat(g.lives)+'♡'.repeat(3-g.lives) : 'Racha '+g.streak;
    streak.setAttribute('aria-label',route ? g.lives+(g.lives===1 ? ' vida' : ' vidas') : streak.textContent);
    streak.classList.toggle('hot',route || g.streak>=3);
    id('best').textContent = 'Récord '+g.best;
    const conditions = [];
    if (g.stage.travel) conditions.push('Aro móvil');
    if (g.stage.wind) conditions.push('Viento hacia la '+(g.stage.wind>0 ? 'derecha' : 'izquierda'));
    const extra = conditions.length ? ' '+conditions.join('. ')+'.' : '';
    const bonus = g.streak>=2 ? ' Con 3 aciertos seguidos ganas 1 punto extra por canasta.' : '';
    const rules = instructions[g.mode]+(extra || bonus);
    if (id('rules').textContent!==rules) id('rules').textContent=rules;
    id('timer').textContent = g.mode==='time' ? timeLabel(g.clock) : '';
    pause.disabled = g.ended;
    pause.setAttribute('aria-pressed',String(g.paused));
    pause.title = g.paused ? 'Reanudar partida' : 'Pausar partida';
    pause.setAttribute('aria-label',pause.title);
    shoot.disabled = angle.disabled = power.disabled = !!g.ball || g.paused || g.ended;
    result.hidden = !g.paused && !g.ended;
    if (!result.hidden) {
      const title = g.paused ? 'Pausa' : g.mode==='time' ? '¡Tiempo!' : g.lives ? '¡Llegaste a Los Dominicos!' : 'Fin del viaje';
      result.querySelector('strong').textContent = title;
      result.querySelector('span').textContent = g.score+' pts · '+g.made+' de '+g.attempts+' tiros';
      again.textContent = g.paused ? 'Seguir jugando' : 'Volver a jugar';
      if (visible && !document.hidden) again.focus({preventScroll:true});
    }
  }

  function cancelAim() {
    if (!pointer) return;
    const {id:pid,startPower,startAngle} = pointer;
    pointer = null;
    if (canvas.hasPointerCapture(pid)) canvas.releasePointerCapture(pid);
    g.aiming=false;
    g.power=startPower;
    g.angle=startAngle;
    syncAim();
    refresh();
  }
  function reset(mode) {
    cancelAim();
    stop();
    g = {
      mode,stage:mode==='line' ? stops[0] : {...stops[0],x:positions[0]},level:0,
      power:mode==='line' ? 45 : 60,angle:52,aiming:false,ball:null,
      score:0,streak:0,lives:3,made:0,attempts:0,best:loadBest(mode),
      hit:-10,feedback:'',clock:45,time:0,ambient:g?.ambient || 0,
      paused:false,ended:false,night:id('night').getAttribute('aria-pressed')==='true',quiet:quiet()
    };
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    id('note').textContent=mode==='line' ? 'Primera estación, '+g.stage.name : '';
    syncAim();
    hud();
    refresh();
  }
  function pauseGame(value) {
    if (g.ended || g.paused===value) return;
    cancelAim();
    g.paused = value;
    stop();
    hud();
    refresh();
    if (!value) canvas.focus({preventScroll:true});
  }
  function finish() {
    stop();
    g.ended = true;
    if (g.mode==='line' && g.lives) sound('win');
    hud();
  }
  function flash(text, success) {
    g.success = success;
    g.messageTime = g.time;
    g.feedback = text;
    id('note').textContent = text;
  }
  function basket() {
    g.streak++;
    g.made++;
    g.hit = g.time;
    g.impact = hoop(g.stage,g.time);
    const points = pointValue(g.stage.x) + (g.streak>=3 ? 1 : 0);
    g.score += points;
    if (g.score>g.best) {
      g.best=g.score;
      try {localStorage.setItem(recordKey(g.mode),String(g.best));} catch {}
    }
    const kind = g.streak>=3 ? '¡En racha!' : g.ball.board ? '¡Tablero!' : g.ball.rim ? '¡Adentro!' : '¡Limpio!';
    flash(kind+' +'+points,true);
    hud();
  }
  function resolveShot() {
    const made = g.ball.scored;
    g.ball=null;
    if (g.mode==='line') {
      if (!g.lives || g.made===stops.length) return finish();
      if (made) {
        g.hit=-10;
        g.stage=stops[++g.level];
        id('note').textContent+=' Siguiente estación, '+g.stage.name;
      }
    }
    if (g.mode==='time') {
      if (!g.clock) return finish();
      if (made) g.stage.x=positions[g.made%positions.length];
    }
    hud();
  }
  function update() {
    const y = hoop(g.stage,g.time);
    g.time+=STEP;
    if (!g.quiet) g.ambient+=STEP;
    if (g.feedback && g.time-g.messageTime>1.15) g.feedback='';
    if (!g.ball) return;
    if (g.time < g.releaseAt) return;
    if (g.ball.over) {
      if (g.time>=g.returnAt) resolveShot();
      return;
    }
    const event = step(g.ball,y,hoop(g.stage,g.time));
    if (event) sound(event);
    if (event==='score') basket();
    if (event==='miss') {
      g.streak=0;
      if(g.mode==='line') g.lives--;
      const hint = g.ball.rim || g.ball.board ? '¡Casi!' :
        g.ball.long ? '¡Se pasó!' : g.angle<40 ? 'Sube el ángulo' : 'Faltó fuerza';
      flash(hint,false);
      hud();
    }
    if (g.ball.over) {
      g.bounceAt=g.time;
      g.returnAt=g.time+(g.mode==='time' ? .08 : .32);
    }
  }
  function frame(now) {
    pending=null;
    const elapsed=last===null ? 0 : Math.max(0,(now-last)/1000);
    last=now;
    const seconds=Math.ceil(g.clock);
    const moving=g.ball || g.stage.travel || g.feedback;
    // The competition clock follows real visible time. A shot released before
    // the buzzer is always resolved, even if its flight ends after zero.
    if (g.mode==='time' && g.attempts) {
      g.clock=Math.max(0,g.clock-elapsed);
      if (Math.ceil(g.clock)!==seconds) id('timer').textContent=timeLabel(g.clock);
      if (!g.clock && !g.ball) {
        cancelAim();
        finish();
      }
    }
    remainder+=Math.min(.15,elapsed);
    while (!g.ended && remainder>=STEP) {
      remainder-=STEP;
      update();
    }
    if (!g.quiet || moving || Math.ceil(g.clock)!==seconds) paint(g);
    queue();
  }
  function ready() {
    return !g.ball && !g.paused && !g.ended;
  }
  function fire() {
    if (!ready() || pointer) return;
    g.releaseAt=g.time+(g.quiet ? 0 : .105);
    g.ball=launch(g.stage,g.power,g.angle);
    g.attempts++;
    g.feedback='';
    g.aiming=false;
    sound('throw');
    hud();
    refresh();
  }
  function move(x) {
    if (!ready() || g.mode!=='free') return;
    g.stage.x=clamp(Math.round(x),42,265);
    flash('Tiro de '+pointValue(g.stage.x)+' pts',false);
    refresh();
  }
  function aim(p,a) {
    if (!ready()) return;
    g.power=clamp(Math.round(p),0,100);
    g.angle=clamp(Math.round(a),28,72);
    g.feedback='';
    syncAim();
    refresh();
  }

  canvas.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0 || !ready() || pointer) return;
    canvas.focus({preventScroll:true});
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,startPower:g.power,startAngle:g.angle,box:canvas.getBoundingClientRect()};
    canvas.setPointerCapture(e.pointerId);
  });
  function drag(e) {
    if (pointer?.id!==e.pointerId) return;
    const {x,y,startPower,startAngle,box}=pointer;
    const dx=e.clientX-x,dy=e.clientY-y;
    if (Math.hypot(dx,dy)>6) g.aiming=true;
    if (g.aiming) aim(startPower+dx*105/box.width,startAngle-dy*52/box.height);
  }
  canvas.addEventListener('pointermove',drag);
  canvas.addEventListener('pointerup',e=>{
    if (pointer?.id!==e.pointerId) return;
    drag(e);
    const {box}=pointer;
    pointer=null;
    if (g.aiming) fire();
    else move((e.clientX-box.left)*480/box.width);
  });
  for (const event of ['pointercancel','lostpointercapture']) {
    canvas.addEventListener(event,e=>{if (pointer?.id===e.pointerId) cancelAim();});
  }
  canvas.addEventListener('keydown',e=>{
    if (e.altKey || e.metaKey || e.ctrlKey || pointer) return;
    const keys = {
      ArrowRight:()=>aim(g.power+1,g.angle), ArrowLeft:()=>aim(g.power-1,g.angle),
      ArrowUp:()=>aim(g.power,g.angle+1), ArrowDown:()=>aim(g.power,g.angle-1),
      a:()=>move(g.stage.x-12), d:()=>move(g.stage.x+12),
      Enter:fire,' ':fire
    };
    if (!Object.hasOwn(keys,e.key)) return;
    e.preventDefault();
    if (!e.repeat || keys[e.key]!==fire) keys[e.key]();
  });
  for (const slider of [power,angle]) {
    slider.oninput=()=>aim(Number(power.value),Number(angle.value));
    slider.onkeydown=e=>{if(e.key==='Enter') fire();};
  }
  shoot.onclick=fire;
  pause.onclick=()=>pauseGame(!g.paused);
  again.onclick=()=>{
    if(g.ended) reset(g.mode);
    else pauseGame(false);
    canvas.focus({preventScroll:true});
  };
  id('reset').onclick=()=>reset(g.mode);
  modes.forEach(b=>b.onclick=()=>{if (g.mode!==b.dataset.mode) reset(b.dataset.mode);});
  id('night').onclick=()=>{
    g.night=!g.night;
    id('night').setAttribute('aria-pressed',String(g.night));
    refresh();
  };
  document.getElementById('night').addEventListener('click',()=>{
    queueMicrotask(()=>{
      g.night=document.querySelector('.intro-hero').classList.contains('night');
      id('night').setAttribute('aria-pressed',String(g.night));
      refresh();
    });
  });

  function sizeButton(open) {
    expand.title=open ? 'Reducir cancha' : 'Ampliar cancha';
    expand.setAttribute('aria-label',expand.title);
    expand.setAttribute('aria-expanded',String(open));
  }
  expand.onclick=()=>{
    if (dialog.open) return dialog.close();
    figure.style.height=figure.offsetHeight+'px';
    dialog.append(panel);
    dialog.showModal();
    sizeButton(true);
    (result.hidden ? canvas : again).focus({preventScroll:true});
  };
  dialog.addEventListener('close',()=>{
    figure.append(panel);
    figure.style.height='';
    sizeButton(false);
    expand.focus({preventScroll:true});
  });
  window.addEventListener('hashchange',()=>{if(dialog.open) dialog.close();});
  function visibility() {
    if (document.hidden || !visible) {
      cancelAim();
      stop();
      if (g.mode==='time' && g.attempts && !g.ended) pauseGame(true);
    } else refresh();
  }
  function syncMotion() {
    g.quiet=quiet();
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
