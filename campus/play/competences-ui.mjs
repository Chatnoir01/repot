import {competences,niveaux} from "./competences.mjs";
import {niveauxNotion} from "./notions.mjs";
import {raisons} from "./revision.mjs";
const el=(tag,cls="",texte)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(texte!==undefined)n.textContent=texte;return n;};
const s=n=>n>1?"s":"";
const signes={valide:"✓",encours:"•",fragile:"!",neuf:""};
const pastille=(niveau,signe)=>{const c=el("span","comp-case",signe);c.dataset.niveau=niveau;return c;};

function legende(entrees){
 const l=el("ul","comp-legende");l.setAttribute("aria-label","Légende");
 for(const [niveau,signe,nom] of entrees){const li=el("li"),c=pastille(niveau,signe);c.setAttribute("aria-hidden","true");li.append(c,nom);l.append(li);}
 return l;
}
function chapitre(titre,lecture,cases,lignes){
 const d=el("details","comp-chapitre"),r=el("summary"),rangee=el("span","comp-cases"),liste=el("ul");
 rangee.setAttribute("aria-hidden","true");rangee.append(...cases);r.append(el("strong","",titre),el("span","sr-only"," : "+lecture),rangee);
 for(const i of lignes){const li=el("li"),a=el("a","",i.titre);a.href=i.href;li.append(a,el("small","",i.detail));liste.append(li);}
 d.append(r,liste);return d;
}
function reprendre({liste,depart,quiz}){
 const bloc=el("section","comp-reprendre"),suite=liste.slice(3),ligne=i=>{const li=el("li"),a=el("a","",i.titre);a.href=i.href;li.append(a,el("small","",i.origine+" · "+raisons[i.raison]));return li;},rangee=l=>{const ul=el("ul");ul.append(...l.map(ligne));return ul;};
 bloc.append(el("h3","","À revoir"),el("p","comp-reste",liste.length+" notion"+s(liste.length)+". Les erreurs passent en premier."),rangee(liste.slice(0,3)));
 if(suite.length){const d=el("details");d.append(el("summary","","Voir "+(suite.length>1?"les "+suite.length+" autres":"l’autre")),rangee(suite));bloc.append(d);}
 const a=el("a","comp-commencer",depart.seance?"Commencer par l’entraînement":"Commencer par la première");a.href=depart.href;bloc.append(a);
 return bloc;
}
function peindreNotions(root,n){
 const bloc=el("section","comp-notions"),phrase=[];
 if(n.maitrisees)phrase.push(n.maitrisees+" maîtrisée"+s(n.maitrisees));
 if(n.retenues)phrase.push(n.retenues+" retenue"+s(n.retenues)+" dans la durée");
 if(n.reussies)phrase.push(n.reussies+" réussie"+s(n.reussies)+" sans aide");
 if(n.prouvees)phrase.push(n.prouvees+" prouvée"+s(n.prouvees)+" dans une épreuve");
 if(n.reutilisees)phrase.push(n.reutilisees+" réutilisée"+s(n.reutilisees)+" dans un projet");
 bloc.append(el("p","comp-resume",phrase.length?"Sur "+n.total+" notions : "+phrase.join(", ")+".":"Tu as commencé. Entraîne-toi pour savoir ce que tu réussis sans aide."));
 bloc.append(legende(Object.values(niveauxNotion).map(v=>[v.case,v.signe,v.nom])));
 for(const g of n.groupes){
  const reussies=g.items.filter(i=>["reussie","retenue","maitrisee"].includes(i.niveau)).length;
  bloc.append(chapitre(g.titre,reussies+" notion"+s(reussies)+" réussie"+s(reussies)+" sur "+g.items.length,
   g.items.map(i=>pastille(niveauxNotion[i.niveau].case,niveauxNotion[i.niveau].signe)),
   g.items.map(i=>({titre:i.titre,href:i.href,detail:[niveauxNotion[i.niveau].nom,i.due?"à revoir":"",i.missions?i.missions+" mission"+s(i.missions)+" réussie"+s(i.missions):"",i.epreuve?"prouvée dans une épreuve":"",i.projet?"réutilisée dans « "+i.projet+" »":""].filter(Boolean).join(" · ")}))));
 }
 root.append(bloc);
}

export function mountCompetences(root,history,solved,dueIds,{onLearn,notions=null,revision=null}={}){
 const m=competences(history,solved,dueIds),avecNotions=Boolean(notions&&!notions.vide);root.replaceChildren();
 const tete=el("div","comp-tete");tete.append(el("h2","","Ce que tu sais faire"));root.append(tete);
 if(m.vide&&!avecNotions&&!revision?.total){
  root.append(el("p","comp-vide","Rien d’enregistré pour l’instant. Dès ta première leçon, tu verras ici ce qui est acquis et ce qui mérite d’être repris."));
  return m;
 }
 if(revision?.total)root.append(reprendre(revision));
 if(avecNotions)peindreNotions(root,notions);
 if(m.vide)return m;
 if(avecNotions)root.append(el("h2","comp-autres","Missions et exercices"));
 root.append(legende(Object.entries(niveaux).map(([n,t])=>[n,signes[n],t])));
 for(const l of m.langages){
  const bloc=el("section","comp-langage"),titre=el("div","comp-titre");titre.append(el("h3","",l.titre),el("span","",l.valides+" validée"+s(l.valides)+" sur "+l.total+" activités"));bloc.append(titre);
  for(const g of l.chapitres)bloc.append(chapitre(g.titre,g.valides+" validée"+s(g.valides)+", "+g.vus+" commencée"+s(g.vus)+" sur "+g.items.length,
   g.items.map(i=>pastille(i.niveau,signes[i.niveau])),g.items.map(i=>({titre:i.titre,href:i.href,detail:niveaux[i.niveau]}))));
  if(l.suivant&&onLearn){const b=el("button","comp-suite","Continuer : "+l.suivant.titre);b.type="button";b.addEventListener("click",()=>onLearn(l.suivant.id));bloc.append(b);}
  root.append(bloc);
 }
 return m;
}
