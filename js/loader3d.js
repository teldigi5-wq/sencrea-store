/* Cinematic loading screen: a real-time 3D sneaker (Khronos MaterialsVariantsShoe, CC BY 4.0)
   rendered with Three.js and auto-rotating while the store loads. Shown once per session. */
import * as THREE from "three";
import { GLTFLoader } from "/vendor/GLTFLoader.js";
import { RoomEnvironment } from "/vendor/RoomEnvironment.js";
const $ = s => document.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
export function runLoader(onDone) {
const L=$("#loader"),cv=$("#lgl");
let running=true,renderer,modelFrac=0,modelDone=false;
try{renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){modelDone=true}
let scene,cam,pivot,shadow,raf;
if(renderer){
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  scene=new THREE.Scene();const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.85;
  cam=new THREE.PerspectiveCamera(28,1,.1,100);
  const key=new THREE.DirectionalLight(0xffffff,1.7);key.position.set(3,5,4);scene.add(key);
  const rim=new THREE.DirectionalLight(0xdfe8ff,1.1);rim.position.set(-4,2,-3);scene.add(rim);
  const sc=document.createElement("canvas");sc.width=sc.height=256;const g=sc.getContext("2d"),gr=g.createRadialGradient(128,128,0,128,128,128);
  gr.addColorStop(0,"rgba(20,30,50,.34)");gr.addColorStop(1,"rgba(20,30,50,0)");g.fillStyle=gr;g.fillRect(0,0,256,256);
  shadow=new THREE.Mesh(new THREE.PlaneGeometry(3.6,1.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),transparent:true,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=-1.25;scene.add(shadow);
  pivot=new THREE.Group();scene.add(pivot);
  const size=()=>{const w=cv.clientWidth,h=cv.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;
    const fit=w/h<1?8.6/(w/h)*.62:7.4;cam.position.set(0,.55,Math.max(7.4,fit));cam.lookAt(0,.05,0);cam.updateProjectionMatrix()};
  size();addEventListener("resize",size);
  // white + navy colourway: re-tint the real base-colour texture, keeping knit detail
  const whiten=tex=>{const im=tex.image,c=document.createElement("canvas");c.width=im.width;c.height=im.height;const x=c.getContext("2d");x.drawImage(im,0,0);
    const d=x.getImageData(0,0,c.width,c.height),a=d.data;
    for(let i=0;i<a.length;i+=4){const l=.3*a[i]+.59*a[i+1]+.11*a[i+2];
      if(l<62){const k=.55+.45*l/62;a[i]=24*k;a[i+1]=34*k;a[i+2]=64*k}
      else{const v=255-(255-l)*.28;a[i]=v;a[i+1]=v;a[i+2]=Math.min(255,v+3)}}
    x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.flipY=tex.flipY;t.colorSpace=tex.colorSpace;t.wrapS=tex.wrapS;t.wrapT=tex.wrapT;t.channel=tex.channel;return t};
  new GLTFLoader().load("/models/shoe.json",gltf=>{const m=gltf.scene;
    const box=new THREE.Box3().setFromObject(m),sz=box.getSize(new THREE.Vector3()),c=box.getCenter(new THREE.Vector3());
    const k=2.9/Math.max(sz.x,sz.y,sz.z);m.scale.setScalar(k);m.position.sub(c.multiplyScalar(k));
    m.traverse(o=>{if(o.isMesh&&o.material.map){try{o.material.map=whiten(o.material.map);o.material.needsUpdate=true}catch(e){}}});
    pivot.add(m);modelFrac=1;modelDone=true;
    pivot.scale.setScalar(.001);pivot.userData.grow=performance.now()},
    x=>{if(x.total)modelFrac=x.loaded/x.total},()=>{modelDone=true;modelFrac=1});
  const t0=performance.now();
  (function loop(now){if(!running)return;raf=requestAnimationFrame(loop);const t=Math.max(0,(now-t0)/1000);
    if(pivot.userData.grow){const g=Math.min(1,(now-pivot.userData.grow)/900),e=1-Math.pow(1-g,3);pivot.scale.setScalar(.6+.4*e)}
    const bob=reduce?0:Math.sin(t*1.5)*.08;
    pivot.rotation.set(.16+(reduce?0:Math.sin(t*.7)*.05),reduce?-.7:-.7+t*.85,reduce?0:Math.sin(t*.9)*.04);
    pivot.position.y=.12+bob;
    shadow.scale.set(1-bob*1.6,1,1-bob*1.6);shadow.material.opacity=.9-bob*2.2;
    renderer.render(scene,cam)})(t0);
}
// progress = real loading of the 3D model (most of the weight) + page images
const imgs=[...document.images].filter(i=>!i.closest("#loader")&&i.loading!=="lazy");let loaded=0;const total=imgs.length+1,MW=8;
const bump=()=>loaded++;imgs.forEach(i=>{if(i.complete)bump();else{i.addEventListener("load",bump,{once:true});i.addEventListener("error",bump,{once:true})}});
document.fonts.ready.then(bump);
const MIN=reduce?600:3800,start=performance.now();let shown=0,finished=false,lastP=start;
(function prog(now){if(finished)return;const dt=Math.min(.25,(now-lastP)/1000);lastP=now;const real=(loaded+modelFrac*MW)/(total+MW),ready=loaded>=total&&modelDone,time=Math.min(1,(now-start)/MIN);
  const target=Math.min(ready?1:Math.min(real,.99),time);shown+=(target-shown)*Math.min(1,dt*7);if(Math.abs(target-shown)<.004)shown=target;
  $("#lPct").textContent=Math.round(shown*100)+"%";$("#lBar").style.transform=`scaleX(${shown})`;
  if(shown>=.999&&ready&&time>=1)finish();else requestAnimationFrame(prog)})(start);
setTimeout(()=>{if(!finished)finish()},15000); // never block longer than 15s
function finish(){if(finished)return;finished=true;$("#lPct").textContent="100%";$("#lBar").style.transform="scaleX(1)";
  const D=reduce?.2:1;
  if(pivot){const s0=pivot.scale.x,y0=pivot.position.y,st=performance.now();pivot.userData.grow=0;
    (function out(n){if(!running)return;const p=Math.min(1,(n-st)/(800*D)),e=p*p*p;pivot.scale.setScalar(s0*(1+.25*e));cv.style.opacity=1-e;if(p<1)requestAnimationFrame(out);else{running=false;cancelAnimationFrame(raf);cv.style.visibility="hidden"}})(st)}
  L.animate([{clipPath:"inset(0 0 0 0)"},{clipPath:"inset(0 0 100% 0)"}],{duration:1100*D,delay:450*D,easing:"cubic-bezier(.76,0,.24,1)",fill:"forwards"}).onfinish=()=>{
    running=false;cancelAnimationFrame(raf);if(renderer){renderer.dispose();renderer.forceContextLoss()}L.remove()};
  setTimeout(()=>{L.classList.add("done");document.body.classList.remove("is-loading");onDone&&onDone()},700*D);
}
$("#lSkip").onclick=finish;
window.__finishLoader=finish;window.__loaderStart=start;
}
