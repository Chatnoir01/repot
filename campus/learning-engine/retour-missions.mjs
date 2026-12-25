// Barre affichée quand une activité est ouverte depuis les missions d'une leçon : où j'en suis, l'outil nouveau, la suite.
import {placeDe,missionsDe} from "./cartes.mjs";
import {nouveautes,programme} from "./fiches-outils.mjs";
const fait=(t,x,style="")=>{const n=document.createElement(t);if(x)n.textContent=x;if(style)n.style.cssText=style;return n;};
// Une fiche : l'idée, l'exemple, ce qu'il rend, l'erreur courante. L'exemple tourne pour de vrai, avec le moteur des leçons.
function fiche(x,ouverte){
 const web=x.langue==="web",d=fait("details"),code=fait("pre",x.code,"margin:8px 0;padding:12px;overflow-x:auto;background:var(--n-fond);color:var(--n-encre);border:1px solid var(--n-trait);border-radius:var(--n-r);font-size:.95rem;line-height:1.5;white-space:pre"),rend=fait(web?"p":"pre",x.rend,"margin:4px 0 8px;padding:0 12px;border-left:4px solid var(--n-action);background:none;color:inherit;font-size:1rem;line-height:1.5;white-space:pre-wrap"),lancer=fait("button",web?"Voir l’exemple":"Lancer l’exemple"),ecran=fait("p","","white-space:pre-wrap");
 d.style.cssText="min-width:0;margin:0;padding:0;border:0;background:none;overflow-wrap:anywhere";d.open=ouverte;code.tabIndex=0;code.setAttribute("role","group");code.setAttribute("aria-label","Exemple : "+x.nom);lancer.type="button";lancer.className="discret";ecran.setAttribute("role","status");
 d.append(fait("summary",x.nom,"min-height:44px;padding:10px 0;box-sizing:border-box;font-weight:750;cursor:pointer"),fait("p",x.dit));
 if(x.html)d.append(fait("p","La page contient : "+x.html));
 d.append(code,fait("p",web?"On voit :":"Résultat :"),rend,fait("p","Erreur courante : "+x.erreur),lancer,ecran);
 lancer.addEventListener("click",async()=>{
  lancer.disabled=true;ecran.textContent="Le moteur démarre…";d.querySelector("iframe")?.remove();const cadre=fait("iframe");
  try{
   if(web){
    const {previewWeb}=await import("../runner.mjs");cadre.setAttribute("sandbox","");cadre.title="Aperçu de l’exemple";cadre.style.cssText="display:block;width:100%;height:150px;border:1px solid var(--n-trait);border-radius:var(--n-r);background:#fff";d.append(cadre);
    previewWeb(cadre,x.html?{"index.html":x.html,"style.css":x.code}:{"index.html":x.code},"Exemple");ecran.textContent="";
   }else{
    const {executer}=await import("../lecon/moteurs.mjs");cadre.setAttribute("sandbox","allow-scripts");cadre.hidden=true;d.append(cadre);
    const r=await executer(cadre,x.langue,[programme(x)],{surPhase:t=>{ecran.textContent=t;}}),s=r.resultats[0];cadre.remove();
    ecran.textContent=s?.ok?"Le vrai moteur répond :\n"+s.sortie:"Le moteur n’a pas pu lancer l’exemple. "+(s?.erreur||r.erreur||"");
   }
  }catch{cadre.remove();ecran.textContent="Le moteur n’a pas pu démarrer. Vérifie ta connexion, puis réessaie.";}
  lancer.disabled=false;
 });
 return d;
}
const activite=()=>{const p=new URLSearchParams(location.search);return p.get("lesson")||p.get("exercise")||p.get("project");};
const p=new URLSearchParams(location.search),id=activite(),place=placeDe(id);
if(place&&p.get("chemin")===place.lecon){
 const racine=document.querySelector("#lesson-main")||document.querySelector(".lab-main")||document.querySelector("#studio"),prefixe=racine.id==="studio"?"":"../";
 const {missions,plus}=missionsDe(place.lecon,place.langue),rang=missions.indexOf(id),el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x)n.textContent=x;return n;};
 const barre=el("nav","retour-missions"),haut=el("div","retour-haut"),retour=el("a","","← Mes missions"),etat=el("span","",rang<0?"Mission en plus":"Mission "+(rang+1)+" sur "+missions.length);
 barre.setAttribute("aria-label","Missions de la leçon");retour.href=prefixe+"lecon/index.html?m="+place.lecon+"&lang="+place.langue;etat.setAttribute("role","status");
 haut.append(retour,etat);barre.append(haut);
 // Les outils jamais vus d'abord, le premier déjà ouvert. Les autres sont rappelés, repliés.
 const outils=nouveautes(id);
 for(const [classe,titre,liste] of [["retour-nouveau","Nouveau ici : lis ceci avant de commencer",outils.filter(x=>x.premiere)],["retour-rappel","Déjà présenté, si tu as oublié",outils.filter(x=>!x.premiere)]])
  if(liste.length){const bloc=el("div",classe);bloc.style.minWidth="0";bloc.append(el("strong","",titre),...liste.map((x,i)=>fiche(x,x.premiere&&i===0)));barre.append(bloc);}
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
}else{
 // Ouverte depuis la bibliothèque : pas de barre de missions, mais les mêmes fiches, repliées. Elles suivent l'activité affichée.
 const racine=document.querySelector("#lesson-main")||document.querySelector(".lab-main")||document.querySelector("#studio");let montree=null,bloc=null;
 const monter=()=>{
  const x=activite();if(x===montree)return;montree=x;bloc?.remove();bloc=null;
  const outils=nouveautes(x);if(!outils.length)return;
  bloc=fait("aside","");bloc.className="retour-missions outils-activite";bloc.setAttribute("aria-label","Outils de cet exercice");
  bloc.append(fait("strong","Outils utiles pour cet exercice"),...outils.map(o=>fiche(o,false)));racine.prepend(bloc);
 };
 if(racine){monter();new MutationObserver(monter).observe(racine,{subtree:true,childList:true,characterData:true});}
}
