// Browsing is not evidence of mastery. Auto-advance only after a newly successful code test.
export function nextWaypoint(selected,previous,items){
 const index=items.findIndex(x=>x.id===selected);
 if(index<0||previous.find(x=>x.id===selected)?.status==="passed"||!previous.some(x=>x.id===selected)||items[index].status!=="passed")return selected;
 return items.slice(index+1).find(x=>x.status!=="passed"&&x.status!=="practised")?.id||selected;
}
export function travelPlan(from,to,reduced){
 if(reduced||!from||!to)return null;
 const dx=from.x-to.x,dy=from.y-to.y,distance=Math.hypot(dx,dy);
 if(!Number.isFinite(distance)||distance<1)return null;
 return {dx,dy,duration:Math.round(Math.min(1100,Math.max(520,distance*2.4)))};
}
