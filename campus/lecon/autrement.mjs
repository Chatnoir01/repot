// Fenêtre « Expliquer autrement » : chaque forme reste accessible, pour pouvoir comparer.
import {formes,comparer,sansEnveloppe} from "./explications.mjs";
import {question} from "./entrainement.mjs";

// `outils` vient du lecteur de leçon : même code, mêmes boîtes, même déroulé que dans les leçons.
export function ouvrirAutrement(x,{outils,langage,surClair,surFin}){
 const {el,bouton,selon,blocCode,visuel,monterTrace,pagePreview,deroule}=outils;
 const boite=el("dialog","autrement"),titre=el("h2","",x.titre),onglets=el("div","formes"),corps=el("div","corps"),pied=el("div","gestes");
 titre.id="autrement-titre";titre.tabIndex=-1;boite.setAttribute("aria-labelledby",titre.id);onglets.setAttribute("role","group");onglets.setAttribute("aria-label","Façons d’expliquer");
 const fermer=bouton("","fermer-autrement",()=>boite.close());fermer.textContent="Fermer";
 const tete=el("div","autrement-tete");tete.append(titre,fermer);
 const ordre=[...x.formes,...(x.verif?["verif"]:[])],vues=new Set();let actuelle=null;
 const boutons=new Map(ordre.map(f=>[f,bouton(formes[f]||"Question neuve","forme",()=>montrer(f))]));onglets.append(...boutons.values());
 const suivante=()=>ordre.find(f=>!vues.has(f));
 const clair=bouton("C’est plus clair","principal",()=>{if(actuelle!=="verif")surClair(actuelle);boite.close();}),autre=bouton("Autre façon","discret",()=>montrer(suivante(),true));
 pied.append(autre,clair);

 const rendu={
  pas(){
   const s=x.trace,avance=bouton("Avancer","discret avance",()=>aller());let aller=()=>{};avance.setAttribute("aria-label","Avancer d’une ligne");
   corps.append(el("p","aide","Un autre programme sur la même idée. Avance ligne par ligne, et change les valeurs pour voir."));
   monterTrace(s,corps,(fini,suite)=>{aller=suite;avance.disabled=fini;},{avance,alleger:sansEnveloppe});
  },
  contraste(){
   const c=x.contraste,deux=el("div","deux-cas");corps.append(deux);
   if(c.cas)for(const r of comparer(x.trace,c.cas,langage)){
    const cas=el("section","cas-compare"),code=blocCode(r.code);for(const li of code.children)if(r.sautees.includes(li.dataset.cle)){li.dataset.sautee="true";li.append(el("small","sautee","sautée"));}
    cas.append(el("h3","",etiquette(r.valeurs)),code,el("p","ecran",r.sortie));cas.lastChild.setAttribute("aria-label","Affiché : "+r.sortie);deux.append(cas);
   }
   else if(c.codes)for(const r of c.codes){const cas=el("section","cas-compare");cas.append(blocCode([{cle:"",texte:selon(r.code)}]),el("p","",r.effet));deux.append(cas);}
   else for(const p of c.pages){const cas=el("section","cas-compare"),vue=pagePreview();cas.append(blocCode(p[c.montre].split("\n").map(texte=>({cle:"",texte}))),vue.hote);deux.append(cas);vue.montrer(p);}
   corps.append(el("p","retenir",c.retenir));
  },
  schema(){corps.append(visuel(x.source),el("p","explication",selon(x.textes.schema)));},
  quotidien(){corps.append(el("p","explication",selon(x.textes.quotidien)));},
  precis(){corps.append(el("p","explication",selon(x.textes.precis)));},
  // Une question neuve, hors score : elle sert à vérifier, pas à gagner.
  verif(){
   const q=question(x.verif,1,Date.now()),g=el("div","choix"),verdict=el("div","verdict-neuf");verdict.setAttribute("role","status");
   corps.append(el("p","aide","Une question neuve, juste pour vérifier. Elle ne compte pas."),el("h3","",q.titre));if(q.texte)corps.append(el("p","",q.texte));
   if(q.table)corps.append(outils.grille(q.table));if(q.code)corps.append(blocCode(q.code(q.langue||langage)));
   if(q.choix.some(t=>/[<>]/.test(t)))g.classList.add("en-code");g.setAttribute("role","group");g.setAttribute("aria-label","Réponses");
   for(const [i,t] of q.choix.entries())g.append(bouton(t,"reponse",()=>{
    const ok=i===q.bonne;for(const [k,b] of [...g.children].entries()){b.disabled=true;if(k===q.bonne)b.dataset.verdict="juste";else if(k===i)b.dataset.verdict="faux";}
    verdict.dataset.ton=ok?"juste":"faux";verdict.append(el("strong","",ok?"C’est ça.":"Pas encore."));if(!ok)verdict.append(el("p","",[q.pourquoi(t),"La réponse est "+q.reponse+"."].filter(Boolean).join(" ")));
    if(!ok&&q.pas?.length)verdict.append(deroule(q.pas));const encore=bouton("Une autre question","discret",()=>montrer("verif",true));verdict.append(encore);encore.focus();
   }));
   corps.append(g,verdict);
  }
 };
 const etiquette=v=>x.trace.etiquettes.length===v.length&&v.length<3?x.trace.etiquettes.map((n,i)=>n+" : "+v[i]).join(", "):v.join(", ");
 function montrer(f,focus=false){
  if(!f)return;actuelle=f;vues.add(f);corps.replaceChildren();rendu[f]();
  for(const [k,b] of boutons){b.setAttribute("aria-pressed",String(k===f));b.dataset.vue=String(vues.has(k));}
  const b=boutons.get(f);onglets.scrollLeft=b.offsetLeft-onglets.offsetLeft-(onglets.clientWidth-b.offsetWidth)/2;
  const reste=suivante();autre.hidden=!reste;autre.textContent=reste==="verif"?"Me tester":"Autre façon";clair.textContent=f==="verif"?"Revenir à ma question":"C’est plus clair";
  corps.scrollTop=0;if(focus)b.focus({preventScroll:true});
 }
 boite.append(tete,onglets,corps,pied);boite.addEventListener("close",()=>{boite.remove();surFin();});
 document.body.append(boite);boite.showModal();montrer(ordre[0]);titre.focus({preventScroll:true});return boite;
}
