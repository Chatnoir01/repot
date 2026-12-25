// La seule liste « à revoir » de Campus. Elle réunit la mémoire des leçons et les échéances de l'ancienne bibliothèque.
// Lecture seule : chaque système garde ses données, rien n'est réécrit ni effacé.
import {modeleNotions,notionMission} from "./notions.mjs";
import {competences} from "./competences.mjs";
import {readReview,normalizeReview,dueMissions,dueCodeReviews,codeReviewId} from "./review.mjs";
import {activityState} from "../learning-engine/orchestrator.mjs";
import {lireLecons,lecons} from "../lecon/lecons.mjs";
import {lireEntrainement,competences as notions} from "../lecon/entrainement.mjs";

export const raisons=Object.freeze({erreur:"dernier essai à corriger",prevue:"révision prévue",nouvelle:"pas encore entraînée"});
const rang={erreur:0,prevue:1,nouvelle:2};
export const lienQuiz=id=>"index.html?revoir="+encodeURIComponent(id)+"#play-arena";

export function listeRevision({donnees={lecons:{}},entrainement={comp:{}},revue=null,historique=[],resolues=[],maintenant=Date.now()}={}){
 const etat=normalizeReview(revue),liste=[],presentes=new Set();
 for(const g of modeleNotions(donnees,entrainement,{},maintenant,{},historique).groupes){
  const finie=Boolean(donnees.lecons[g.id]?.termine);
  for(const i of g.items){
   const raison=i.niveau==="fragile"?"erreur":i.due?"prevue":finie&&!entrainement.comp[i.id]?"nouvelle":null;if(!raison)continue;
   presentes.add(i.id);liste.push({type:"notion",id:i.id,titre:i.titre,origine:g.titre,raison,href:i.href,finie});
  }
 }
 const quiz=new Set(dueMissions(etat,maintenant).map(q=>q.id)),code=new Set(dueCodeReviews(etat,maintenant).map(r=>r.id));
 for(const i of competences(historique,resolues,[...new Set([...quiz,...code])]).aReprendre){
  // Terminé dans une ancienne version de Campus : à confirmer un jour, mais ce n’est pas une erreur.
  if(!quiz.has(i.id)&&!code.has(i.id)&&activityState(historique,i.id).status==="previous")continue;
  const n=notionMission(i.id),c=n&&entrainement.comp[n],acquise=n&&(c||donnees.lecons[notions[n].lecon]?.termine);
  // La même notion attend déjà dans la liste : une seule ligne suffit.
  if(acquise&&presentes.has(n))continue;
  // Retravaillée depuis à l'entraînement, et retenue pour l'instant : l'ancienne échéance n'a plus lieu d'être.
  const vues=[etat.items[i.id]?.at||0,etat.items[codeReviewId(i.id)]?.at||0];
  if(c&&c.du>maintenant&&c.vu>Math.max(...vues))continue;
  const auQuiz=quiz.has(i.id)&&!code.has(i.id),fiche=etat.items[auQuiz?i.id:codeReviewId(i.id)];
  liste.push({type:auQuiz?"quiz":"exercice",id:i.id,titre:i.titre,origine:i.langage,raison:!i.due||fiche?.correct===false?"erreur":"prevue",href:auQuiz?lienQuiz(i.id):i.href});
 }
 liste.sort((a,b)=>rang[a.raison]-rang[b.raison]);
 // Par où commencer : la première ligne. Si c'est une notion d'une leçon finie, la séance du jour la reprend avec les autres.
 const seance=liste.filter(i=>i.finie),premier=liste[0]?.finie?{href:"lecon/index.html?s=jour",seance:true}:liste[0]?{href:liste[0].href,seance:false,quiz:liste[0].type==="quiz"}:null;
 return {liste,total:liste.length,depart:premier,seance:seance.length,anciens:liste.length-seance.length,quiz:liste.filter(i=>i.type==="quiz").map(i=>i.id),lecons:Object.keys(lecons).some(id=>donnees.lecons[id]?.termine)};
}
export const lireRevision=(stockage,{historique=[],resolues=[],revue=readReview(stockage),maintenant=Date.now()}={})=>listeRevision({donnees:lireLecons(stockage),entrainement:lireEntrainement(stockage),revue,historique,resolues,maintenant});
