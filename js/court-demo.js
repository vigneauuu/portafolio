import { clamp, launch, hoop, step, stageFor, nextStage, swipe, STEP } from './court/physics.js?v=0bdf1561f6a8';
import { createCourtArt } from './court/art.js?v=d49cc90b3583';
import { courtSound } from './court/sound.js?v=c20c3c768295';

const scenes = ['Santiago','La laguna','El estadio','La playa'];
const pointValue = x => x < 180 ? 3 : 2;
const instructions = {
  free:'Desliza hacia arriba y a la derecha. Cada acierto cambia tu posición.',
  time:'Tienes 45 segundos desde el primer tiro. Cada acierto te cambia de lugar.',
  extreme:'Tres vidas. Aro móvil: solo cuentan las canastas sin tocar aro ni tablero.'
};
const timeLabel = t => Math.ceil(t)===1 ? '1 segundo' : Math.ceil(t)+' segundos';
const recordKey = mode => 'mv-cancha-v2-' + mode;
function loadBest(mode) {
  try {return Number(localStorage.getItem(recordKey(mode))) || 0;} catch {return 0;}
}

export function initCourtDemo() {
  const id = name => document.getElementById('court-'+name);
  const canvas = id('canvas'), figure = document.getElementById('cancha');
  const panel = figure.querySelector('.arcade'), modes = [...panel.querySelectorAll('[data-mode]')];
  const dialog = id('dialog'), expand = id('expand'), pause = id('pause');
  const result = id('result'), again = result.querySelector('button');
  const selector = id('scene');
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
  function hud() {
    id('score').textContent = g.score+' pts';
    const route = g.mode==='extreme';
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
    selector.disabled = !!g.ball || !!pointer;
    selector.value=String(g.scene);
    result.hidden = !g.paused && !g.ended;
    if (!result.hidden) {
      const title = g.paused ? 'Pausa' : g.mode==='time' ? '¡Tiempo!' : 'Sin vidas';
      result.querySelector('strong').textContent = title;
      result.querySelector('span').textContent = g.score+' pts · '+g.made+' de '+g.attempts+' tiros';
      again.textContent = g.paused ? 'Seguir jugando' : 'Volver a jugar';
      if (visible && !document.hidden) again.focus({preventScroll:true});
    }
  }

  function cancelAim() {
    const pid=pointer?.id;
    pointer=null;
    if(pid!==undefined && canvas.hasPointerCapture(pid)) canvas.releasePointerCapture(pid);
    if(!g)return;
    g.aiming=false; g.power=null; g.angle=null;
    selector.disabled=!!g.ball;
    refresh();
  }
  function reset(mode) {
    cancelAim();
    stop();
    g = {
      mode,stage:stageFor(mode,0),scene:g?.scene??0,
      power:null,angle:null,aiming:false,ball:null,
      score:0,streak:0,lives:3,made:0,attempts:0,best:loadBest(mode),
      hit:-10,feedback:'',clock:45,time:0,ambient:g?.ambient || 0,
      paused:false,ended:false,night:id('night').getAttribute('aria-pressed')==='true',quiet:quiet()
    };
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    id('note').textContent='';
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
    const made=g.ball.scored, aim=g.ball.aim;
    g.ball=null; g.aiming=false; g.power=null; g.angle=null;
    if(made){
      g.stage=nextStage(g.mode,g.stage,aim);
      if(g.made%3===0){
        g.scene=(g.scene+1)%scenes.length;
        id('note').textContent+=' · '+scenes[g.scene];
      }
    }
    if((g.mode==='extreme' && !g.lives)||(g.mode==='time' && !g.clock))return finish();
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
      if(g.mode==='extreme') g.lives--;
      const hint = g.mode==='extreme' && (g.ball.rim || g.ball.board) ? '¡Solo limpio!' : g.ball.rim || g.ball.board ? '¡Casi!' :
        g.ball.long ? '¡Se pasó!' : '¡Inténtalo otra vez!';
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
    if(!ready() || pointer || !g.aiming || g.power===null)return;
    g.releaseAt=g.time+(g.quiet?0:.105);
    g.ball=launch(g.stage,g.power,g.angle);
    g.ball.aim={power:g.power,angle:g.angle};
    g.attempts++; g.feedback=''; g.aiming=false;
    g.power=null; g.angle=null;
    sound('throw'); hud(); refresh();
  }
  function setAim(a) {
    g.aiming=!!a; g.power=a?.power??null; g.angle=a?.angle??null;
    if(a)g.feedback='';
    refresh();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || !ready() || pointer)return;
    canvas.focus({preventScroll:true});
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,box:canvas.getBoundingClientRect()};
    g.aiming=false; g.power=null; g.angle=null;
    selector.disabled=true;
    canvas.setPointerCapture(e.pointerId);
    refresh();
  });
  function drag(e){
    if(pointer?.id!==e.pointerId)return;
    const {x,y,box}=pointer;
    setAim(swipe((e.clientX-x)*480/box.width,(y-e.clientY)*280/box.height));
  }
  canvas.addEventListener('pointermove',drag);
  canvas.addEventListener('pointerup',e=>{
    if(pointer?.id!==e.pointerId)return;
    drag(e); pointer=null; selector.disabled=false;
    if(g.aiming)fire(); else cancelAim();
  });
  for(const event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{
    if(pointer?.id===e.pointerId)cancelAim();
  });
  // Accessible alternative: a fresh keyboard aim must be explicitly made for each shot.
  canvas.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||pointer||!ready())return;
    if(e.key==='Escape'){cancelAim();return;}
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return;
    e.preventDefault();
    if(e.key==='Enter'||e.key===' '){if(!e.repeat)fire();return;}
    const p=g.power??50,a=g.angle??52;
    setAim({power:clamp(p+(e.key==='ArrowRight'?2:e.key==='ArrowLeft'?-2:0),0,100),
      angle:clamp(a+(e.key==='ArrowUp'?2:e.key==='ArrowDown'?-2:0),25,78)});
  });
  selector.addEventListener('change',()=>{
    if(g.ball||pointer){selector.value=String(g.scene);return;}
    g.scene=Number(selector.value);
    id('note').textContent=scenes[g.scene];
    refresh();
  });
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
