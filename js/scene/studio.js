import * as T from '../vendor/three.170.min.js?v=08fd7545d13d';
import { makeKeyboard } from './keyboard.js?v=5ca357a7bea3';
import { makeRouter } from './router.js?v=6eaf498a602c';
import { installScan } from './scan.js?v=aa1d892d0fb9';
import { makeTV } from './tv.js?v=90a77063f815';

export function createStudio(canvas, gl, cases, screens) {
  const renderer = new T.WebGLRenderer({canvas,context:gl,alpha:true});
  const camera = new T.PerspectiveCamera(27,10/7,1,30);
  const stage = new T.Scene();
  const rig = new T.Group();
  stage.add(rig);
  const configs = [
    {build:makeRouter,center:1.47,angle:-.45,tilt:.35,distance:10.65},
    {build:makeKeyboard,center:.15,angle:-.3,tilt:.94,distance:7.88},
    {build:makeTV,center:1.04,angle:-.38,tilt:.26,distance:9.63}
  ];
  const cache = [];
  const sweep = {value:new T.Vector4(0,0,0,1)};
  const phosphors = [[.07,.9,.87],[.73,.32,1],[.14,.51,1]];
  let scanning = null;

  function scan(start, duration) {
    if (quiet || drag || gl.isContextLost()) return;
    scanning = {start,duration};
    request();
  }
  function endScan() {
    scanning = null;
    sweep.value.w = 1;
  }
  let textures, object, index, frame=null, visible=false, drag=null;
  let yaw=0, pitch=0, aim=0, elevation=0, last=null, time=0, pressed=0;
  let shownCase=null, width=0, height=0;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>motion.matches || document.documentElement.classList.contains('paused');
  let quiet=still();

  // Use one resolution for a whole gesture. Reallocating the drawing buffer
  // mid-turn can stall a frame. Tune the next turn for this object only.
  const budgets = [760, 600, 600];
  let samples=0, late=0;
  function measure(moving, elapsed) {
    if (moving) {
      if (elapsed > 0 && elapsed < 100) {
        samples++;
        if (elapsed > 22) late++;
      }
      return;
    }
    if (samples >= 16) {
      const factor=late/samples > .16 ? .85 : late/samples < .04 ? 1.1 : 1;
      budgets[index]=T.MathUtils.clamp(Math.round(budgets[index]*factor),540,1080);
    }
    samples=late=0;
  }
  function resolution(moving) {
    // Supersample the final pose. The browser downsamples the canvas to its
    // CSS box, including on screens where WebGL antialiasing is unavailable.
    const scale = moving
      ? Math.min(Math.max(1.5, devicePixelRatio), Math.max(width, budgets[index]) / width)
      : Math.min(Math.max(2, devicePixelRatio * 1.5), 1550 / width);
    const w=Math.round(width*scale), h=Math.round(height*scale);
    if (canvas.width!==w || canvas.height!==h) renderer.setSize(w,h,false);
  }
  function render(now) {
    frame=null;
    if (!visible || document.hidden || !object || !width || !height || gl.isContextLost()) return;
    const elapsed=last===null ? 0 : now-last;
    const dt=Math.min(.065,elapsed/1000);
    time+=dt;

    // Direct manipulation stays under the finger. Only free motion eases out.
    const ease = quiet || drag ? 1 : 1-Math.exp(-dt*13);
    yaw+=(aim-yaw)*ease;
    pitch+=(elevation-pitch)*ease;
    const turning=Math.abs(aim-yaw)+Math.abs(elevation-pitch)>.0009;
    if (!turning) { yaw=aim; pitch=elevation; }

    const {distance,tilt} = configs[index];
    const wide = Math.abs(Math.sin(yaw));
    const padding = (index===1 ? .28 : index===0 ? .1 : .06)*wide**4;
    const tiltPadding = Math.max(0, Math.abs(pitch-tilt)-.1) * .3;
    camera.position.set(0,0,distance*(1+padding+tiltPadding));
    rig.rotation.x=pitch;
    object.rotation.y=yaw;

    let animating=turning;
    if (index===2) {
      object.userData.remote.rotation.x=quiet ? 0 : Math.max(0,pressed-time);
      animating ||= time<pressed;
    } else if (index===1) {
      const typing=object.userData.tick(time,quiet);
      animating ||= typing;
    } else object.userData.tick(time);

    if (scanning) {
      const progress = (now - scanning.start) / scanning.duration;
      if (progress >= 1) endScan();
      else {
        sweep.value.set(...phosphors[index], Math.max(0, progress));
        animating = true;
      }
    }
    const moving=drag?.moved || (!quiet && animating);
    measure(moving,elapsed);
    resolution(moving);
    renderer.render(stage,camera);
    if (shownCase !== cases[index]) {
      shownCase=cases[index];
      canvas.dataset.case=shownCase;
      canvas.parentElement.classList.add('webgl');
    }
    // Render on demand at rest. A stationary finger shouldn't keep the GPU busy.
    last=moving ? now : null;
    if (!quiet && animating) request();
  }
  function request() {
    if (frame===null && visible && !document.hidden && object) frame=requestAnimationFrame(render);
  }
  function stop() {
    if (frame!==null) cancelAnimationFrame(frame);
    frame=last=drag=null;
    endScan();
    samples=late=0;
  }
  function resize() {
    width=canvas.clientWidth;
    height=canvas.clientHeight;
    if (!width || !height) return;
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
    request();
  }
  function show(next) {
    const config=configs[next];
    if (!config || index===next) return;
    index=next;
    object?.removeFromParent();
    endScan();
    if (!cache[index]) {
      cache[index]=config.build(T);
      installScan(cache[index], sweep);
    }
    object=cache[index];
    object.position.y=-config.center;
    rig.add(object);
    aim=config.angle;
    yaw=quiet ? aim : aim-.8;
    pitch=elevation=config.tilt;
    samples=late=pressed=0;
    last=null;
    drag=null;
    if(index===2 && !textures) {
      const loader = new T.TextureLoader();
      textures=screens.map(view=>loader.load(view.src,tex=>{
        tex.colorSpace=T.SRGBColorSpace;
        tex.anisotropy=Math.min(2, renderer.capabilities.getMaxAnisotropy());
        tex.needsUpdate=true;
        if (index===2) request();
      }));
    }
    request();
  }
  function change(value) {
    if (index===0) object.userData.score(value);
    if (index===1 && (quiet || !object.userData.press(value))) return;
    if (index===2) {
      object.userData.setScreen(textures[value]);
      pressed=quiet ? 0 : time+.23;
    }
    request();
  }
  function rotate(angle) { endScan(); aim+=angle;request(); }
  function face() {
    endScan();
    aim=configs[index].angle+Math.round(aim/(Math.PI*2))*Math.PI*2;
    elevation=configs[index].tilt;
    request();
  }
  canvas.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0 || drag || !width) return;
    endScan();
    request();
    aim=yaw;
    elevation=pitch;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,scale:4.7/width,
      prevX:e.clientX,stamp:e.timeStamp,speed:0,moved:false};
    canvas.setPointerCapture(e.pointerId);
  });
  function updateDrag(e) {
    if (drag?.id!==e.pointerId) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (!drag.moved && Math.hypot(dx,dy)<5) return;
    drag.moved=true;
    const elapsed=e.timeStamp-drag.stamp;
    if (elapsed>0) {
      const speed=1000*(e.clientX-drag.prevX)*drag.scale/elapsed;
      drag.speed=T.MathUtils.lerp(drag.speed,T.MathUtils.clamp(speed,-7,7),1-Math.exp(-elapsed/34));
      drag.stamp=e.timeStamp;
      drag.prevX=e.clientX;
    }
    aim=drag.yaw+dx*drag.scale;
    elevation=T.MathUtils.clamp(drag.pitch+dy*drag.scale,-.42,1.42);
    request();
  }
  canvas.addEventListener('pointermove',updateDrag);
  canvas.addEventListener('pointerup',e=>{
    if (drag?.id!==e.pointerId) return;
    updateDrag(e);
    const {moved,speed}=drag;
    drag=null;
    if (moved) {
      yaw=aim;
      pitch=elevation;
      if (!quiet) aim+=speed/13;
    } else canvas.dispatchEvent(new Event('modeltap'));
    request();
  });
  canvas.addEventListener('lostpointercapture',e=>{
    if (drag?.id===e.pointerId) { drag=null; request(); }
  });
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();
    stop();
    shownCase=null;
    delete canvas.dataset.case;
    canvas.parentElement.classList.remove('webgl');
  });
  canvas.addEventListener('webglcontextrestored',()=>{resize();request();});
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if (visible) request();
    else stop();
  }).observe(canvas);
  document.addEventListener('visibilitychange',()=>document.hidden ? stop() : request());
  function syncMotion() {
    quiet=still();
    stop();
    request();
  }
  document.addEventListener('mv-motion',syncMotion);
  motion.addEventListener('change',syncMotion);
  resize();
  return {show,change,rotate,face,scan, lost:()=>gl.isContextLost()};
}
