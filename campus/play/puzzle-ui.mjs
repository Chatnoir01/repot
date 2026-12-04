import {puzzleAction,dragTarget} from "./puzzle-input.mjs";
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
export function mountOrder(container,{order,lines,locked=false,onMove,onArrow,focus=-1}){
 container.replaceChildren();let selected=null,gesture=null;
 const status=el("p","puzzle-status","Choisis une ligne, puis sa destination. Tu peux aussi la faire glisser.");status.setAttribute("role","status");
 const list=el("div","puzzle-list");container.append(status,list);
 function select(target){if(locked)return;const action=puzzleAction(order,selected,target);if(action.moved){onMove(action.order,target);return;}selected=action.selected;for(const [i,row] of [...list.children].entries()){row.classList.toggle("puzzle-selected",selected===i);row.querySelector(".puzzle-grip").setAttribute("aria-pressed",String(selected===i));}status.textContent=selected===null?"Choisis une ligne, puis sa destination.":"Ligne "+(selected+1)+" sélectionnée. Choisis sa destination.";}
 function clear(){gesture=null;for(const row of list.children)row.classList.remove("puzzle-drop");}
 for(const [i,n] of order.entries()){
  const row=el("div","play-order-line");row.dataset.row=String(i);
  const grip=el("button","puzzle-grip","⠿");grip.type="button";grip.disabled=locked;grip.dataset.grip=String(i);grip.setAttribute("aria-label","Déplacer la ligne "+(i+1)+" : "+lines[n]);grip.setAttribute("aria-pressed","false");
  grip.addEventListener("click",()=>select(i));
  grip.addEventListener("pointerdown",e=>{if(locked||!e.isPrimary||e.button!==0)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,from:i,dragging:false};try{grip.setPointerCapture(e.pointerId);}catch{}});
  grip.addEventListener("pointermove",e=>{if(!gesture||gesture.id!==e.pointerId)return;if(Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>7)gesture.dragging=true;if(!gesture.dragging)return;const target=dragTarget([...list.children].map(r=>r.getBoundingClientRect()),e.clientY);for(const [j,r] of [...list.children].entries())r.classList.toggle("puzzle-drop",j===target);});
  grip.addEventListener("pointerup",e=>{if(!gesture||gesture.id!==e.pointerId)return;const g=gesture,target=dragTarget([...list.children].map(r=>r.getBoundingClientRect()),e.clientY);clear();if(g.dragging){let suppress=e=>e.stopImmediatePropagation();grip.addEventListener("click",suppress,{capture:true,once:true});setTimeout(()=>grip.removeEventListener("click",suppress,true),0);if(target!==null&&target!==i){const a=puzzleAction(order,i,target);if(a.moved)onMove(a.order,target);}}});
  grip.addEventListener("pointercancel",clear);grip.addEventListener("lostpointercapture",clear);
  grip.addEventListener("keydown",e=>{if(e.key==="Escape"){selected=null;for(const r of list.children){r.classList.remove("puzzle-selected");r.querySelector(".puzzle-grip").setAttribute("aria-pressed","false");}status.textContent="Sélection annulée.";e.preventDefault();}});
  const line=el("code","",lines[n]);row.append(grip,line);
  for(const delta of [-1,1]){const b=el("button","play-move",delta===-1?"↑":"↓");b.type="button";b.dataset.position=String(i);b.dataset.move=String(delta);b.setAttribute("aria-label",(delta===-1?"Monter":"Descendre")+" la ligne "+(i+1));b.disabled=locked||i+delta<0||i+delta>=order.length;b.addEventListener("click",()=>onArrow(i,i+delta));row.append(b);}list.append(row);
 }
 if(locked)status.textContent="Ordre validé.";
 if(focus>=0){const target=list.children[focus]?.querySelector(".puzzle-grip:not(:disabled)");target?.focus({preventScroll:true});}
}
