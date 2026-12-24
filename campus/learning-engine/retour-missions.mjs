// Barre affichée quand une activité est ouverte depuis les missions d'une leçon : où j'en suis, l'outil nouveau, la suite.
import {placeDe,missionsDe,nouveautes} from "./cartes.mjs";
const p=new URLSearchParams(location.search),id=p.get("lesson")||p.get("exercise")||p.get("project"),place=placeDe(id);
if(place&&p.get("chemin")===place.lecon){
 const racine=document.querySelector("#lesson-main")||document.querySelector(".lab-main")||document.querySelector("#studio"),prefixe=racine.id==="studio"?"":"../";
 const {missions,plus}=missionsDe(place.lecon,place.langue),rang=missions.indexOf(id),el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x)n.textContent=x;return n;};
 const barre=el("nav","retour-missions"),haut=el("div","retour-haut"),retour=el("a","","← Mes missions"),etat=el("span","",rang<0?"Mission en plus":"Mission "+(rang+1)+" sur "+missions.length);
 barre.setAttribute("aria-label","Missions de la leçon");retour.href=prefixe+"lecon/index.html?m="+place.lecon+"&lang="+place.langue;etat.setAttribute("role","status");
 haut.append(retour,etat);barre.append(haut);
 const outils=nouveautes(id);if(outils.length){const bloc=el("div","retour-nouveau");bloc.append(el("strong","","Nouveau ici"));for(const t of outils)bloc.append(el("p","",t));barre.append(bloc);}
 racine.prepend(barre);
 window.addEventListener("campus-observation",async({detail})=>{
  if(detail.activity!==id||!(detail.kind==="manual"||detail.kind==="test"&&detail.passed)||barre.dataset.reussie)return;
  barre.dataset.reussie="true";etat.textContent=detail.kind==="manual"?"Mission faite":"Mission réussie";
  const ordre=rang<0?plus:missions,suite=ordre[ordre.indexOf(id)+1],{hrefMission}=await import("./missions.mjs"),a=el("a","retour-suite",suite?"Mission suivante":"Revenir à mes missions");
  a.href=suite?hrefMission(suite,prefixe?"subpage":"campus"):retour.href;barre.append(a);
  // La fenêtre de réussite mène à la même suite que la barre, pas à l'ordre de l'ancien parcours.
  const continuer=document.querySelector("#continue-lesson,#next-project");if(!continuer)return;
  continuer.textContent=a.textContent;continuer.disabled=false;continuer.addEventListener("click",e=>{e.stopImmediatePropagation();location.href=a.href;},{capture:true});
 });
}
