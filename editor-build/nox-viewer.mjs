import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
export async function createNoxViewer(container,{signal,onLost=()=>{}}={}){
 signal?.throwIfAborted();
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0,0);
 const canvas=renderer.domElement;canvas.setAttribute("aria-hidden","true");const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(35,1,.01,100);
 scene.add(new THREE.HemisphereLight(0xf7faff,0x677381,2.9));const key=new THREE.DirectionalLight(0xffffff,3.4);key.position.set(4,6,5);scene.add(key);const rim=new THREE.DirectionalLight(0xb9d3f2,2);rim.position.set(-4,4,-5);scene.add(rim);
 let gltf,observer,active=false,disposed=false,raf=0,last=0,mixer,action,clipName="Repos";
 function release(){const geometries=new Set(),materials=new Set(),textures=new Set();gltf?.scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:o.material?[o.material]:[])){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}o.skeleton?.dispose();});for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const t of textures){t.dispose();t.source?.data?.close?.();}}
 function dispose(){if(disposed)return;disposed=true;active=false;cancelAnimationFrame(raf);observer?.disconnect();signal?.removeEventListener("abort",dispose);canvas.removeEventListener("webglcontextlost",lost);mixer?.stopAllAction();if(gltf)mixer?.uncacheRoot(gltf.scene);release();renderer.dispose();renderer.forceContextLoss();canvas.remove();}
 function lost(e){e.preventDefault();onLost();}
 canvas.addEventListener("webglcontextlost",lost);signal?.addEventListener("abort",dispose,{once:true});
 try{
  const response=await fetch(new URL("./nox-v35.glb",import.meta.url),{signal});if(!response.ok)throw Error("Nox unavailable");const bytes=await response.arrayBuffer();signal?.throwIfAborted();gltf=await new GLTFLoader().parseAsync(bytes,new URL("./",import.meta.url).href);
  if(disposed){release();throw Error("Nox disposed");}
  scene.add(gltf.scene);gltf.scene.updateMatrixWorld(true);mixer=new THREE.AnimationMixer(gltf.scene);
  const bounds=new THREE.Box3().setFromObject(gltf.scene,true),center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());
  const fit=()=>{if(disposed)return;const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;const d=Math.max(size.y,size.x/camera.aspect)/2/Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*1.12;camera.position.copy(center).add(new THREE.Vector3(0,0,d));camera.lookAt(center);camera.updateProjectionMatrix();renderer.render(scene,camera);};
  function tick(now){raf=0;if(!active||disposed)return;if(!last)last=now-42;const dt=(now-last)/1000;if(dt>=1/24){mixer.update(Math.min(dt,.1));last=now;renderer.render(scene,camera);}if(active)raf=requestAnimationFrame(tick);}
  function play(name,{speed=1,loop=false}={}){if(disposed||name===clipName&&action)return;const clip=THREE.AnimationClip.findByName(gltf.animations,name)||THREE.AnimationClip.findByName(gltf.animations,"Repos");if(!clip)return;action?.stop();clipName=name;canvas.dataset.noxClip=name;action=mixer.clipAction(clip).reset();action.setEffectiveTimeScale(Math.max(.5,Math.min(2,speed)));action.setLoop(loop||name==="Repos"||name==="Compilation"?THREE.LoopRepeat:THREE.LoopOnce,Infinity);action.clampWhenFinished=true;action.play();mixer.update(0);if(!active)renderer.render(scene,camera);}
  function setActive(next){if(disposed||active===next)return;active=next;last=0;if(next)raf=requestAnimationFrame(tick);else{cancelAnimationFrame(raf);raf=0;}}
  mixer.addEventListener("finished",()=>{if(clipName!=="Repos")play("Repos");});
  canvas.dataset.noxRenderer="true";container.append(canvas);observer=new ResizeObserver(fit);observer.observe(container);play("Repos");fit();
  return {play,setActive,dispose};
 }catch(e){dispose();throw e;}
}
