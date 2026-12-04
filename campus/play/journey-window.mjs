// A compact presentation of the existing adventure registry; no learning state changes.
export const PREVIEW_LIMIT=4;
const foundation=id=>/^f\d\d$/.test(id);
export function journeyWindow(items,filter="projects",expanded=false){
 const mode=["projects","foundations","all"].includes(filter)?filter:"projects";
 const matches=items.filter(item=>mode==="all"||(mode==="foundations"?foundation(item.id):!foundation(item.id)));
 const visible=expanded?matches:matches.slice(0,PREVIEW_LIMIT);
 return {visible:new Set(visible.map(item=>item.id)),count:matches.length,shown:visible.length,canExpand:matches.length>PREVIEW_LIMIT,expanded:expanded&&matches.length>PREVIEW_LIMIT};
}
