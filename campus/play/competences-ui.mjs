import {competences,niveaux} from "./competences.mjs";
const el=(tag,cls="",texte)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(texte!==undefined)n.textContent=texte;return n;};
const s=n=>n>1?"s":"";
const signes={valide:"✓",encours:"•",fragile:"!",neuf:""};

export function mountCompetences(root,history,solved,dueIds,{onLearn}={}){
 const m=competences(history,solved,dueIds);root.replaceChildren();
 const tete=el("div","comp-tete");tete.append(el("h2","","Ce que tu sais faire"));root.append(tete);
 if(m.vide){
  root.append(el("p","comp-vide","Rien d’enregistré pour l’instant. Dès ton premier exercice, tu verras ici ce qui est acquis et ce qui mérite d’être repris."));
  return m;
 }
 if(m.aReprendre.length){
  const bloc=el("section","comp-reprendre");bloc.append(el("h3","","À reprendre en premier"));const liste=el("ul");
  for(const i of m.aReprendre.slice(0,3)){const li=el("li"),a=el("a","",i.titre);a.href=i.href;li.append(a,el("small","",i.langage+(i.due?" · révision prévue":" · dernier essai à corriger")));liste.append(li);}
  bloc.append(liste);if(m.aReprendre.length>3)bloc.append(el("p","comp-reste","Et "+(m.aReprendre.length-3)+" autre"+s(m.aReprendre.length-3)+", signalée"+s(m.aReprendre.length-3)+" par « ! » ci-dessous."));root.append(bloc);
 }
 const legende=el("ul","comp-legende");legende.setAttribute("aria-label","Légende");
 for(const [n,t] of Object.entries(niveaux)){const li=el("li"),c=el("span","comp-case",signes[n]);c.dataset.niveau=n;c.setAttribute("aria-hidden","true");li.append(c,t);legende.append(li);}root.append(legende);
 for(const l of m.langages){
  const bloc=el("section","comp-langage"),titre=el("div","comp-titre");titre.append(el("h3","",l.titre),el("span","",l.valides+" validée"+s(l.valides)+" sur "+l.total+" activités"));bloc.append(titre);
  for(const g of l.chapitres){
   const d=el("details","comp-chapitre"),r=el("summary"),cases=el("span","comp-cases");d.open=false;
   for(const i of g.items){const c=el("span","comp-case",signes[i.niveau]);c.dataset.niveau=i.niveau;cases.append(c);}
   cases.setAttribute("aria-hidden","true");
   const lecture=el("span","sr-only"," : "+g.valides+" validée"+s(g.valides)+", "+g.vus+" commencée"+s(g.vus)+" sur "+g.items.length);
   r.append(el("strong","",g.titre),lecture,cases);
   const liste=el("ul");for(const i of g.items){const li=el("li"),a=el("a","",i.titre);a.href=i.href;li.append(a,el("small","",niveaux[i.niveau]));liste.append(li);}
   d.append(r,liste);bloc.append(d);
  }
  if(l.suivant&&onLearn){const b=el("button","comp-suite","Continuer : "+l.suivant.titre);b.type="button";b.addEventListener("click",()=>onLearn(l.suivant.id));bloc.append(b);}
  root.append(bloc);
 }
 return m;
}
