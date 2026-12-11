// Resume is a convenience, not evidence: only the world, chapter and step are remembered.
export const PATHWAY_KEY="devlab-play-pathway-v1";
const worldIds=new Set(["c","python","js","sql","web"]);
const valid=value=>typeof value==="string"&&value.length>0;
export function readPathState(storage){
 try{
  const raw=JSON.parse(storage.getItem(PATHWAY_KEY)||"null");
  if(!raw||raw.version!==1||!worldIds.has(raw.world))return null;
  return {version:1,world:raw.world,chapter:valid(raw.chapter)?raw.chapter:null,selected:valid(raw.selected)?raw.selected:null};
 }catch{return null;}
}
export function savePathState(storage,state){
 if(!state||!worldIds.has(state.world))return false;
 const payload={version:1,world:state.world,chapter:valid(state.chapter)?state.chapter:null,selected:valid(state.selected)?state.selected:null};
 try{storage.setItem(PATHWAY_KEY,JSON.stringify(payload));return true;}catch{return false;}
}
export function resetPathState(storage){
 try{storage.removeItem(PATHWAY_KEY);return true;}catch{return false;}
}
// Clamp a saved selection to the current model. Unknown chapters fall back to the
// first chapter and an unknown step falls back to the recommended waypoint.
export function resolveRestore(saved,model){
 if(!saved||saved.world!==model.language)return null;
 const chapter=model.groups.find(g=>g.id===saved.chapter);
 if(!chapter)return {world:model.language,chapter:model.groups[0]?.id??null,selected:null};
 const selected=chapter.items.some(item=>item.id===saved.selected)?saved.selected:null;
 return {world:model.language,chapter:chapter.id,selected};
}
