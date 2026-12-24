// La carte d'identité complète d'une activité, et la liste des missions d'une leçon avec leur vrai résultat.
import {placeDe,missionsDe,nouveautes} from "./cartes.mjs";
import {activity,activityState} from "./orchestrator.mjs";
import {activityHref} from "./universal-applications.mjs";
import {levelFor} from "./activity-levels.mjs";
import {objectiveFor} from "../play/mission-objectives.mjs";
import {adventureById} from "../play/adventure-catalog.mjs";
import {projects} from "../catalog.mjs";

export function carte(id){
 const place=placeDe(id),a=activity(id),o=objectiveFor(id);if(!place||!a||!o)return null;
 const source=adventureById(id)||projects.find(p=>p.id===id);
 return {
  ...place,titre:source.title,consigne:source.brief||source.description,notion:a.concept,
  etape:a.mode==="manual"?"creer":levelFor(id)==="intro"?"ecrire":"transferer",
  prerequis:place.lecon,erreur:o.contrast,preuve:a.mode==="test"?"tests":"apercu",
  aide:source.hint||source.guide?.steps?.join(" ")||"",nouveau:nouveautes(id)
 };
}
// Réussie : dernier test réussi. Une page web n'a pas de test ici : l'élève la déclare faite.
export const faite=statut=>statut==="passed"||statut==="practised"||statut==="previous";
export const signes=Object.freeze({new:"À faire",retry:"À reprendre",passed:"Réussie",practised:"Faite",previous:"Faite auparavant"});
export function hrefMission(id,depuis="subpage"){
 const place=placeDe(id),href=place&&activityHref(id,depuis);if(!href)return null;
 const [chemin,ancre]=href.split("#");return chemin+"&chemin="+place.lecon+"#"+ancre;
}
export function listeMissions(lecon,langue,historique=[]){
 const {missions,plus}=missionsDe(lecon,langue),ligne=id=>{const statut=activityState(historique,id).status;return {...carte(id),statut,faite:faite(statut),href:hrefMission(id)};};
 const conseillees=missions.map(ligne);
 return {conseillees,plus:plus.map(ligne),faites:conseillees.filter(m=>m.faite).length,suivante:conseillees.find(m=>!m.faite)||null};
}
export const compteMissions=(lecon,langue,historique=[])=>{const ids=missionsDe(lecon,langue).missions;return {total:ids.length,faites:ids.filter(id=>faite(activityState(historique,id).status)).length};};
