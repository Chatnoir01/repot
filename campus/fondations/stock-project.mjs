// Project path is a view over existing activities, never an additional completion.
export const stockProject=Object.freeze({id:"stock-c",title:"Projet C · Gestionnaire de stock",stages:Object.freeze(["f35","f36","f37","f38","f39"])});
export function projectProgress(done){const known=new Set(Array.isArray(done)?done:[]);return {total:stockProject.stages.length,passed:stockProject.stages.filter(id=>known.has(id)).length};}
export function projectStage(id){const index=stockProject.stages.indexOf(id);return index<0?null:{index:index+1,total:stockProject.stages.length};}

export const componentIds=Object.freeze(["f35","f36","f37"]);
export const componentVersion=1;
export function readComponentSnapshots(raw){
 const out={};if(raw?.version!==componentVersion||!raw.sources||typeof raw.sources!=="object")return out;
 for(const id of componentIds){const s=Object.hasOwn(raw.sources,id)?raw.sources[id]:null;if(typeof s==="string"&&s.trim()&&s.length<=12000)out[id]=s;}
 return out;
}
export function assemblyStatus(code,snapshots){
 const items=componentIds.map(id=>{const current=code?.[id],verified=snapshots?.[id];return {id,status:typeof verified!=="string"?"unverified":current===verified?"ready":"changed"};});
 const ready=items.every(x=>x.status==="ready");
 return {items,ready,prefix:ready?componentIds.map(id=>snapshots[id]).join("\n\n")+"\n\n":null};
}
