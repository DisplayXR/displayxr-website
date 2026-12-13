const $=id=>document.getElementById(id);
const stage=$('stage'), mode=$('mode'), notes=$('notes'), info=$('info');
let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let movie=null, switchMode=null, down=null, pointerMoved=false;
let yaw=0, pitch=0, targetYaw=0, targetPitch=0, time=.78, burst=12, last=performance.now();
const clampTilt=a=>Math.max(-.395,Math.min(.46,a));
const pressed=(b,value,name)=>{
  b.setAttribute('aria-pressed',value);
  b.setAttribute('aria-label',name);
};
function panel(open){
  notes.hidden=!open;
  info.setAttribute('aria-expanded',open);
  if(open)$('close').focus({preventScroll:true});
}
info.onclick=()=>panel(notes.hidden);
$('close').onclick=()=>{panel(false);info.focus()};
mode.onclick=()=>switchMode?switchMode():panel(notes.hidden);

function label(text,details,action=null){
  $('status').textContent=text;
  $('details').textContent=details;
  switchMode=action;
  mode.classList.toggle('live',text.startsWith('3D'));
  const title=action?(text.startsWith('3D')?'Switch to 2D':'Switch to 3D'):'About this view';
  mode.setAttribute('aria-label',text+' · '+title);
  mode.title=title;
  $('help').textContent='Drag to turn the jellyfish or tap to send a pulse of light through the water. Press Space to pause and R to reset the angle.';
}
function playback(play){
  playing=play;
  pressed($('motion'),!playing,playing?'Pause animation':'Play animation');
  if(movie){
    $('tap').textContent=playing?'Tap to pause':'Tap to play';
    if(playing)movie.play().catch(()=>{if(!down)playback(false)});
    else movie.pause();
  }
}
$('motion').onclick=()=>playback(!playing);
playback(playing);
let idle;
function wake(){
  document.body.classList.remove('quiet');
  clearTimeout(idle);
  if(document.body.classList.contains('immersive'))idle=setTimeout(()=>{
    if(notes.hidden&&!down&&!document.querySelector('button:hover,button:focus-visible'))document.body.classList.add('quiet');
  },2700);
}
for(const event of ['pointermove','pointerdown','keydown'])addEventListener(event,wake);
const screenButton=$('screen');
function immersive(on){
  document.body.classList.toggle('immersive',on);
  pressed(screenButton,on,on?'Exit fullscreen':'Enter fullscreen');
  wake();
}
screenButton.onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else if(document.body.classList.contains("immersive")) immersive(false);
    else await document.documentElement.requestFullscreen();
  }catch{immersive(true)}
};
document.addEventListener('fullscreenchange',()=>{
  immersive(!!document.fullscreenElement);
});

// A slow beating chord and short, detuned water drops. No media streams or samples.
let ctx, volume, sound=false, tone=0;
function ring(){
  if(!sound)return;
  const now=ctx.currentTime, base=[293.66,440,369.99,493.88,329.63][tone++%5];
  for(const [r,level,delay] of [[1,.13,0],[2.003,.045,.055],[1.498,.05,.26],[.5,.06,.55]]){
    const osc=ctx.createOscillator(), amp=ctx.createGain(), a=now+delay;
    osc.frequency.setValueAtTime(base*r*1.024,a);
    osc.frequency.exponentialRampToValueAtTime(base*r,a+.14);
    amp.gain.setValueAtTime(0,a);amp.gain.linearRampToValueAtTime(level,a+.06);
    amp.gain.exponentialRampToValueAtTime(.0001,a+3.5);
    osc.connect(amp).connect(volume);osc.start(a);osc.stop(a+3.6);
  }
}
$('sound').onclick=async()=>{
  if(!ctx){
    ctx=new AudioContext();
    volume=ctx.createGain();volume.gain.value=0;volume.connect(ctx.destination);
    [73.42,110,146.83,147.13,220.1,277.18,329.63,493.88].forEach((hz,i)=>{
      const osc=ctx.createOscillator(),gain=ctx.createGain(), lfo=ctx.createOscillator(), depth=ctx.createGain();
      osc.frequency.value=hz;gain.gain.value=.076/(1+.37*i);
      depth.gain.value=gain.gain.value*.93;lfo.frequency.value=.032+i*.0083;
      lfo.connect(depth).connect(gain.gain);osc.connect(gain).connect(volume);osc.start();lfo.start();
    });
  }
  await ctx.resume();
  sound=!sound;
  volume.gain.setTargetAtTime(sound?.48:0,ctx.currentTime,sound?.28:.08);
  pressed($('sound'),sound,sound?'Mute sound':'Enable sound');
  ring();
};
document.addEventListener('visibilitychange',()=>{
  if(ctx){if(document.hidden)ctx.suspend();else if(sound)ctx.resume();}
});
function pulse(){
  if(movie){playback(!playing);return}
  burst=-.14;ring();
}
function controls(el){
  el.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    if(!notes.hidden){panel(false);return}
    el.setPointerCapture(e.pointerId);
    down={id:e.pointerId,x:e.clientX,y:e.clientY,angle:targetYaw,tilt:targetPitch,start:movie?.currentTime};
    pointerMoved=false;
  });
  el.addEventListener('pointermove',e=>{
    if(!down||e.pointerId!==down.id)return;
    const dx=e.clientX-down.x,dy=e.clientY-down.y;
    if(!pointerMoved&&Math.hypot(dx,dy)<5)return;
    pointerMoved=true;
    if(movie){
      if(!movie.duration)return;
      movie.pause();movie.currentTime=(down.start+dx/innerWidth*10+movie.duration)%movie.duration;
    }else{
      targetYaw=down.angle+dx*5.3/Math.min(innerHeight,innerWidth);
      targetPitch=clampTilt(down.tilt+dy*2/innerHeight);
    }
  });
  function finish(e){
    if(!down||down.id!==e.pointerId)return;
    down=null;
    if(!pointerMoved&&e.type==='pointerup')pulse();
    else if(movie)playback(playing);
  }
  el.addEventListener('pointerup',finish);
  el.addEventListener('pointercancel',finish);
}
controls(stage);
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape'){panel(false);if(!document.fullscreenElement)immersive(false)}
  if(e.target.closest('button,a')&&['Space','Enter'].includes(e.code))return;
  switch(e.code){
    case 'Space':playback(!playing);break;
    case 'KeyR':targetYaw=0;targetPitch=0;if(movie)movie.currentTime=0;break;
    case 'KeyF':if(!screenButton.hidden)screenButton.click();break;
    case 'KeyM':$('sound').click();break;
    case 'Enter':pulse();break;
    case 'ArrowLeft':targetYaw-=.24;break;
    case 'ArrowRight':targetYaw+=.24;break;
    case 'ArrowUp':targetPitch=clampTilt(targetPitch-.12);break;
    case 'ArrowDown':targetPitch=clampTilt(targetPitch+.12);break;
    default:return;
  }
  e.preventDefault();
});

function advance(now){
  const dt=Math.max(0,Math.min(.064,(now-last)/1000));last=now;
  const inertia=1-Math.exp(-dt*12);
  yaw+=(targetYaw-yaw)*inertia;
  pitch+=(targetPitch-pitch)*inertia;
  if(playing)time+=dt*.87;
  burst+=dt*.84;
  return [time,burst,yaw,pitch];
}
function preview(){
  stage.hidden=true;
  movie=document.createElement('video');
  movie.loop=true;movie.playsInline=true;movie.muted=true;movie.autoplay=playing;
  const portrait=matchMedia('(max-aspect-ratio: 4/5)');
  function fit(){
    movie.poster=portrait.matches?'./vertical.webp':'./still.webp';
    movie.src=portrait.matches?'./vertical.mp4':'./drift.mp4';
  }
  fit();
  portrait.addEventListener('change',()=>{fit();playback(playing)});
  movie.setAttribute('aria-label','Animated preview of Pelagia');
  stage.after(movie);$('cover')?.remove();controls(movie);
  label('2D preview','This browser couldn’t start WebGL 2, so you’re watching a loop rendered from the scene. Open this link in a WebGL 2 browser for live controls or in DisplayXR Browser on a spatial display for 3D.');
  $('drag').textContent='Drag to scrub';
  $('help').textContent='Drag horizontally to scrub the animation. Tap to pause or resume.';
  playback(playing);
}
const gl=stage.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
if(!gl)preview();
else {
  try{
    const {run}=await import('./app.js');
    run(gl,label,advance);
  }catch(err){
    console.warn('Interactive rendering unavailable',err);
    preview();
  }
}
