// Project path is a view over existing activities, never an additional completion.
export const stockProject=Object.freeze({id:"stock-c",title:"Projet C · Gestionnaire de stock",stages:Object.freeze(["f35","f36","f37","f38"])});
export function projectProgress(done){const known=new Set(Array.isArray(done)?done:[]);return {total:stockProject.stages.length,passed:stockProject.stages.filter(id=>known.has(id)).length};}
export function projectStage(id){const index=stockProject.stages.indexOf(id);return index<0?null:{index:index+1,total:stockProject.stages.length};}
