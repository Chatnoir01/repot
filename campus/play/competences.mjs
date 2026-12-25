// Progression lue comme des compétences, pas comme des points. Rien n'est déduit ici :
// chaque niveau vient d'un résultat observé par le parcours existant (pathModel).
import {pathModel} from "./pathway.mjs";

// Seul un test de code réussi vaut « validé ». Un quiz ou une pratique déclarée reste « en cours ».
export const niveaux=Object.freeze({valide:"Validé par un test",encours:"En cours",fragile:"À reprendre",neuf:"À découvrir"});
const parPreuve={passed:"valide",practised:"encours",quiz:"encours","quiz-assisted":"encours",retry:"fragile","prediction-retry":"fragile",previous:"fragile"};
export const niveauDe=preuve=>Object.hasOwn(parPreuve,preuve)?parPreuve[preuve]:"neuf";

export function competences(history=[],solved=[],dueIds=[]){
 const langages=[],aReprendre=[],dus=new Set(dueIds);
 for(const id of ["c","python","js","sql","web"]){
  const modele=pathModel(history,solved,id,dueIds),chapitres=modele.groups.map(g=>{
   const items=g.items.map(r=>({id:r.id,titre:r.title,href:r.href,niveau:niveauDe(r.evidence)}));
   return {id:g.id,titre:g.title,items,valides:items.filter(i=>i.niveau==="valide").length,vus:items.filter(i=>i.niveau!=="neuf").length};
  });
  for(const g of chapitres)for(const i of g.items)if(i.niveau==="fragile"||dus.has(i.id))aReprendre.push({...i,langage:modele.title,due:i.niveau!=="fragile"});
  const vus=chapitres.reduce((s,g)=>s+g.vus,0);
  if(vus)langages.push({id,titre:modele.title,chapitres,vus,valides:chapitres.reduce((s,g)=>s+g.valides,0),total:modele.total,suivant:modele.next?{id:modele.next.id,titre:modele.next.title}:null});
 }
 return {langages,aReprendre,vide:!langages.length};
}
