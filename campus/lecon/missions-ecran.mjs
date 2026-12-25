// L'écran « Missions » d'une leçon : une suite conseillée, une action principale, le reste replié.
import {listeMissions,signes} from "../learning-engine/missions.mjs";
import {languesMissions} from "../learning-engine/cartes.mjs";
import {readHistory} from "../learning-engine/orchestrator.mjs";
export function montrerMissions(id,lecon,{el,scene,quai,langage,nomsLangages,stockage,changer},focus=false){
 const m=listeMissions(id,langage,readHistory(stockage)),tete=el("div","tete"),titre=el("h1","","Missions"),corps=el("div","corps missions");titre.tabIndex=-1;
 const annonce=n=>n>1?" · "+n+" outils nouveaux, expliqués avant":n?" · un outil nouveau, expliqué avant":"";
 tete.append(titre,el("p","consigne",m.conseillees.length?"De vrais exercices pour te servir de la leçon «\u00a0"+lecon.titre+"\u00a0».":"Pas encore de mission en "+nomsLangages[langage]+" pour cette leçon."));
 if(m.conseillees.length)tete.append(el("p","missions-compte",m.faites+" réussie"+(m.faites>1?"s":"")+" sur "+m.conseillees.length));
 const ligne=x=>{const li=el("li"),a=el("a","mission"),copie=el("span","mission-copie");li.dataset.statut=x.faite?"faite":x.statut==="retry"?"reprendre":"neuve";if(x===m.suivante)li.dataset.suivante="true";a.href=x.href;copie.append(el("strong","",x.titre),el("small","",signes[x.statut]+(x.etape==="reparer"&&!x.faite?" · un programme à réparer":"")+(x.faite?"":annonce(x.nouveau.filter(o=>o.premiere).length))));const rond=el("span","mission-rond",x.faite?"✓":x.statut==="retry"?"!":"");rond.setAttribute("aria-hidden","true");a.append(rond,copie);li.append(a);return li;};
 if(m.conseillees.length){const l=el("ol","missions-liste");l.append(...m.conseillees.map(ligne));corps.append(l);}
 else for(const autre of languesMissions(id)){const b=el("button","discret","Voir celles en "+nomsLangages[autre]);b.type="button";b.addEventListener("click",()=>changer(autre));corps.append(b);}
 if(m.plus.length){const d=el("details"),l=el("ol","missions-liste");d.append(el("summary","","Encore plus de missions ("+m.plus.length+")"));l.append(...m.plus.map(ligne));d.append(l);corps.append(d);}
 scene.append(tete,corps);
 if(m.suivante)quai(m.faites?"Mission suivante":"Commencer",()=>{location.href=m.suivante.href;});
 else quai("Revenir à mon chemin",()=>{location.href="../index.html#campus-home";});
 if(focus)titre.focus({preventScroll:true});
 return m;
}
