// Short synthesized effects. Nothing is created or played before an opt-in.
export function courtSound(button) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  let audio, enabled = false;
  if (!Audio) button.hidden = true;
  function tone(hz, target, length, delay=0, wave='sine') {
    const t=audio.currentTime+delay;
    const osc=audio.createOscillator(), gain=audio.createGain();
    osc.type=wave;
    osc.frequency.setValueAtTime(hz,t);
    osc.frequency.exponentialRampToValueAtTime(target,t+length);
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.linearRampToValueAtTime(.085,t+.006);
    gain.gain.exponentialRampToValueAtTime(.0001,t+length);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t+length);
  }
  function play(event) {
    if (!enabled || document.hidden) return;
    if (event==='rim') tone(830,580,.12);
    if (event==='board') tone(216,82,.13);
    if (event==='miss') tone(135,42,.21);
    if (event==='throw') tone(170,540,.16,0,'triangle');
    if (event==='score' || event==='win') {
      const notes=event==='win' ? [392,494,587,784,988,1175] : [587,784,988];
      notes.forEach((n,i)=>tone(n,n,.21,i*.072,'triangle'));
    }
  }
  button.onclick=()=>{
    audio ??= new Audio();
    enabled=!enabled;
    const label=enabled ? 'Silenciar sonido de la cancha' : 'Activar sonido de la cancha';
    button.title=label;
    button.setAttribute('aria-label',label);
    button.setAttribute('aria-pressed',String(enabled));
    if(enabled) {
      audio.resume();
      play('score');
    } else audio.suspend();
  };
  return play;
}
