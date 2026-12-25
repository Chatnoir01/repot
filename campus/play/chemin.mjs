// Le chemin d'apprentissage : chaque leçon, puis ce que l'élève en retient. Rien n'est verrouillé.
import {lecons} from "../lecon/lecons.mjs";
import {projets} from "../lecon/projets.mjs";
import {epreuves,bilanEpreuve} from "../lecon/epreuves.mjs";
import {compteMissions} from "../learning-engine/missions.mjs";
import {forceLecon,semaine} from "../lecon/entrainement.mjs";
import {listeRevision} from "./revision.mjs";
const s=n=>n>1?"s":"";
// La carte du jour lit la même liste que la page Progression. Elle dit ce que la séance couvre, et ce qu'elle ne couvre pas.
function carteDuJour(r,finies,jours){
 if(!finies&&!r.total)return null;const n=r.total,seance=finies&&(r.seance||!n),compte=n+" notion"+s(n)+" à revoir";
 return {titre:seance?"Entraînement du jour":"À revoir",
  detail:!n?"Tout est frais. Tu peux quand même jouer 8 questions.":seance?compte+(r.anciens?", dont "+r.anciens+" dans d’autres exercices":"")+". 8 questions, 3 minutes environ.":compte+" dans d’autres exercices.",
  action:seance?"M’entraîner":"Réviser",href:seance?"lecon/index.html?s=jour":r.depart.href,voirListe:n>0,semaine:jours};
}
export function modeleChemin(donnees={lecons:{}},entrainement={comp:{},jours:[]},maintenant=Date.now(),etatsProjets={},etatsEpreuves={},historique=[],revision=listeRevision({donnees,entrainement,historique,maintenant})){
 const ids=Object.keys(lecons),finies=ids.filter(id=>donnees.lecons[id]?.termine),courante=ids.find(id=>!donnees.lecons[id]?.termine)||null;
 return {
  projets:Object.entries(projets).map(([id,p])=>{const e=etatsProjets[id];return {id,apres:p.apres,titre:p.titre,etat:e?.termine?"finie":"suite",detail:e?.termine?"Projet terminé. Tu peux encore le modifier.":e?.position?"Projet en cours, ton code est gardé":"Projet, "+p.duree+" minutes"};}),
  epreuves:Object.entries(epreuves).map(([id,e])=>{const b=bilanEpreuve(etatsEpreuves,id);return {id,apres:e.apres,titre:e.titre,etat:b.tentee&&b.reussis===b.total?"finie":"suite",detail:b.enCours?"Épreuve en cours, ton code est gardé":b.tentee?b.reussis+" problème"+(b.reussis>1?"s":"")+" sur "+b.total+" réussi"+(b.reussis>1?"s":""):"Sans aide, "+e.duree+" minutes"};}),
  etapes:ids.map((id,i)=>{const e=donnees.lecons[id],finie=Boolean(e?.termine);return {id,rang:i+1,titre:lecons[id].titre,etat:finie?"finie":id===courante?"courante":"suite",detail:finie?"Terminée":e?.position?"En cours":lecons[id].duree+" minutes",force:finie?forceLecon(entrainement,id):null,missions:finie?compteMissions(id,donnees.langage||"js",historique):null};}),
  seance:carteDuJour(revision,finies.length>0,semaine(entrainement,maintenant))
 };
}
const el=(tag,cls,texte)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(texte!==undefined)n.textContent=texte;return n;};
export function peindreChemin(racine,modele){
 const liste=racine.querySelector(".chemin-etapes"),carte=racine.querySelector(".chemin-seance");
 const projet=(p,epreuve=false)=>{const li=el("li",epreuve?"etape epreuve":"etape projet"),a=el("a","etape-lecon"),rond=el("span","etape-rond",p.etat==="finie"?"✓":epreuve?"!":"★"),copie=el("span","etape-copie");li.dataset.projet=p.etat;rond.setAttribute("aria-hidden","true");a.href="lecon/index.html?"+(epreuve?"e":"p")+"="+p.id;copie.append(el("strong","",p.titre),el("small","",p.detail));a.append(rond,copie);li.append(a);return li;};
 liste.replaceChildren(...modele.etapes.flatMap(e=>{
  const li=el("li","etape"),a=el("a","etape-lecon"),rond=el("span","etape-rond",e.etat==="finie"?"✓":String(e.rang)),copie=el("span","etape-copie");li.dataset.etat=e.etat;rond.setAttribute("aria-hidden","true");
  a.href="lecon/index.html?l="+e.id;if(e.etat==="courante")a.setAttribute("aria-current","step");copie.append(el("strong","",e.titre),el("small","",e.detail));a.append(rond,copie);li.append(a);
  if(e.force!==null){const s=el("a","etape-jeu"),p=el("span","pastilles");s.href="lecon/index.html?s="+e.id;s.setAttribute("aria-label","S’entraîner : "+e.titre+". Mémoire "+e.force+" sur 5");for(let i=0;i<5;i++){const x=el("i");if(i<e.force)x.dataset.plein="true";p.append(x);}s.append(el("span","","S’entraîner"),p);li.append(s);}
  if(e.missions?.total){const {faites,total}=e.missions,m=el("a","etape-missions",faites===total?"Missions réussies":"Missions");m.href="lecon/index.html?m="+e.id;m.append(el("span","",faites+" sur "+total));li.append(m);}
  return [li,...modele.projets.filter(p=>p.apres===e.id).map(p=>projet(p)),...modele.epreuves.filter(x=>x.apres===e.id).map(x=>projet(x,true))];
 }));
 // L'anneau de la lune et la phrase disent le même nombre : les leçons terminées.
 const finies=modele.etapes.filter(e=>e.etat==="finie").length,total=modele.etapes.length,compte=racine.querySelector(".chemin-compte"),accueil=racine.closest("#campus-home");
 if(compte)compte.textContent=finies?finies+" leçon"+(finies>1?"s":"")+" terminée"+(finies>1?"s":"")+" sur "+total:total+" leçons, dans l’ordre que tu veux";
 if(accueil){accueil.style.setProperty("--faites",finies);accueil.style.setProperty("--total",total);}
 peindreSeance(carte,modele.seance);
}
// La même carte sur l'accueil et dans Pratiquer : un seul entraînement, une seule liste.
export function peindreSeance(carte,seance){
 carte.hidden=!seance;if(!seance)return;
 const copie=el("div",""),jours=el("ol","semaine"),a=el("a","chemin-jouer",seance.action);a.href=seance.href;jours.setAttribute("aria-label","Jours d’entraînement cette semaine");
 for(const j of seance.semaine){const li=el("li","",j.nom);if(j.fait)li.dataset.fait="true";if(j.aujourdhui)li.setAttribute("aria-current","date");jours.append(li);}
 copie.append(el("h3","",seance.titre),el("p","",seance.detail));if(seance.voirListe){const v=el("a","chemin-liste","Voir la liste");v.href="#play-progress-title";copie.append(v);}carte.replaceChildren(copie,jours,a);
}
