import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makeValley } from './valley.js';
import * as THREE from 'three';
import { createInline3D, sceneBufferSize } from '@displayxr/inline3d';
import { EyeCamera } from '@displayxr/inline3d/three';

const VIRTUAL_DISPLAY_HEIGHT = 0.24; // metres of virtual display the canvas shows
const canvas = document.getElementById('stage');
const cover = document.getElementById('cover');
const statusEl = document.getElementById('status');

// ---- the cover: on top of the canvas, removed by a hard cut, and ALWAYS removed --------------
let coverDone = false;
function dropCover() {
  if (coverDone) return;
  coverDone = true;
  cover.remove();
}
const coverTimer = setTimeout(dropCover, 4000); // a missed signal never leaves the page without its scene

// ---- renderer + scene --------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(1); // getViewport() returns buffer pixels; three must not rescale them
renderer.autoClear = false;
renderer.setClearColor(0x9ddded, 1); // mid-tone, low contrast behind the subject (never pure black)
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const waveButton = document.querySelector('#wave'), pauseButton = document.querySelector('#pause');
const full = document.querySelector('#full');
const landscape=new THREE.Scene();
const valley = makeValley(landscape);
const stage = new THREE.Group();
scene.add(stage);
const rex = new THREE.Group();
stage.add(rex);
rex.rotation.y = -.31;
rex.position.set(.055,0,-.107);
scene.add(new THREE.HemisphereLight(0xfffcf1,0xd2e8d2,1.75));
function sun(x,y,z,color,intensity) {
  const light = new THREE.DirectionalLight(color,intensity);
  light.position.set(x,y,z);
  scene.add(light);
}
sun(-3,5,4,0xffedd0,1.97);
sun(4,2,2,0xd5f5ff,.74);
sun(2,4,-3,0xfff4ce,2.05);

// Soft shadows share the foot plane, even when the viewer moves.
function shadow(x,z,rx,rz,opacity) {
  const s=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, side:THREE.DoubleSide,
    uniforms:{strength:{value:opacity}},
    vertexShader:'varying vec2 v; void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 v; uniform float strength;
      void main(){gl_FragColor=vec4(.018,.088,.032,strength*(1.-smoothstep(.03,1.,dot(v,v))));
      #include <colorspace_fragment>
      }`
  }));
  s.rotation.x=-Math.PI/2;
  s.position.set(x,.001,z);
  s.scale.set(rx,rz,1);s.renderOrder=1;
  rex.add(s);
}
shadow(-.012,.045,.49,.34,.24);
shadow(.174,.123,.159,.183,.43);
shadow(-.19,.065,.156,.164,.43);
function fit(){
  const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
  const h=.24*Math.min(innerHeight < 500 ? .555 : .609,aspect*1.025);
  stage.scale.setScalar(h);
  stage.position.set(0,-.507*h-.002,0);
  valley(aspect);
}
fit();
let resizeTimer;
addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(fit,100)});

let mixer, action, spine, shoulder, other, spineBind, paused=false, clock=0, last=performance.now();
const world=new THREE.Quaternion(), correction=new THREE.Quaternion(), euler=new THREE.Euler();
function tilt(bone,x,y,z){
  bone.parent.getWorldQuaternion(world);
  correction.setFromEuler(euler.set(x,y,z,'YXZ'));
  bone.quaternion.premultiply(world.clone().invert().multiply(correction).multiply(world));
}
const armBases = [new THREE.Quaternion(),new THREE.Quaternion()];
function pose(){
  // Start at the arm lift. Rest on the natural end pose between greetings.
  const t=Math.min(6.59,2.16+clock);
  // The mixer can skip unchanged channels during held poses. Restore the clip
  // values before evaluating to prevent additive shoulder adjustments accumulating.
  shoulder.quaternion.copy(armBases[0]);
  other.quaternion.copy(armBases[1]);
  action.time=t;
  mixer.update(0);
  armBases[0].copy(shoulder.quaternion);
  armBases[1].copy(other.quaternion);
  const amt=THREE.MathUtils.smoothstep(t,2.33,2.93)*(1-THREE.MathUtils.smoothstep(t,4.12,4.83));
  const sway=Math.sin((t-2.87)*Math.PI*3.7)*amt;
  spine.quaternion.copy(spineBind);
  tilt(spine,.012+.095*amt,.028*amt,-.024*amt);
  // Open the shoulder so the small waving hand clears the wide muzzle.
  tilt(shoulder,0,.49+.24*amt,-.045+(.24*sway));
  tilt(other,0,-.43,0);
}
function animate(now) {
  const dt=Math.min(.08,Math.max(0,(now-last)/1000));last=now;
  if(!mixer||paused||!coverDone)return;
  clock=(clock+dt)%5.25;
  pose();
}
async function loadRex(){
  const gltf=await new GLTFLoader().loadAsync('./dino-rigged-wave.glb');
  const clip=THREE.AnimationClip.findByName(gltf.animations,'wave');
  const arms=clip.tracks.filter(t=>/^[LR]_(Clavicle|Upperarm|Forearm|Hand).*\.quaternion$/.test(t.name));
  if(!arms.length)throw Error('Missing wave tracks');
  const model=gltf.scene;
  spine=model.getObjectByName('Spine01');
  spineBind=spine.quaternion.clone();
  shoulder=model.getObjectByName('L_Upperarm');
  other=model.getObjectByName('R_Upperarm');
  armBases[0].copy(shoulder.quaternion);
  armBases[1].copy(other.quaternion);
  model.traverse(node=>{if(node.isMesh)node.frustumCulled=false});
  rex.add(model);
  mixer=new THREE.AnimationMixer(model);
  action=mixer.clipAction(new THREE.AnimationClip('Arm wave',clip.duration,arms));
  action.play();action.paused=true;pose();
  waveButton.disabled=pauseButton.disabled=false;
}
const rexReady=loadRex().catch(err=>{
  console.error('Rex could not load',err);dropCover();document.querySelector('#failure').hidden=false;
});
function label(btn,value){btn.title=value;btn.setAttribute('aria-label',value)}
function setPause(value){
  paused=value;
  label(pauseButton,paused?'Play animation':'Pause animation');
  pauseButton.querySelector('path').setAttribute('d',paused?'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z':'M6 5Q6 4 7 4H10V20H7Q6 20 6 19ZM14 4H17Q18 4 18 5V19Q18 20 17 20H14Z');
}
function replay(){if(mixer){clock=0;setPause(false);pose()}}
waveButton.onclick=replay;canvas.onclick=replay;
pauseButton.onclick=()=>setPause(!paused);
full.hidden=!document.fullscreenEnabled;
full.onclick=async()=>{
  try { if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen() }
  catch{ full.hidden=true }
};
document.addEventListener('fullscreenchange',()=>{
  const on=!!document.fullscreenElement;
  label(full,on?'Exit fullscreen':'Enter fullscreen');
  full.querySelector('path').setAttribute('d',on?'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5':'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5');
});

// ---- backing store: sceneBufferSize, never clientWidth x devicePixelRatio x 2 ----------------
// Per eye it gives window device px x the runtime's recommended view scale (once getDisplayInfo()
// has answered; devicePixelRatio <= 2 until then), fitted to the GL limits and the browser's
// drawing-buffer area cap. The view scale is the 3D mode's: never pass it for the flat 2D store.
// A hand-rolled store overflows that cap on a big panel: the browser
// shrinks the buffer silently, the eyes land off-centre and one eye shows both images.
let viewInfo = null;
function sizeBuffer(stereo) {
  const s = sceneBufferSize(canvas, { sbs: stereo, viewScale: stereo ? viewInfo : null, gl: renderer.getContext() });
  // Writing width/height clears the buffer even when the value is the same: only on a change.
  if (canvas.width !== s.width || canvas.height !== s.height) {
    canvas.width = s.width;
    canvas.height = s.height;
    return true;
  }
  return false;
}

// ---- 2D fallback: one mono camera framed like the virtual display ----------------------------
const monoCam = new THREE.PerspectiveCamera(35, 1, 0.01, 10);
monoCam.position.set(0, 0, VIRTUAL_DISPLAY_HEIGHT / 2 / Math.tan(THREE.MathUtils.degToRad(35 / 2)));
function render2D(now) {
  sizeBuffer(false);
  animate(now);
  monoCam.aspect = canvas.width / canvas.height;
  monoCam.updateProjectionMatrix();
  renderer.setViewport(0, 0, canvas.width, canvas.height);
  renderer.clear();
  renderer.render(landscape,monoCam);
  renderer.clearDepth();
  renderer.render(scene, monoCam);
  requestAnimationFrame(render2D);
}
let flat=false;
function start2D(reason) {
  if(flat)return;
  flat=true;
  statusEl.textContent = '2D view';
  clearTimeout(coverTimer);
  dropCover();
  requestAnimationFrame(render2D);
}

// ---- 3D -------------------------------------------------------------------------------------
const eye = new EyeCamera(THREE);
const lastGood = [0, 1].map(() => ({ proj: new Float32Array(16), xf: new Float32Array(16), vp: null }));
let haveLast = false;

// Present both eyes in one draw after the complete stereo frame is ready.
const pair = new THREE.WebGLRenderTarget(1, 1, {minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
pair.texture.colorSpace=THREE.SRGBColorSpace;
const copyScene = new THREE.Scene(), copyCamera = new THREE.OrthographicCamera(-1,1,1,-1,0,2);
copyCamera.position.z=1;
copyScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:pair.texture,depthWrite:false,depthTest:false,toneMapped:false})));
function drawEyes(eyes) {
  pair.setSize(canvas.width,canvas.height);
  renderer.setRenderTarget(pair);
  renderer.setScissorTest(true);
  renderer.setViewport(0, 0, canvas.width, canvas.height);
  renderer.setScissor(0, 0, canvas.width, canvas.height);
  renderer.clear();
  for (const e of eyes) {
    renderer.setViewport(e.vp.x, e.vp.y, e.vp.width, e.vp.height);
    renderer.setScissor(e.vp.x, e.vp.y, e.vp.width, e.vp.height);
    eye.setFromMatrices(e.proj, e.xf);
    renderer.render(landscape,eye.camera);
    renderer.clearDepth();
    renderer.render(scene, eye.camera);
  }
  renderer.setScissorTest(false);
  renderer.setRenderTarget(null);
  renderer.setViewport(0,0,canvas.width,canvas.height);
  renderer.render(copyScene,copyCamera);
}

function onFrame(views, layer) {
  if(flat)return;
  animate(performance.now());
  // Validate BEFORE clearing: a short view list or a null viewport must not become a black frame.
  const vps = views.length >= 2 ? views.map((v) => layer.getViewport(v)) : null;
  if (vps && vps.every(Boolean)) {
    views.forEach((v, i) => {
      const g = lastGood[i];
      g.proj.set(v.projectionMatrix);
      g.xf.set(v.transform.matrix);
      const vp = vps[i];
      g.vp = { x: vp.x, y: vp.y, width: vp.width, height: vp.height }; // copy fields by name
    });
    haveLast = true;
  }
  if (haveLast) drawEyes(lastGood); // also repaints the last good frame when this one was short
}

async function start() {
  const [wall] = await Promise.all([createInline3D(),rexReady]);
  if (!wall.supported) return start2D('no inline 3D here');
  viewInfo = wall.displayInfo || null; // last read on this origin, or null; refined below
  sizeBuffer(true); // size before registering (woven-canvas rule 4)
  const handle = wall.addScene(canvas, onFrame, {
    virtualDisplayHeight: VIRTUAL_DISPLAY_HEIGHT,
    onResize: () => { if (!flat && sizeBuffer(true) && haveLast) drawEyes(lastGood); }, // repaint at once
    // The layer went away for good (session ended / layer failed): go flat. An empty callback
    // would leave the last side-by-side pair on screen, unwoven.
    onLayerLost: () => start2D('3D layer lost'),
  });
  statusEl.textContent = 'Spatial 3D';
  handle.getDisplayInfo().then((info) => {
    if(flat)return;
    viewInfo = info;
    if (sizeBuffer(true) && haveLast) drawEyes(lastGood);
  }).catch(() => {});
  addEventListener('pagehide', () => wall.close());
  const result = await handle.firstWoven; // never rejects
  clearTimeout(coverTimer);
  dropCover(); // woven or not: drop it and keep drawing both eyes
  if (!result.woven) statusEl.textContent = flat?'2D view':'Spatial 3D';
}

// createInline3D() and the setup around it can reject (no WebGL, a failed import, a bad asset).
// Keep this catch: log the reason and show the 2D view, never an unhandled rejection over a
// blank or still-covered canvas.
start().catch((err) => {
  console.warn('inline 3D setup failed, showing 2D', err);
  start2D('error');
});

