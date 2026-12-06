import {travelPlan} from "./map-model.mjs";
// The existing avatar/canvas is reparented; no second renderer, no score or progress storage.
export function createMapTraveler(avatar,{reduced,onMotion=()=>{}}){
 let map=null,host=null,waypoint=null,chapter=null,animation=null,observer=null,queued=0;
 const marker=id=>[...map.querySelectorAll(".skill-node")].find(b=>b.dataset.mapId===id)?.querySelector(".skill-marker");
 function position(id){
  const m=marker(id);if(!m)return null;
  const r=m.getBoundingClientRect(),b=map.getBoundingClientRect();
  if(!r.width||!b.width)return null;
  return {x:r.left-b.left-58,y:r.top-b.top+(r.height-66)/2};
 }
 function stop(){if(animation){animation.cancel();animation=null;}if(host){host.dataset.moving="false";}onMotion(false);}
 function place(animate=false){
  if(!map||!map.isConnected||!map.getClientRects().length)return;
  const id=map.dataset.waypoint,key=map.dataset.world+"/"+map.dataset.chapter,target=position(id);if(!target)return;
  const from=chapter===key&&waypoint!==id?position(waypoint):null;
  if(!host){host=document.createElement("div");host.id="nox-map-traveler";host.setAttribute("aria-hidden","true");host.dataset.moving="false";}
  if(host.parentElement!==map)map.append(host);
  if(avatar.parentElement!==host)host.append(avatar);
  if(animation&&id===waypoint&&!animate)return;
  stop();host.style.left=target.x+"px";host.style.top=target.y+"px";host.dataset.waypoint=id;
  const plan=animate&&travelPlan(from,target,reduced());waypoint=id;chapter=key;
  if(plan&&host.animate){
   host.dataset.moving="true";onMotion(true);const a=host.animate([{transform:"translate("+plan.dx+"px,"+plan.dy+"px)"},{transform:"translate(0,0)"}],{duration:plan.duration,easing:"ease-in-out"});animation=a;
   a.onfinish=()=>{if(animation===a){animation=null;host.dataset.moving="false";onMotion(false);}};
  }
 }
 function schedule(){cancelAnimationFrame(queued);queued=requestAnimationFrame(()=>{queued=0;place(false);});}
 function update(next){if(map!==next){observer?.disconnect();map=next;observer=new ResizeObserver(schedule);observer.observe(map);}place(true);}
 function detach(home){cancelAnimationFrame(queued);observer?.disconnect();observer=null;stop();if(avatar.parentElement!==home)home.prepend(avatar);host?.remove();map=null;}
 return {update,detach,stop};
}
