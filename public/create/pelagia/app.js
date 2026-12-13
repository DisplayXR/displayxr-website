import * as THREE from 'three';
import { createInline3D, sceneBufferSize } from '@displayxr/inline3d';
import { EyeCamera, displayRig, pageCameraRig, rigTransition } from '@displayxr/inline3d/three';

import {ocean} from './ocean.js';

export function run(gl,label,advance){
const VIRTUAL_DISPLAY_HEIGHT = 0.24; // metres of virtual display the canvas shows
const canvas = document.getElementById('stage');
const cover = document.getElementById('cover');
let mono=false, switchFrame=null;

// ---- the cover: on top of the canvas, removed by a hard cut, and ALWAYS removed --------------
let coverDone = false;
function dropCover() {
  if (coverDone) return;
  coverDone = true;
  cover.remove();
}
const coverTimer = setTimeout(dropCover, 4000); // a missed signal never leaves the page without its scene

// ---- renderer + scene --------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ canvas, context:gl, antialias: true });
renderer.setPixelRatio(1); // getViewport() returns buffer pixels; three must not rescale them
renderer.autoClear = false;
renderer.setClearColor(0x10375c, 1);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const update = ocean(scene);
function animate(now) {
  const [time,pulse,yaw,tilt]=advance(now);
  update(time,pulse,canvas.clientWidth/canvas.clientHeight,canvas.height,yaw,tilt,(mono?1:2)*canvas.clientWidth*canvas.height/(canvas.width*canvas.clientHeight));
}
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
  renderer.render(scene, monoCam);
  requestAnimationFrame(render2D);
}
function start2D(reason) {
  if(mono)return;
  mono=true;
  label('2D view','This is the live scene in a standard browser. For 3D, open the same link in DisplayXR Browser on a compatible spatial display.');
  clearTimeout(coverTimer);
  dropCover();
  requestAnimationFrame(render2D);
}

// ---- 3D -------------------------------------------------------------------------------------
const eye = new EyeCamera(THREE);
const lastGood = [0, 1].map(() => ({ proj: new Float32Array(16), xf: new Float32Array(16), vp: null }));
let haveLast = false;

function drawEyes(eyes) {
  renderer.setScissorTest(true);
  renderer.setViewport(0, 0, canvas.width, canvas.height);
  renderer.setScissor(0, 0, canvas.width, canvas.height);
  renderer.clear();
  for (const e of eyes) {
    renderer.setViewport(e.vp.x, e.vp.y, e.vp.width, e.vp.height);
    renderer.setScissor(e.vp.x, e.vp.y, e.vp.width, e.vp.height);
    eye.setFromMatrices(e.proj, e.xf);
    renderer.render(scene, eye.camera);
  }
  renderer.setScissorTest(false);
}

function onFrame(views, layer) {
  if(mono)return;
  switchFrame?.();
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

// Offer a direct hardware A/B comparison only if both states are requestable.
function compare(wall,handle){
  let enabled=true,canToggle=false,busy=false;
  const portal=displayRig({virtualDisplayHeight:VIRTUAL_DISPLAY_HEIGHT});
  const flat=pageCameraRig({verticalFov:THREE.MathUtils.degToRad(35),distance:monoCam.position.z});
  flat.position.z=monoCam.position.z;
  function show(){
    if(mono)return;
    const detail=enabled?'DisplayXR is drawing separate views for your left and right eyes. Move your head slowly to look around the bell.':'The display is in 2D mode.';
    label(enabled?'3D live':'2D view',detail+(canToggle?' Select the view indicator to switch between 2D and 3D.':''),canToggle?toggle:null);
  }
  let rig=portal;
  async function morph(to){
    const metrics=await handle.displayMetrics();
    const info={H:metrics.canvasSizeM[1],N:metrics.nominalViewerM};
    const blend=rigTransition(rig,to,670,{info});
    await new Promise(resolve=>{
      switchFrame=()=>{
        const step=blend.step();
        rig=step.rig; handle.setViewRig(rig);
        if(step.done){switchFrame=null;resolve()}
      };
    });
  }
  async function toggle(){
    if(busy||mono)return;
    busy=true;
    try{
      if(enabled)await morph(flat);
      if(!mono)await handle.setStereoEnabled(!enabled);
    }catch{
      if(enabled&&!mono)await morph(portal);
      canToggle=false;show();
    }finally{busy=false}
  }
  handle.on('renderingmodechange',e=>{
    if(mono)return;
    enabled=e.viewCount!==1;
    if(enabled&&rig!==portal)morph(portal);
    show();
  });
  show();
  handle.getRenderingModes().then(modes=>{
    enabled=!modes.some(m=>m.isActive&&m.viewCount===1);
    canToggle=[1,2].every(n=>modes.some(m=>m.viewCount===n&&m.isRequestable));
    show();
  }).catch(()=>{});
}

async function start() {
  const wall = await createInline3D();
  if (!wall.supported) return start2D('no inline 3D here');
  viewInfo = wall.displayInfo || null; // last read on this origin, or null; refined below
  sizeBuffer(true); // size before registering (woven-canvas rule 4)
  const handle = wall.addScene(canvas, onFrame, {
    virtualDisplayHeight: VIRTUAL_DISPLAY_HEIGHT,
    onResize: () => { if (!mono && sizeBuffer(true) && haveLast) drawEyes(lastGood); }, // repaint at once
    // The layer went away for good (session ended / layer failed): go flat. An empty callback
    // would leave the last side-by-side pair on screen, unwoven.
    onLayerLost: () => start2D('3D layer lost'),
  });
  compare(wall,handle);
  handle.getDisplayInfo().then((info) => {
    viewInfo = info;
    if (!mono && sizeBuffer(true) && haveLast) drawEyes(lastGood);
  }).catch(() => {});
  addEventListener('pagehide', () => wall.close());
  const result = await handle.firstWoven; // never rejects
  clearTimeout(coverTimer);
  dropCover(); // woven or not: drop it and keep drawing both eyes
  if (!result.woven && !mono) label('3D pending','Waiting for the display to present both eye views.');
}

// createInline3D() and the setup around it can reject (no WebGL, a failed import, a bad asset).
// Keep this catch: log the reason and show the 2D view, never an unhandled rejection over a
// blank or still-covered canvas.
start().catch((err) => {
  console.warn('inline 3D setup failed, showing 2D', err);
  start2D('error');
});


}
