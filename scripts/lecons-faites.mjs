// Les scénarios qui testent la suite du parcours partent d'un élève ayant fini les leçons d'ouverture.
import {lecons,nouvelEtat,cleLecons} from "../campus/lecon/lecons.mjs";
export function leconsFaites(page){
 const etats=Object.fromEntries(Object.keys(lecons).map(id=>{const e=nouvelEtat(id);return [id,{...e,position:e.file.length,termine:true}];}));
 return page.addInitScript(([cle,valeur])=>{try{if(!localStorage.getItem(cle))localStorage.setItem(cle,valeur);}catch{}},[cleLecons,JSON.stringify({langage:"js",lecons:etats})]);
}
