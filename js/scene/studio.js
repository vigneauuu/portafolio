import * as T from '../vendor/three.170.min.js?v=08fd7545d13d';
import { makeKeyboard } from './keyboard.js?v=109360fef23e';
import { makeRouter } from './router.js?v=6a13e735cbf6';
import { makeTV } from './tv.js?v=df7edeb5a07b';

export function createStudio(canvas, gl, cases, screens) {
  const renderer = new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  const camera = new T.PerspectiveCamera(27,10/7,.1,60);
  const stage = new T.Scene();
  const rig = new T.Group();
  stage.add(rig, new T.HemisphereLight(0xffedff,0xa678ac,1.35));
  for (const [color,brightness,x,y,z] of [
    [0xffdbb4,2.12,-4,5,4], [0xba9fff,1.2,4,3,2], [0xff6475,2.2,1,3,-4]
  ]) {
    const light = new T.DirectionalLight(color,brightness);
    light.position.set(x,y,z);
    stage.add(light);
  }
  const configs = [
    {build:makeRouter,center:1.47,angle:-.45,tilt:.35,distance:10.65},
    {build:makeKeyboard,center:.15,angle:-.3,tilt:.94,distance:7.88},
    {build:makeTV,center:1.04,angle:-.38,tilt:.26,distance:9.63}
  ];
  const cache = [];
  let textures,object,index,frame=null,visible=false,drag=null;
  let yaw=0, pitch=0, aim=0, elevation=0, last=null, time=0, drift=0, intro=0, pressed=0;
  let shownCase=null, hasSize=false, quality=1, slowFrames=0;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>motion.matches || document.documentElement.classList.contains('paused');
  let quiet=still();

  function render(now) {
    frame=null;
    if (!visible || document.hidden || !object || !hasSize || gl.isContextLost()) return;
    // One pose per display refresh. Run the clocks only while on screen.
    const raw=quiet || last===null ? 0 : now-last;
    const dt=Math.min(.1,raw/1000);
    last=now;
    if (!quiet && raw>0) {
      if (raw>42 && quality>.72) {
        if (++slowFrames>=6) {
          quality=.72;
          slowFrames=0;
          resize();
        }
      } else slowFrames=0;
    }
    time+=dt;
    // Hold the current sway under the pointer, then resume at the same phase.
    if (!drag) drift+=dt;
    intro=quiet ? 1 : Math.min(1,intro+dt/.61);
    const entry=(1-intro)**3;
    const ease=quiet ? 1 : 1-Math.exp(-dt*(drag ? 46 : 13));
    yaw+=(aim-yaw)*ease;
    pitch+=(elevation-pitch)*ease;
    const {distance} = configs[index];
    // Pull back as the long edge of the keyboard or television turns upright.
    const wide = Math.abs(Math.sin(yaw));
    const padding = index===1 ? .28*wide**4 : index===0 ? .1*wide**4 : .06*wide**4;
    const tiltPadding = Math.max(0,Math.abs(pitch-configs[index].tilt)-.1) * .3;
    camera.position.set(0,0,distance*(1+padding+tiltPadding));
    rig.rotation.order='YXZ';
    rig.rotation.set(pitch,0,0);
    object.rotation.y=yaw+Math.sin(drift*.86)*.115-1.05*entry;
    rig.position.y=Math.sin(drift*1.45)*.046;
    rig.scale.setScalar(1-.27*entry);
    if (index===2) object.userData.remote.rotation.x=Math.max(0,pressed-time);
    else object.userData.tick(time);
    renderer.render(stage,camera);
    if (shownCase !== cases[index]) {
      shownCase=cases[index];
      canvas.dataset.case=shownCase;
      canvas.parentElement.classList.add('webgl');
    }
    if (!quiet) request();
  }
  function request() {
    if (frame===null && visible && !document.hidden && object) frame=requestAnimationFrame(render);
  }
  function stop() {
    if (frame!==null) cancelAnimationFrame(frame);
    frame=last=null;
  }
  function resize() {
    const {clientWidth:w,clientHeight:h}=canvas;
    if (w && h) {
      const ratio=Math.min(devicePixelRatio,1.5,960/w)*quality;
      const width=Math.round(w*ratio),height=Math.round(h*ratio);
      if (canvas.width!==width || canvas.height!==height) renderer.setSize(width,height,false);
      hasSize=width>0 && height>0;
      camera.aspect=w/h;
      camera.updateProjectionMatrix();
      request();
    } else {
      hasSize=false;
    }
  }
  function show(next) {
    const config=configs[next];
    if (!config || index===next) return;
    index=next;
    object?.removeFromParent();
    object=cache[index]??=config.build(T);
    object.position.y=-config.center;
    rig.add(object);
    yaw=aim=config.angle;
    pitch=elevation=config.tilt;
    intro=quiet ? 1 : 0;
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
  function rotate(angle) { aim+=angle;request(); }
  function face() {
    aim=configs[index].angle+Math.round(aim/(Math.PI*2))*Math.PI*2;
    elevation=configs[index].tilt;
    request();
  }
  canvas.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0 || drag) return;
    aim=yaw;
    elevation=pitch;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,scale:5/canvas.clientWidth};
    canvas.setPointerCapture(e.pointerId);
  });
  function updateDrag(e) {
    if (drag?.id!==e.pointerId) return;
    aim=drag.yaw+(e.clientX-drag.x)*drag.scale;
    elevation=T.MathUtils.clamp(drag.pitch+(e.clientY-drag.y)*drag.scale,-.42,1.42);
    request();
  }
  canvas.addEventListener('pointermove',updateDrag);
  canvas.addEventListener('pointerup',e=>{
    if (drag?.id!==e.pointerId) return;
    if (Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<6) canvas.dispatchEvent(new Event('modeltap'));
    else updateDrag(e);
    drag=null;
  });
  canvas.addEventListener('lostpointercapture',e=>{if (drag?.id===e.pointerId) drag=null;});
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
  return {show,change,rotate,face};
}
