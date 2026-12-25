import {lecons,nomsLangages,languesDe,nouvelEtat,noter,avancer,bilan,lireLecons,ecrireLecons,diagnostic,ordreJuste} from "./lecons.mjs";
import {creerSeance,lireEntrainement,ecrireEntrainement,competences,ecriture,marquerJour,semaine,retour as prochainRetour} from "./entrainement.mjs";
import {projets,nouveauProjet,lireProjets,ecrireProjets,projetApres,pageComplete,codeJeu} from "./projets.mjs";
import {explicationsPour,lireGouts,noterGout} from "./explications.mjs";
import {ouvrirAutrement} from "./autrement.mjs";
import {epreuves,epreuveApres,lireEpreuves,ecrireEpreuves} from "./epreuves.mjs";
import {montrerEpreuve,epreuveFinie} from "./epreuve-ecran.mjs";
import {notionsProjet} from "../play/notions.mjs";
import {jeuDocument} from "./jeu-etoiles.mjs";
import {executer,expliquerErreur,horsPortee} from "./moteurs.mjs";
import {webDocument} from "../runner.mjs";
import {colonnes} from "./lecons-donnees.mjs";
import {bindTextareaIndent} from "../editor-keyboard.mjs";
import {missionsDe,languesMissions,natives} from "../learning-engine/cartes.mjs";
import {sceneMission,lireBrouillons,ecrireBrouillon,lireAidees,noterAidee} from "./missions-code.mjs";

const $=id=>document.getElementById(id);
const scene=$("scene"),retour=$("retour"),valider=$("valider"),passer=$("passer"),choixLangage=$("langage"),cadre=$("moteur");
let stockage=null;try{stockage=window.localStorage;}catch{}
const parametres=new URLSearchParams(location.search),demande=parametres.get("l"),donnees=lireLecons(stockage),entrainement=lireEntrainement(stockage);
// Une séance d’entraînement emprunte le même écran qu’une leçon ; ses questions sont créées à la volée.
const enSeance=parametres.has("s"),cible=parametres.get("s"),terminees=Object.keys(donnees.lecons).filter(x=>donnees.lecons[x].termine);
const seance=enSeance?creerSeance({etat:entrainement,lecon:Object.hasOwn(lecons,cible)?cible:null,finies:terminees,graine:Number(parametres.get("g"))||Date.now()}):null;
// Un mini-projet aussi : mêmes scènes, mais le code de l’élève est gardé et réutilisé d’une étape à l’autre.
const etatsProjets=lireProjets(stockage),projet=Object.hasOwn(projets,parametres.get("p"))?projets[parametres.get("p")]:null;
// Une épreuve aussi, mais sans aide : ses résultats sont gardés à part.
const etatsEpreuves=lireEpreuves(stockage),epreuve=!projet&&!seance&&Object.hasOwn(epreuves,parametres.get("e"))?parametres.get("e"):null;
// Les missions d'une leçon : le même écran, sans rien changer à l'état de la leçon.
const enMissions=!projet&&!seance&&!epreuve&&Object.hasOwn(lecons,parametres.get("m"))&&languesMissions(parametres.get("m")).length>0;
// Une seule mission, jouée ici même. Son résultat rejoint le journal commun des activités.
const langagesMission=enMissions?Object.values(natives).filter(n=>n.base===parametres.get("x")&&n.lecon===parametres.get("m")).map(n=>n.langue):[],mission=langagesMission.length?parametres.get("x"):null,journal=mission?Promise.all([import("../learning-engine/orchestrator.mjs"),import("../learning-engine/logic-engine.mjs")]):null;journal?.catch(()=>{});let langueChoisie=false;
const id=enMissions?parametres.get("m"):epreuve||(projet?parametres.get("p"):Object.hasOwn(lecons,demande)?demande:"premiers-pas"),lecon=epreuve?{...epreuves[epreuve],scenes:[]}:projet||(seance?{titre:"Entraînement",scenes:[]}:mission?{...lecons[id],langues:langagesMission}:lecons[id]);
let etat=epreuve||seance||mission?{file:seance?.file||(mission?[mission]:[]),position:0,premiers:{},revus:[],aides:mission?lireAidees(stockage):[],passes:[],termine:false}:donnees.lecons[id];if(projet){etat=etatsProjets[id]||nouveauProjet(id);if(etat.termine)etat.position=etat.file.length-1;}else if(!etat||etat.termine)etat=nouvelEtat(id);
const langues=languesDe(lecon);let langage=[epreuve?etatsEpreuves[epreuve]?.cours?.langue:projet&&etat.position>0?etat.langue:null,parametres.get("lang"),donnees.langage,langues[0]].find(l=>langues.includes(l)),arret=null;
document.title=lecon.titre+" · Campus";

const el=(tag,cls="",texte)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(texte!==undefined)n.textContent=texte;return n;};
const bouton=(texte,cls,action)=>{const b=el("button",cls,texte);b.type="button";b.addEventListener("click",action);return b;};
const selon=v=>v&&typeof v==="object"&&!Array.isArray(v)?v[langage]:v;
function sauver(){if(mission){for(const x of etat.aides)noterAidee(stockage,x);if(!langueChoisie)return true;}if(enMissions){if(langues.length>1)donnees.langage=langage;return ecrireLecons(stockage,donnees);}if(epreuve){if(langues.length>1){donnees.langage=langage;ecrireLecons(stockage,donnees);}return ecrireEpreuves(stockage,etatsEpreuves);}if(projet){etatsProjets[id]=etat;return ecrireProjets(stockage,etatsProjets);}if(seance){donnees.langage=choixLangage.value;return ecrireEntrainement(stockage,entrainement)&&ecrireLecons(stockage,donnees);}donnees.lecons[id]=etat;if(!lecon.langues)donnees.langage=langage;return ecrireLecons(stockage,donnees);}

/* ---- Code lisible : lignes, coloration minimale, ligne active ---- */
const mots=/("(?:[^"\\]|\\.)*"|'[^'\s]'|#include[^\n]*)|(<\/?[a-z]\w*>?|\b(?:struct|char|let|const|for|while|if|else|int|return|in|and|or|def|function|void|SELECT|FROM|WHERE|ORDER BY|DESC|LIMIT)\b)|\b(\d+)\b/g;
function colorer(hote,texte){let fin=0;for(const m of texte.matchAll(mots)){hote.append(texte.slice(fin,m.index));hote.append(el("span",m[1]?"t-texte":m[2]?"t-mot":"t-nombre",m[0]));fin=m.index+m[0].length;}hote.append(texte.slice(fin));}
function blocCode(lignes,surLigne){
 const liste=el("ol","code");liste.dataset.langage=nomsLangages[langage];liste.setAttribute("aria-label","Programme en "+nomsLangages[langage]);
 for(const [i,l] of lignes.entries()){
  const li=el("li"),hote=surLigne?el("button","ligne"):el("span","ligne");li.dataset.cle=l.cle;
  if(surLigne){hote.type="button";hote.setAttribute("aria-label","Ligne "+(i+1)+" : "+l.texte.trim());hote.setAttribute("aria-pressed","false");hote.addEventListener("click",()=>surLigne(l,hote));}
  colorer(hote,l.texte);li.append(hote);liste.append(li);
 }
 return liste;
}
// Le mouvement montre un trajet : la ligne allumée se déplace, la valeur lue rejoint sa boîte. Le texte dit la même chose.
const calme=matchMedia("(prefers-reduced-motion: reduce)");
function ligneActive(hote,liste){
 const avant=hote.querySelector("[data-actif]")?.offsetTop;hote.replaceChildren(liste);const li=liste.querySelector("[data-actif]");
 if(li&&avant!==undefined&&avant!==li.offsetTop)li.style.setProperty("--de",avant-li.offsetTop+"px");
}
function envoyer(de,vers){
 if(!de||!vers||calme.matches)return;const a=de.getBoundingClientRect(),b=vers.getBoundingClientRect(),v=el("span","vol",de.textContent);v.setAttribute("aria-hidden","true");v.style.left=a.left+a.width/2+"px";v.style.top=a.top+a.height/2+"px";document.body.append(v);
 v.animate([{transform:"translate(-50%,-50%)"},{transform:`translate(-50%,-50%) translate(${b.left+b.width/2-a.left-a.width/2}px,${b.top+b.height/2-a.top-a.height/2}px)`,opacity:1,offset:.85},{transform:`translate(-50%,-50%) translate(${b.left+b.width/2-a.left-a.width/2}px,${b.top+b.height/2-a.top-a.height/2}px) scale(.6)`,opacity:0}],{duration:420,easing:"cubic-bezier(.3,.7,.3,1)"}).finished.finally(()=>v.remove());
}
// Autant de cases que de questions, autant de cases allumées que de réussites. La phrase au-dessus dit les mêmes nombres.
function score(ok,total){const l=el("div","score");l.setAttribute("aria-hidden","true");for(let i=0;i<total;i++){const c=el("span","",i<ok?"✓":"");c.style.setProperty("--r",i);if(i<ok)c.dataset.ok="true";l.append(c);}return l;}
// Sur téléphone, la ligne en cours reste visible entre la mémoire et la note, qui collent aux bords.
function montrerLigne(vue){
 const li=vue.querySelector("[data-actif]");if(!li||!scene.contains(vue)||innerWidth>759)return;
 if(!vue.matches(".suivi"))return;const pile=vue.querySelector(".memoire")?vue.querySelector(".memoire").getBoundingClientRect():null,bas=vue.nextElementSibling.getBoundingClientRect(),z=scene.getBoundingClientRect(),l=li.getBoundingClientRect();
 const haut=pile?Math.max(z.top,pile.bottom):z.top,fin=Math.min(z.bottom,bas.top);
 if(l.bottom>fin-4)scene.scrollTop+=l.bottom-fin+12;else if(l.top<haut+4)scene.scrollTop-=haut-l.top+12;
}
// La pile d’appels : le cadre du haut travaille, les autres attendent.
function montrerPile(pile,change=[]){
 const l=el("ol","cadres");l.setAttribute("aria-label","Pile d’appels, du plus récent au plus ancien");
 for(let k=pile.length-1;k>=0;k--){const li=el("li"),haut=k===pile.length-1;if(haut)li.dataset.haut="true";li.append(el("strong","",pile[k].nom));for(const [n,v] of Object.entries(pile[k].vars)){const x=el("span","",n+" = "+v);if(haut&&change.includes(n))x.dataset.change="true";li.append(x);}if(!haut)li.append(el("small","","attend"));l.append(li);}
 return l;
}
function rangee(valeurs,nom,fleches={}){
 const r=el("ol","rangee");r.setAttribute("aria-label","Tableau "+nom);
 for(const [i,v] of valeurs.entries()){const li=el("li","case");li.append(el("strong","",String(v)),el("small","",String(i)));for(const [f,cible] of Object.entries(fleches))if(cible===i){const x=el("span","vise","▲ "+f);x.setAttribute("aria-label",f+" vise cette case");li.append(x);}r.append(li);}
 return r;
}

/* ---- Quai : une action principale, le retour au même endroit ---- */
let actionPrincipale=()=>{};
function quai(texte,action,{actif=true,passe=false}={}){actionPrincipale=action;valider.textContent=texte;valider.disabled=!actif;passer.hidden=!passe;}
valider.addEventListener("click",()=>actionPrincipale());
function dire(ton,titre,texte,extra){
 retour.replaceChildren();retour.dataset.ton=ton;delete retour.dataset.mission;retour.hidden=false;
 const nox=el("img","nox");nox.src="../nox/nox-v35.webp";nox.alt="";nox.width=56;nox.height=56;
 const mots=el("div");mots.append(el("strong","",titre),el("p","",texte));if(extra)mots.append(extra);if(ton==="faux"){const b=boutonAutrement();if(b)mots.append(b);}
 retour.append(nox,mots);
}
// Après une erreur : une autre représentation de la notion, jamais la solution.
let gouts=lireGouts(stockage),fenetre=null;
function boutonAutrement(){
 const s=courante(),x=s&&explicationsPour({lecon:seance||projet||mission?null:id,scene:s.id,notion:mission?s.notion:seance?s.competence:projet?notionsProjet[id][s.id]?.[0]:null,type:s.type,gouts});if(!x)return null;
 const b=bouton("Expliquer autrement","discret autrement-lien",()=>{
  if(!seance&&!etat.aides.includes(s.id)){etat.aides.push(s.id);sauver();}
  fenetre=ouvrirAutrement(x,{outils:{el,bouton,selon,blocCode,visuel,monterTrace,pagePreview,deroule,grille},langage,surClair:f=>{gouts=noterGout(stockage,gouts,f);},surFin:()=>{fenetre=null;if(b.isConnected)b.focus({preventScroll:true});}});
 });return b;
}
function taire(){retour.hidden=true;retour.replaceChildren();}
// Après une mission : la suivante de la même leçon, puis la liste.
function apresMission(){const l=missionsDe(id,langage).missions,n=natives[l[l.indexOf(mission+"-"+langage)+1]];return n?["Mission suivante","?m="+id+"&x="+n.base]:["Revenir à mes missions","?m="+id];}
function suite(){if(mission){location.href=apresMission()[1];return;}avancer(etat);sauver();rendre(true);}
let abandonner=()=>{};
passer.addEventListener("click",()=>{if(epreuve){abandonner();return;}if(mission){location.href="?m="+id;return;}const s=courante();if(!etat.passes.includes(s.id))etat.passes.push(s.id);suite();});
let dernierCode="";
function consigner(s,reussi,ecart=[]){if(mission){const assisted=etat.aides.includes(s.id);journal.then(([{observe},{observedKind}])=>{if(!observe(stockage,s.id,{kind:"test",passed:reussi,assisted,observation:observedKind(...ecart)}))throw Error();}).catch(()=>{retour.querySelector("p")?.append(" Ton résultat n’a pas pu être gardé sur cet appareil.");});if(!reussi&&!assisted)etat.aides.push(s.id);return false;}if(seance)return seance.noter(etat.position,reussi);noter(etat,s,reussi);return false;}
function deroule(pas){const l=el("ol","deroule");for(const p of pas)l.append(el("li","",p));return l;}
function corriger(s,valeur){const juste=String(valeur).trim()===s.reponse;juger(s,juste,juste?"":[s.pourquoi(valeur),"La réponse est "+s.reponse+"."].filter(Boolean).join(" "));}
function juger(s,reussi,texte){
 const variante=consigner(s,reussi),reviendra=!reussi&&!seance&&etat.file.slice(etat.position+1).includes(s.id);if(projet&&reussi)etat.codes[s.id]=dernierCode;sauver();
 const serie=reussi&&seance&&seance.enchaine>2?" "+seance.enchaine+" d’affilée !":"";
 dire(reussi?"juste":"faux",reussi?(mission?"Mission réussie !":"C’est ça.")+serie:"Pas encore.",texte+(reviendra?" Cette question reviendra à la fin.":variante?" Tu en auras une autre du même genre à la fin.":""),!reussi&&s.pas?.length?deroule(s.pas):null);
 if(mission&&reussi)retour.dataset.mission="reussie";quai(mission?apresMission()[0]:"Continuer",suite);valider.focus({preventScroll:true});
 // Sur un petit écran, le retour ne doit pas cacher les réponses qu'il commente.
 const g=scene.querySelector(".choix:has([data-verdict])");if(g)scene.scrollTop+=Math.max(0,g.getBoundingClientRect().bottom+12-scene.getBoundingClientRect().bottom);
}
const brouillons=new Map();
function garderBrouillon(s,zone){if(mission){const garde=lireBrouillons(stockage)[s.id];if(garde?.trim()){zone.champ.value=garde;zone.champ.rows=Math.min(12,Math.max(zone.champ.rows,garde.split("\n").length));}zone.champ.addEventListener("input",()=>ecrireBrouillon(stockage,s.id,zone.champ.value));return;}if(projet){if(s.id in etat.brouillons)zone.champ.value=etat.brouillons[s.id];zone.champ.addEventListener("input",()=>{etat.brouillons[s.id]=zone.champ.value;sauver();});return;}const cle=s.id+":"+langage;if(brouillons.has(cle))zone.champ.value=brouillons.get(cle);zone.champ.addEventListener("input",()=>brouillons.set(cle,zone.champ.value));}
const habiller=s=>s?.selon?{...s,...s.selon(etat.codes,langage)}:s;
const courante=()=>seance?seance.question(etat.position):mission?sceneMission(mission+"-"+langage):habiller(lecon.scenes.find(s=>s.id===etat.file[etat.position]));

/* ---- Scènes ---- */
const types={
 choix(s,corps){
  let choisi=-1;if(s.code)corps.append(blocCode(s.code(langage)));
  const g=el("div","choix");if(s.choix.some(t=>/[<>;]/.test(t)))g.classList.add("en-code");g.setAttribute("role","group");g.setAttribute("aria-label","Réponses");
  for(const [i,t] of s.choix.entries()){const b=bouton(t,"reponse",()=>{choisi=i;for(const x of g.children)x.setAttribute("aria-pressed",String(x===b));valider.disabled=false;});b.setAttribute("aria-pressed","false");g.append(b);}
  corps.append(g);
  quai("Vérifier",()=>{for(const [i,b] of [...g.children].entries()){b.disabled=true;if(i===s.bonne)b.dataset.verdict="juste";else if(i===choisi)b.dataset.verdict="faux";}if(s.pourquoi){corriger(s,s.choix[choisi]);return;}juger(s,choisi===s.bonne,selon(choisi===s.bonne?s.juste:s.faux));},{actif:false,passe:true});
 },
 // Retrouver la réponse sans proposition. Le pavé évite d’ouvrir le clavier du téléphone.
 saisie(s,corps){
  corps.append(blocCode(s.code(langage)));
  const zone=el("div","saisie"),champ=el("input");champ.inputMode="none";champ.autocomplete="off";champ.maxLength=5;champ.setAttribute("aria-label","Ta réponse, un nombre");champ.placeholder="?";
  const pret=()=>{champ.value=champ.value.replace(/[^\d-]/g,"");valider.disabled=!/^-?\d+$/.test(champ.value);};champ.addEventListener("input",pret);
  const pave=el("div","pave");pave.setAttribute("role","group");pave.setAttribute("aria-label","Pavé numérique");
  for(const t of ["1","2","3","4","5","6","7","8","9","0","−","⌫"]){const b=bouton(t,"touche",()=>{if(t==="⌫")champ.value=champ.value.slice(0,-1);else if(t==="−")champ.value=champ.value.startsWith("-")?champ.value.slice(1):"-"+champ.value;else if(champ.value.length<5)champ.value+=t;pret();});if(t==="⌫")b.setAttribute("aria-label","Effacer");if(t==="−")b.setAttribute("aria-label","Signe moins");pave.append(b);}
  zone.append(champ,pave);corps.append(zone);
  quai("Vérifier",()=>{champ.disabled=true;for(const b of pave.children)b.disabled=true;zone.dataset.verdict=champ.value===s.reponse?"juste":"faux";corriger(s,champ.value);},{actif:false,passe:true});
 },
 // Écrire du code au doigt : on assemble des morceaux, puis le vrai moteur juge.
 construire(s,corps){
  const ecrit=t=>ecriture(langage,t),pose=[],[avant,apres]=utile(s.assemble(langage,s.cas[0],"\u0000")).split("\u0000"),bloc=el("pre","code-trous assemblage"),reserve=el("div","reserve"),ecran=el("pre","ecran");ecran.hidden=true;ecran.setAttribute("role","status");reserve.setAttribute("role","group");reserve.setAttribute("aria-label","Morceaux de code");
  function dessiner(){
   bloc.replaceChildren();if(!s.nu)colorer(bloc,avant);
   const ligne=el("span","ligne-construite");ligne.setAttribute("role","group");ligne.setAttribute("aria-label","Ta ligne");
   for(const [rang,i] of pose.entries()){const b=bouton(ecrit(s.jetons[i]),"trou",()=>{pose.splice(rang,1);pret();});b.dataset.plein="true";b.setAttribute("aria-label","Retirer "+ecrit(s.jetons[i]));ligne.append(b);}
   if(!pose.length)ligne.append(el("span","attente","touche les morceaux"));bloc.append(ligne);if(!s.nu)colorer(bloc,apres);
   for(const [i,b] of [...reserve.children].entries())b.disabled=pose.includes(i);
  }
  const pret=()=>{taire();ecran.hidden=true;dessiner();quai("Tester mon code",tester,{actif:pose.length>1,passe:true});};
  for(const [i,t] of s.jetons.entries())reserve.append(bouton(ecrit(t),"ligne-libre",()=>{pose.push(i);pret();}));
  async function tester(){
   const code=pose.map(i=>s.jetons[i]).join(" "),r=await tourner(s.cas.map(v=>s.assemble(langage,v,code)),ecran,tester);if(!r)return;ecran.hidden=false;
   conclure(s,r,ecran,tester,()=>s.juste,(v,x)=>(x.ok||/syntax|expected|parse|unexpected/i.test(x.erreur)?"":expliquerErreur(x.erreur)+" ")+s.faux);
   if(valider.textContent==="Continuer")for(const b of bloc.querySelectorAll("button"))b.disabled=true;
  }
  corps.append(bloc,reserve,ecran);pret();
 },
 case(s,corps){
  // Une seule case, ou toutes celles qui conviennent.
  const bonnes=s.bonnes||[s.bonne],choisies=new Set(),r=rangee(s.valeurs,s.nom||"dons");r.classList.add("tactile");
  for(const [i,li] of [...r.children].entries()){const b=bouton("","",()=>{if(s.bonnes&&choisies.has(i))choisies.delete(i);else{if(!s.bonnes)choisies.clear();choisies.add(i);}for(const [k,x] of [...r.children].entries())x.firstChild.setAttribute("aria-pressed",String(choisies.has(k)));valider.disabled=!choisies.size;});b.setAttribute("aria-label",(s.bonnes?"Case "+(i+1)+" sur "+s.valeurs.length+", contenant ":"Case contenant ")+s.valeurs[i]);b.setAttribute("aria-pressed","false");b.append(el("strong","",String(s.valeurs[i])));li.replaceChildren(b,el("small","","?"));}
  corps.append(r);
  quai("Vérifier",()=>{for(const [i,li] of [...r.children].entries()){li.firstChild.disabled=true;li.lastChild.textContent=String(i);if(bonnes.includes(i))li.dataset.verdict="juste";else if(choisies.has(i))li.dataset.verdict="faux";}const ok=choisies.size===bonnes.length&&bonnes.every(i=>choisies.has(i));juger(s,ok,ok?s.juste:s.faux);},{actif:false,passe:true});
 },
 bug(s,corps){
  let choisie=null;const c=blocCode(s.code(langage),(l,b)=>{choisie=l;for(const x of c.querySelectorAll("button"))x.setAttribute("aria-pressed",String(x===b));valider.disabled=false;});c.classList.add("tactile");corps.append(c);
  const cle=s.cle||"bug";
  quai("Vérifier",()=>{const ok=choisie.cle===cle;for(const li of c.children){li.firstChild.disabled=true;if(li.dataset.cle===cle)li.dataset.verdict="juste";else if(li.firstChild.getAttribute("aria-pressed")==="true")li.dataset.verdict="faux";}juger(s,ok,ok?selon(s.juste):selon(s.faux));},{actif:false,passe:true});
 },
 expliquer(s,corps){
  let f=0;
  corps.append(visuel(s));
  const nom=el("h2","facon"),p=el("p","explication"),autre=bouton("Expliquer autrement","discret",()=>{f=(f+1)%s.facons.length;montrer();});p.setAttribute("aria-live","polite");
  function montrer(){nom.textContent=s.facons[f][0];p.textContent=selon(s.facons[f][1]);}
  montrer();corps.append(nom,p,autre);quai("J’ai compris",suite);
 },
 // Changer une liste ou une fiche par des actions, chacune montrée avec sa vraie ligne de code.
 atelier(s,corps){
  let etatActuel=s.depart,coups=[];const montrer=v=>Array.isArray(v)?rangee(v,s.nom):fiche(v),zone=el("div","atelier"),ici=el("div"),but=el("div"),actions=el("div","choix actions"),note=el("p","trace-note","Aucune action pour l’instant.");note.setAttribute("role","status");
  but.append(el("small","","But"),montrer(s.but));
  const recommencer=bouton("Recommencer","discret",()=>{etatActuel=s.depart;coups=[];note.textContent="Retour au départ.";dessiner();});
  function dessiner(){const v=montrer(etatActuel);if(!v.children.length)v.append(el("li","vide-liste","liste vide"));ici.replaceChildren(el("small","","Maintenant"),v);recommencer.disabled=!coups.length;}
  for(const a of s.actions){const b=bouton("","reponse",()=>{
   if(Array.isArray(etatActuel)&&etatActuel.length>=6&&a.faire(etatActuel).length>etatActuel.length){note.textContent="La liste est déjà longue. Retire une valeur, ou recommence.";return;}
   etatActuel=a.faire(etatActuel);coups.push(a);note.textContent=coups.length+" action"+(coups.length>1?"s":"")+". Dernière ligne : "+selon(a.code);dessiner();
   if(JSON.stringify(etatActuel)===JSON.stringify(s.but)){for(const x of actions.children)x.disabled=true;recommencer.hidden=true;dire("info","Le but est atteint.",s.fin);quai("Continuer",suite);valider.focus({preventScroll:true});scene.scrollTop=0;}
  });b.append(el("span","",a.nom),el("code","",selon(a.code)));actions.append(b);}
  zone.append(ici,but);corps.append(zone,note,actions,recommencer);dessiner();quai("Continuer",suite,{actif:false,passe:true});
 },
 cagnotte(s,corps){
  let total=0,reste=s.valeurs.length;const jeu=el("div","cagnotte"),r=el("div","jetons"),pot=el("output","pot","0 €"),fait=el("p","trace-note","La cagnotte est vide : 0 €.");fait.setAttribute("role","status");
  for(const v of s.valeurs){const b=bouton(v+" €","jeton",()=>{const avant=total;total+=v;reste--;b.disabled=true;pot.textContent=total+" €";pot.classList.remove("bouge");void pot.offsetWidth;pot.classList.add("bouge");fait.textContent=`${avant} + ${v} = ${total}`;if(!reste){dire("info","Tu viens de faire une boucle.",s.fin);quai("Continuer",suite);valider.focus({preventScroll:true});}});r.append(b);}
  jeu.append(r,pot);corps.append(jeu,fait);quai("Continuer",suite,{actif:false,passe:true});
 },
 tri(s,corps){
  const choisis=s.valeurs.map(()=>null),liste=el("ul","tri");
  for(const [i,v] of s.valeurs.entries()){
   const li=el("li"),g=el("div","portes");g.setAttribute("role","group");g.setAttribute("aria-label",v+s.unite);
   for(const [p,nom] of s.portes.entries()){const b=bouton(nom,"reponse",()=>{choisis[i]=p===0;for(const x of g.children)x.setAttribute("aria-pressed",String(x===b));valider.disabled=choisis.includes(null);});b.setAttribute("aria-pressed","false");g.append(b);}
   li.append(el("strong","",v+s.unite),g);liste.append(li);
  }
  corps.append(liste);
  quai("Vérifier",()=>{let ok=true;for(const [i,li] of [...liste.children].entries()){const bon=s.vrai(s.valeurs[i]);if(choisis[i]!==bon)ok=false;for(const [p,b] of [...li.lastChild.children].entries()){b.disabled=true;if((p===0)===bon)b.dataset.verdict="juste";else if((p===0)===choisis[i])b.dataset.verdict="faux";}}juger(s,ok,ok?s.juste:s.faux);},{actif:false,passe:true});
 },
 lignes(s,corps){
  if(s.code)corps.append(blocCode(s.code(langage)));
  const choisies=new Set(),liste=el("ul","lignes-table"),entete=el("div","entete-table");entete.setAttribute("aria-hidden","true");for(const c of colonnes)entete.append(el("span","",c));
  for(const [i,l] of s.lignes.entries()){const li=el("li"),b=bouton("","",()=>{const mis=!choisies.has(i);if(mis)choisies.add(i);else choisies.delete(i);b.setAttribute("aria-pressed",String(mis));valider.disabled=!choisies.size;});b.setAttribute("aria-pressed","false");b.setAttribute("aria-label",l[0]+", quantité "+l[1]);b.append(el("span","",l[0]),el("span","",String(l[1])));li.append(b);liste.append(li);}
  corps.append(entete,liste);
  quai("Vérifier",()=>{let ok=true;for(const [i,li] of [...liste.children].entries()){const bon=s.vrai(s.lignes[i]);li.firstChild.disabled=true;if(bon!==choisies.has(i))ok=false;if(bon)li.dataset.verdict="juste";else if(choisies.has(i))li.dataset.verdict="faux";}juger(s,ok,ok?s.juste:s.faux);},{actif:false,passe:true});
 },
 plan(s,corps){
  const l=el("ol","plan");for(const t of s.etapes)l.append(el("li","",t));corps.append(l);
  quai("C’est parti",()=>{etat.langue=langage;suite();});
 },
 // Une règle du jeu : vérifiée par le vrai moteur, puis jouée tout de suite.
 regle(s,corps){
  const zone=editeur("",s.symboles),ecran=el("pre","ecran"),terrain=el("div","terrain"),vue=el("div","deux atelier-jeu"),gauche=el("div","pile"),rang=lecon.scenes.findIndex(x=>x.id===s.id),avant=rang>1?codeJeu(etat.codes,lecon.scenes[rang-1].id):"";
  ecran.hidden=true;ecran.setAttribute("role","status");garderBrouillon(s,zone);zone.champ.placeholder="Écris ici";
  if(avant)gauche.append(dejaEcrit("Ton jeu jusqu’ici",avant));
  gauche.append(zone.bloc,...aides(s),ecran);vue.append(gauche,terrain);corps.append(vue);if(avant)monterJeu(terrain,avant);else terrain.hidden=true;
  async function tester(){
   const code=zone.champ.value,tout=avant?avant+"\n\n"+code:code,r=await tourner([tout+"\n;"+s.essais.map(e=>"console.log(JSON.stringify("+e+")??\"undefined\");").join("")],ecran,tester);if(!r)return;ecran.hidden=false;const x=r.resultats[0];
   if(horsPortee(x)){ecran.textContent=x.erreur;dire("info","Programme non lancé.",expliquerErreur(x.erreur));quai("Essayer à nouveau",tester,{passe:true});return;}
   if(!x.ok){ecran.textContent=x.erreur;consigner(s,false);sauver();dire("faux","Le moteur s’est arrêté.",expliquerErreur(x.erreur));quai("Essayer à nouveau",tester,{passe:true});return;}
   const lus=x.sortie.split("\n").slice(-s.essais.length),valeurs=lus.map(v=>{try{return JSON.parse(v);}catch{return null;}}).map(v=>typeof v==="number"?v:null),souci=s.juge(valeurs);
   ecran.replaceChildren();for(const [i,e] of s.essais.entries()){const bon=!souci||Boolean(s.prevus&&valeurs[i]===s.prevus[i]),p=el("span","cas",(s.prevus||!souci?bon?"✓ ":"✗ ":"")+e+" → "+lus[i]+(s.prevus&&!bon?"   attendu : "+s.prevus[i]:""));p.dataset.verdict=bon?"juste":"faux";ecran.append(p);}
   if(souci){consigner(s,false);sauver();dire("faux","Presque. Regarde l’écart.",souci);quai("Essayer à nouveau",tester,{passe:true});return;}
   dernierCode=code;juger(s,true,s.bravo);monterJeu(terrain,tout);vue.dataset.joue="true";scene.scrollTop=0;
  }
  const pret=()=>{taire();delete vue.dataset.joue;quai("Essayer ma règle",tester,{actif:Boolean(zone.champ.value.trim()),passe:true});};zone.champ.addEventListener("input",pret);pret();
 },
 libre(s,corps){
  const zone=editeur(s.depart,s.symboles),ecran=el("pre","ecran"),terrain=el("div","terrain"),vue=el("div","deux atelier-jeu"),gauche=el("div","pile");ecran.hidden=true;ecran.setAttribute("role","status");garderBrouillon(s,zone);
  gauche.append(zone.bloc,bouton("Revenir à mes règles de départ","discret",()=>{zone.champ.value=s.depart;zone.champ.dispatchEvent(new Event("input"));}),ecran);vue.append(terrain,gauche);corps.append(vue);monterJeu(terrain,zone.champ.value);
  async function essayer(){
   const r=await tourner([zone.champ.value],ecran,essayer);if(!r)return;const x=r.resultats[0];ecran.hidden=x.ok;
   if(horsPortee(x)){ecran.textContent=x.erreur;dire("info","Programme non lancé.",expliquerErreur(x.erreur));quai("Essayer à nouveau",essayer);return;}
   if(!x.ok){ecran.textContent=x.erreur;dire("faux","Le moteur s’est arrêté.",expliquerErreur(x.erreur));quai("Essayer à nouveau",essayer);return;}
   monterJeu(terrain,zone.champ.value);scene.scrollTop=0;dire("juste","Ton jeu est à jour.","Lance une partie pour sentir la différence.");quai("Terminer le projet",suite);
  }
  zone.champ.addEventListener("input",()=>{taire();quai("Essayer mes changements",essayer);});quai("Terminer le projet",suite);
 },
 vitrine(s,corps){
  const apercu=pagePreview();apercu.hote.classList.add("grand");corps.append(apercu.hote);apercu.montrer(s);
  corps.append(bouton("Télécharger ma page","discret",()=>{const u=URL.createObjectURL(new Blob([pageComplete(s.html,s.css)],{type:"text/html"})),a=el("a");a.href=u;a.download="ma-page.html";a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);dire("juste","Ta page est téléchargée.","Cherche ma-page.html dans tes téléchargements. Elle s’ouvre dans n’importe quel navigateur.");}));
  if(etat.termine)corps.append(bouton("Modifier ma page","discret",()=>{etat.position=1;sauver();rendre(true);}));
  quai("Terminer le projet",suite);
 },
 essai:(s,corps)=>atelierPage(s,corps,false),
 page:(s,corps)=>atelierPage(s,corps,true),
 assembler:(s,corps)=>atelierPage(s,corps,true),
 regler(s,corps){
  const valeurs=[...s.valeurs],apercu=pagePreview(),reglages=el("div","reglages"),code=el("div"),note=el("p","trace-note","Appuie sur + ou − pour changer une valeur.");note.setAttribute("role","status");
  const dessiner=(i=-1)=>{const lignes=s.code(valeurs),l=blocCode(lignes);if(i>=0)for(const li of l.children)if(li.dataset.cle===String(i))li.dataset.actif="true";code.replaceChildren(l);apercu.montrer({html:s.html,css:lignes.map(x=>x.texte).join("\n")});};
  for(const [i,t] of s.etiquettes.entries()){
   const [min,max,pas]=s.bornes[i],g=el("div","reglage"),sortie=el("output","",String(valeurs[i]));g.setAttribute("role","group");g.setAttribute("aria-label",t);
   const changer=d=>{valeurs[i]=Math.max(min,Math.min(max,valeurs[i]+d));sortie.textContent=String(valeurs[i]);note.textContent=s.notes[i];dessiner(i);quai("Continuer",suite);};
   const moins=bouton("−","rond",()=>changer(-pas)),plus=bouton("+","rond",()=>changer(pas));moins.setAttribute("aria-label","Diminuer "+t);plus.setAttribute("aria-label","Augmenter "+t);g.append(el("small","",t),moins,sortie,plus);reglages.append(g);
  }
  const vue=el("div","trace-vue");vue.append(code,apercu.hote);corps.append(vue,note,reglages);dessiner();quai("Continuer",suite,{actif:false,passe:true});
 },
 tantque(s,corps){
  let argent=s.depart,semaines=0;const vue=el("div","boites"),question=el("p","question"),g=el("div","choix"),note=el("p","trace-note","À toi de décider.");note.setAttribute("role","status");
  const dessiner=(change=false)=>{const a=boite("argent",argent+" €"),b=boite("semaines",semaines);if(change)a.dataset.change=b.dataset.change="true";vue.replaceChildren(a,b);question.textContent="As-tu moins de "+s.but+" € ?";};
  const oui=bouton("Oui, j’attends encore","reponse",()=>{if(argent>=s.but){note.textContent=argent+" € suffisent déjà : la réponse est non.";return;}const avant=argent;argent+=s.ajout;semaines++;note.textContent=avant+" + "+s.ajout+" = "+argent+" €. On repose la question.";dessiner(true);});
  const non=bouton("Non, j’achète","reponse",()=>{if(argent<s.but){note.textContent="Avec "+argent+" €, il en manque encore. Tu as bien moins de "+s.but+" €.";return;}oui.disabled=non.disabled=true;note.textContent="Tu as attendu "+semaines+" semaines.";dire("info","Tu viens de faire une boucle « tant que ».",s.fin);quai("Continuer",suite);valider.focus({preventScroll:true});});
  g.append(oui,non);corps.append(vue,question,g,note);dessiner();quai("Continuer",suite,{actif:false,passe:true});
 },
 machine(s,corps){
  const essais=new Set(),g=el("div","jetons"),schema=el("div"),liste=el("ul","essais"),consigne=el("p","trace-note","La machine attend un nombre.");consigne.setAttribute("role","status");liste.setAttribute("aria-label","Résultats obtenus");schema.append(schemaMachine("?","machine","?"));
  for(const n of s.entrees)g.append(bouton(String(n),"jeton",()=>{const r=s.regle(n);schema.replaceChildren(schemaMachine(n,"machine",r));if(!essais.has(n)){essais.add(n);liste.append(el("li","",n+" → "+r));}
   const reste=3-essais.size;consigne.textContent=n+" entre, "+r+" sort."+(reste>0?" Essaie encore "+reste+" nombre"+(reste>1?"s":"")+".":" Vois-tu la règle ?");if(essais.size===3){dire("info","Toujours la même règle.",s.fin);quai("Continuer",suite);}}));
  corps.append(g,schema,consigne,liste);quai("Continuer",suite,{actif:false,passe:true});
 },
 // L’élève joue l’ordinateur : à chaque ligne, il décide d’entrer, de suivre ou de revenir.
 empiler(s,corps){
  const etapes=s.etapes(langage),sorties=[],vue=el("div","trace-vue suivi"),gauche=el("div"),droite=el("div","memoire"),note=el("p","trace-note","À toi de décider."),g=el("div","choix actions trois"),pied=el("div","pied-pile");droite.style.setProperty("--cadres",Math.max(...etapes.map(e=>e.pile.length)));let n=0,fini=false;note.setAttribute("role","status");
  const dessiner=()=>{const liste=blocCode(s.code(langage));if(!fini)for(const li of liste.children)if(li.dataset.cle===etapes[n].cle){li.dataset.actif="true";li.setAttribute("aria-current","step");}
   const e=el("p","ecran",sorties.join("\n"));e.hidden=!sorties.length;e.setAttribute("aria-label","Affiché : "+sorties.join(", "));ligneActive(gauche,liste);droite.replaceChildren(fini?el("p","pile-vide","Pile vide"):montrerPile(etapes[n].pile),e);};
  for(const [geste,nom] of s.gestes)g.append(bouton(nom,"reponse",()=>{const e=etapes[n];if(geste!==e.geste){note.textContent=e.aide;return;}
   if(e.sortie)sorties.push(e.sortie);note.textContent=e.fait;if(n===etapes.length-1){fini=true;for(const b of g.children)b.disabled=true;dire("info","Tu as déroulé tout le programme.",s.fin);quai("Continuer",suite);valider.focus({preventScroll:true});}else n++;dessiner();montrerLigne(vue);}));
  vue.append(gauche,droite);pied.append(note,g);corps.append(vue,pied);dessiner();quai("Continuer",suite,{actif:false,passe:true});
 },
 // Deux noms pour les mêmes cases, et une copie à côté.
 partage(s,corps){
  let t=[...s.depart],copie=[...s.depart];const vue=el("div","partage"),note=el("p","trace-note","Aucune ligne lancée pour l’instant.");note.setAttribute("role","status");const g=el("div","choix actions courtes");
  const dessiner=touche=>{vue.replaceChildren();for(const [nom,v,fleches] of [["t",t,{p:0}],["copie",copie,{}]]){const r=rangee(v,nom,fleches);if(touche&&touche.sur===nom)r.children[touche.case].dataset.lue="true";const b=el("div");b.append(el("small","",nom),r);vue.append(b);}};
  const recommencer=bouton("Recommencer","discret",()=>{t=[...s.depart];copie=[...s.depart];note.textContent="Retour au départ.";dessiner();});
  for(const a of s.actions){const b=bouton("","reponse",()=>{(a.sur==="t"?t:copie)[a.case]=a.valeur;dessiner(a);
   note.textContent=a.sur==="copie"?"copie a changé. t n’a pas bougé : ce ne sont pas les mêmes cases.":a.code.startsWith("p")?"On a écrit par p, et c’est t qui a changé.":"t a changé. p vise les mêmes cases, il verrait le même changement.";
   if(t.every((v,k)=>v===s.but[k])){for(const x of g.children)x.disabled=true;recommencer.disabled=true;dire("info","But atteint.",s.fin);quai("Continuer",suite);valider.focus({preventScroll:true});}});b.append(el("code","",a.code));g.append(b);}
  corps.append(vue,note,g,recommencer);dessiner();quai("Continuer",suite,{actif:false,passe:true});
 },
 trace(s,corps){monterTrace(s,corps,(fini,avancer)=>fini?quai("Continuer",suite):quai("Avancer d’une ligne",avancer,{passe:true}));},
 ordre(s,corps){
  const lignes=s.code(langage).filter(l=>s.cles.includes(l.cle)),bon=s.cles.map(k=>lignes.find(l=>l.cle===k)),retrait=l=>l.texte.search(/\S/),marge=Math.min(...bon.map(retrait));
  const melange=[...bon.keys()].sort((a,b)=>((a*7+3)%bon.length)-((b*7+3)%bon.length));if(melange.every((v,i)=>v===i))melange.reverse();
  const place=[],zone=el("ol","zone"),reserve=el("div","reserve");zone.setAttribute("aria-label","Ton programme");reserve.setAttribute("aria-label","Lignes à placer");reserve.setAttribute("role","group");
  // Toucher suffit ; glisser une ligne vers le programme fait la même chose.
  function glisser(b,i){let depart=null;b.addEventListener("pointerdown",e=>{depart=[e.clientX,e.clientY];b.setPointerCapture(e.pointerId);});b.addEventListener("pointermove",e=>{if(depart&&Math.hypot(e.clientX-depart[0],e.clientY-depart[1])>8){b.dataset.glisse="true";b.style.transform=`translate(${e.clientX-depart[0]}px,${e.clientY-depart[1]}px)`;}});
   const fin=e=>{const bouge=b.dataset.glisse;depart=null;delete b.dataset.glisse;b.style.transform="";if(bouge&&e.type==="pointerup"){const z=zone.getBoundingClientRect();if(e.clientY<z.bottom+20&&e.clientY>z.top-20){const rang=[...zone.children].filter(x=>x.dataset.rang!==undefined&&x.getBoundingClientRect().top+x.offsetHeight/2<e.clientY).length;place.splice(rang,0,i);b.dataset.ignore="true";dessiner();}else b.dataset.ignore="true";}};
   b.addEventListener("pointerup",fin);b.addEventListener("pointercancel",fin);b.addEventListener("click",()=>{if(b.dataset.ignore){delete b.dataset.ignore;return;}place.push(i);dessiner(true);});}
  const etiquette=t=>t.replace(/\s*\{$/," {").trim();
  function dessiner(focus=false){
   zone.replaceChildren();reserve.replaceChildren();
   for(const [rang,i] of place.entries()){const li=el("li");li.dataset.rang=rang;const b=bouton("","ligne-posee",()=>{place.splice(rang,1);dessiner();});colorer(b,etiquette(bon[i].texte));b.setAttribute("aria-label","Retirer : "+etiquette(bon[i].texte));if(retrait(bon[i])>marge)b.classList.add("decalee");li.append(b);zone.append(li);}
   for(let k=place.length;k<bon.length;k++)zone.append(el("li","vide",k===place.length?"Touche la ligne suivante":""));
   for(const i of melange)if(!place.includes(i)){const b=el("button","ligne-libre");b.type="button";colorer(b,etiquette(bon[i].texte));glisser(b,i);reserve.append(b);}
   valider.disabled=place.length!==bon.length;if(focus)(reserve.firstElementChild||valider).focus({preventScroll:true});
  }
  corps.append(zone,reserve);
  quai("Vérifier",()=>{const rangs=ordreJuste(s,place.map(i=>bon[i].cle)),ok=rangs.every(Boolean);for(const [rang,li] of [...zone.children].entries()){li.firstChild.disabled=true;li.dataset.verdict=rangs[rang]?"juste":"faux";}juger(s,ok,ok?s.juste:s.faux);},{actif:false,passe:true});dessiner();
 },
 executer(s,corps){
  const zone=editeur(s.code(langage).map(l=>l.texte).join("\n"),s.symboles||["=","+","<",">","(",")",";"]),ecran=el("pre","ecran","Ton programme n’a pas encore tourné.");ecran.setAttribute("role","status");let lance=false;garderBrouillon(s,zone);
  const deux=el("div","deux");deux.append(zone.bloc,ecran);corps.append(deux);
  const lancer=async()=>{
   const source=zone.champ.value,r=await tourner([(s.avant||"")+source],ecran,lancer);if(!r)return;const x=r.resultats[0];lance=true;
   ecran.textContent=x.ok?(x.sortie||"(rien ne s’est affiché)"):x.erreur;ecran.dataset.ton=x.ok?"juste":"faux";
   // Un résultat de plusieurs lignes se lit à l’écran, pas dans une phrase : on l’amène sous les yeux.
   const long=x.ok&&x.sortie.split("\n").length>3;
   if(horsPortee(x))dire("info","Programme non lancé.",expliquerErreur(x.erreur));
   else if(!x.ok)dire("faux","Le moteur s’est arrêté.",expliquerErreur(x.erreur));
   else if(x.sortie===s.attendu)dire("juste",long?"Ton programme a tout affiché.":"Le vrai moteur dit "+enPhrase(x.sortie)+".",""+(s.bravo||"Ta prévision et l’exécution sont d’accord."));
   else dire("info",long?"Ton programme a affiché un nouveau résultat.":"Le vrai moteur dit "+(enPhrase(x.sortie)||"rien")+".","Tu as changé le programme, donc le résultat change. Est-ce celui que tu avais prévu ?");
   quai("Continuer",suite);if(long)scene.scrollTop+=ecran.getBoundingClientRect().top-scene.getBoundingClientRect().top-12;
  };
  const relancer=()=>{taire();quai("Lancer le programme",lancer,{passe:!lance});};zone.champ.addEventListener("input",relancer);relancer();
 },
 completer(s,corps){
  const jetons=selon(s.jetons),pose=[null,null],bloc=el("pre","code-trous"),reserve=el("div","reserve"),ecran=el("pre","ecran");ecran.hidden=true;ecran.setAttribute("role","status");let actif=0;
  reserve.setAttribute("role","group");reserve.setAttribute("aria-label","Morceaux de code");
  function dessiner(){
   bloc.replaceChildren();for(const p of s.gabarit[langage]){if(typeof p==="string"){colorer(bloc,p);continue;}const b=bouton(pose[p]===null?"trou "+(p+1):jetons[pose[p]],"trou",()=>{pose[p]=null;actif=p;dessiner();});b.dataset.plein=String(pose[p]!==null);b.setAttribute("aria-pressed",String(actif===p));b.setAttribute("aria-label",pose[p]===null?"Trou "+(p+1)+", vide":"Trou "+(p+1)+" : "+jetons[pose[p]]+". Toucher pour vider");bloc.append(b);}
   valider.disabled=pose.includes(null);
  }
  for(const [i,t] of jetons.entries())reserve.append(bouton(t,"ligne-libre",()=>{pose[actif]=i;const vide=pose.indexOf(null);if(vide>=0)actif=vide;taire();quai("Tester avec le vrai moteur",tester,{passe:true});dessiner();}));
  async function tester(){
   const corpsCode=s.gabarit[langage].map(p=>typeof p==="string"?p:jetons[pose[p]]).join(""),r=await tourner(s.cas.map(v=>s.assemble(langage,v,corpsCode)),ecran,tester);if(!r)return;ecran.hidden=false;
   conclure(s,r,ecran,tester,()=>s.juste,()=>s.faux);
  }
  corps.append(bloc,reserve,ecran);quai("Tester avec le vrai moteur",tester,{actif:false,passe:true});dessiner();
 },
 ecrire(s,corps){
  const [avant,apres]=s.assemble(langage,s.cas[0],"\u0000").split("\u0000"),zone=editeur(s.depart[langage],selon(s.symboles)),ecran=el("pre","ecran");ecran.hidden=true;ecran.setAttribute("role","status");
  const gabarit=el("div","gabarit"),fixe=t=>{const p=el("pre","fixe");colorer(p,t.replace(/^\n|\n$/g,""));return p;};
  garderBrouillon(s,zone);zone.champ.placeholder="Écris ici";// Seules les variables utiles à l’étape restent affichées ; les autres rejoignent le code replié. Une liste de fiches déjà vue se réduit à sa première fiche.
  const inutile=l=>{const m=l.match(/(\w+)(\[\d*\])? = /);return Boolean(m&&s.utiles&&!s.utiles.includes(m[1]));},lignes=(s.deja?avant.replace(s.deja+"\n",""):avant).split("\n"),visibles=lignes.filter(l=>!inutile(l)).join("\n"),fiches=s.deja?visibles.match(/^.* = \[\n\s*(\{.*\}),\n[\s\S]*?\n\];?/m)?.[0]:null,debut=fiches?visibles.replace(fiches,()=>fiches.replace(/\[\n\s*(\{.*?\}),\n[\s\S]*\n\]/,"[$1, …]")):visibles,replie=[...(fiches?[fiches]:[]),...lignes.filter(inutile),...(s.deja?[s.deja]:[])].join("\n");
  if(debut.trim()&&!s.nu)gabarit.append(fixe(debut));gabarit.append(zone.bloc);if(apres.trim())gabarit.append(fixe(apres));if(replie)corps.append(dejaEcrit(s.deja?"Ton programme jusqu’ici":"Le reste du programme",replie));
  const indice=bouton("Un indice","discret",()=>{if(!etat.aides.includes(s.id))etat.aides.push(s.id);sauver();texteIndice.hidden=false;indice.hidden=true;voirSolution.hidden=!s.exemple;}),texteIndice=el("p","indice",s.indice[langage]);texteIndice.hidden=true;texteIndice.setAttribute("role","status");
  const voirSolution=solution(s);corps.append(gabarit,indice,texteIndice,voirSolution,ecran);
  if(mission&&s.reparer)indice.after(bouton("Remettre le code de départ","discret",()=>{zone.champ.value=s.depart[langage];zone.champ.dispatchEvent(new Event("input",{bubbles:true}));}));
  async function tester(){
   if(s.exige&&!s.exige.ok(zone.champ.value)){dire("info","Il manque quelque chose.",s.exige.aide);return;}
   const r=await tourner(s.cas.map(v=>s.assemble(langage,v,zone.champ.value)),ecran,tester);if(!r)return;ecran.hidden=false;
   dernierCode=zone.champ.value;conclure(s,r,ecran,tester,()=>"Ton programme donne le bon résultat avec "+s.cas.length+" jeux de données différents. Il ne récite pas une réponse, il calcule.",(v,x)=>x.ok?diagnostic(s,v,x.sortie):expliquerErreur(x.erreur));
  }
  const pret=()=>{taire();quai("Tester mon programme",tester,{actif:Boolean(zone.champ.value.trim()),passe:true});};zone.champ.addEventListener("input",pret);pret();
 }
};
function conclure(s,r,ecran,tester,bon,mauvais){
 const attendus=s.cas.map(s.attendu),rate=r.resultats.findIndex((x,i)=>!x.ok||x.sortie!==attendus[i]);
 ecran.replaceChildren();for(const [i,x] of r.resultats.entries()){const p=el("span","cas",(x.ok&&x.sortie===attendus[i]?"✓ ":"✗ ")+(s.libelle?s.libelle(s.cas[i])+" → "+(x.sortie.includes("\n")?"\n":""):"Données "+s.cas[i].join(", ")+" → ")+(x.ok?(x.sortie||"rien"):x.erreur)+(x.ok&&x.sortie===attendus[i]?"":(attendus[i].includes("\n")?"\nattendu :\n":"   attendu : ")+attendus[i]));p.dataset.verdict=x.ok&&x.sortie===attendus[i]?"juste":"faux";ecran.append(p);}
 if(rate<0){juger(s,true,mission?"Juste sur les "+s.cas.length+" jeux de données"+(etat.aides.includes(s.id)?". Pour réussir «\u00a0"+competences[s.notion].nom+"\u00a0» sans aide, passe par l’entraînement.":", sans aide. Cela compte pour «\u00a0"+competences[s.notion].nom+"\u00a0»."):bon());return;}
 if(horsPortee(r.resultats[rate])){dire("info","Programme non lancé.",expliquerErreur(r.resultats[rate].erreur));quai("Tester à nouveau",tester,{passe:true});return;}
 // Lancer le programme fautif pour voir ce qu'il fait est une bonne idée, pas une erreur.
  if(mission&&s.reparer&&dernierCode.trim()===s.depart[langage].trim()){dire("info","Voilà le défaut.","Compare chaque résultat avec celui qui est attendu, puis corrige le programme.");quai("Tester à nouveau",tester,{passe:true});}
  else{consigner(s,false,r.resultats[rate].ok?[attendus[rate],r.resultats[rate].sortie]:[]);sauver();dire("faux","Presque. Regarde l’écart.",mauvais(s.cas[rate],r.resultats[rate]));quai("Tester à nouveau",tester,{passe:true});}
 // « Regarde l’écart » : le message ne doit pas le cacher sur un petit écran.
 {const z=scene.getBoundingClientRect(),e=ecran.getBoundingClientRect();if(e.top+48>z.bottom)scene.scrollTop+=e.top-z.top-12;}
}
// En C, l’enveloppe est toujours la même : on la cache pour laisser la place à la ligne à écrire. Elle est bien exécutée.
function utile(texte){if(langage!=="c")return texte;const l=texte.split("\n"),m=l.indexOf("int main(void) {");return [...l.slice(1,m).filter(x=>!x.startsWith("#include")),...l.slice(m+1,-2).map(x=>x.replace(/^ {2}/,""))].join("\n");}
const enPhrase=t=>t.split("\n").join(", ");
function grille(lignes,etat={active:-1,gardees:[],ecartees:[]}){
 const t=el("table","grille"),tete=el("tr"),corps=el("tbody"),h=el("thead");for(const c of colonnes){const th=el("th","",c);th.scope="col";tete.append(th);}h.append(tete);
 for(const [i,l] of lignes.entries()){const tr=el("tr");if(etat.gardees.includes(i))tr.dataset.etat="gardee";else if(etat.ecartees.includes(i))tr.dataset.etat="ecartee";if(i===etat.active)tr.dataset.active="true";for(const v of l)tr.append(el("td","",String(v)));corps.append(tr);}
 t.append(h,corps);return t;
}
// Page affichée sans aucun script : le cadre est lisible par la leçon, mais ne peut rien exécuter.
function pagePreview(){
 const hote=el("div","apercu");hote.append(el("small","","Ta page"));let cadrePage=null;
 return {hote,montrer:({html,css})=>new Promise(resolve=>{
  const f=el("iframe");f.setAttribute("sandbox","allow-same-origin");f.title="Aperçu de la page";f.tabIndex=-1;f.addEventListener("load",()=>{const c=f.contentDocument?.body;if(c)f.style.height=Math.max(110,Math.min(340,Math.ceil(c.getBoundingClientRect().height)+48))+"px";resolve(f);},{once:true});
  f.srcdoc=webDocument({"index.html":html,"style.css":"body{font-family:system-ui,sans-serif;margin:14px}\n"+css},"Aperçu");
  if(cadrePage)cadrePage.replaceWith(f);else hote.append(f);cadrePage=f;
 })};
}
// Dans un projet, l’indice ouvre ensuite une solution construite à partir du code déjà écrit.
function solution(s){const d=el("details","deja solution");d.hidden=true;if(!s.exemple)return d;const p=el("pre","fixe");colorer(p,s.exemple(etat.codes,langage));d.append(el("summary","","Voir une solution"),p);return d;}
function aides(s){const t=el("p","indice",s.indice),v=solution(s),b=bouton("Un indice","discret",()=>{if(!etat.aides.includes(s.id))etat.aides.push(s.id);sauver();t.hidden=false;v.hidden=false;b.hidden=true;});t.hidden=true;t.setAttribute("role","status");return [b,t,v];}
// Le code des étapes passées reste à portée, replié : l’éditeur doit être visible sans défiler.
function dejaEcrit(titre,code){const d=el("details","deja"),p=el("pre","fixe");colorer(p,code);d.append(el("summary","",titre),p);return d;}
function monterJeu(hote,code){const f=el("iframe");f.setAttribute("sandbox","allow-scripts");f.title="Ton jeu";f.srcdoc=jeuDocument(code);hote.hidden=false;hote.replaceChildren(f);}
// Des morceaux à toucher, vus de l'atelier comme un éditeur : une valeur, et un signal quand elle change.
function morceaux(s){
 const pose=[],bloc=el("div","pile"),code=el("pre","code-trous assemblage"),reserve=el("div","reserve");let surChange=()=>{};reserve.setAttribute("role","group");reserve.setAttribute("aria-label","Morceaux de code");
 const dessiner=()=>{const ligne=el("span","ligne-construite");ligne.setAttribute("role","group");ligne.setAttribute("aria-label","Ton code");
  for(const [rang,i] of pose.entries()){const b=bouton(s.jetons[i],"trou",()=>{pose.splice(rang,1);dessiner();surChange();(reserve.children[i]||valider).focus({preventScroll:true});});b.dataset.plein="true";b.setAttribute("aria-label","Retirer "+s.jetons[i]);ligne.append(b);}
  if(!pose.length)ligne.append(el("span","attente","touche les morceaux"));code.replaceChildren(ligne);for(const [i,b] of [...reserve.children].entries())b.disabled=pose.includes(i);};
 for(const [i,t] of s.jetons.entries())reserve.append(bouton(t,"ligne-libre",()=>{pose.push(i);dessiner();surChange();(reserve.querySelector("button:enabled")||valider).focus({preventScroll:true});}));
 bloc.append(code,reserve);dessiner();
 return {bloc,champ:{get value(){return pose.map(i=>s.jetons[i]).join(s.lien);},set disabled(v){for(const b of bloc.querySelectorAll("button"))b.disabled=v;},addEventListener:(_,f)=>{surChange=f;},setAttribute(){}}};
}
function atelierPage(s,corps,note){
 const zone=s.jetons?morceaux(s):editeur(s.depart,s.symboles),apercu=pagePreview(),liste=el("ul","criteres"),vue=el("div","deux"),gauche=el("div","pile");if(!s.jetons)garderBrouillon(s,zone);zone.champ.placeholder="Écris ici";zone.champ.setAttribute("aria-label",s.partie==="css"?"Ton CSS":"Ton HTML");
 liste.setAttribute("aria-label","Ce que la page doit contenir");for(const c of s.criteres)liste.append(el("li","",c.texte));
 if(projet&&s.partie==="css")gauche.append(dejaEcrit("Le HTML de ta page",s.html),zone.bloc);
 else if(s.partie==="css"){const fixe=el("pre","fixe");colorer(fixe,s.html);const g=el("div","gabarit");g.append(fixe);if(s.jetons)gauche.append(g,zone.bloc);else{g.append(zone.bloc);gauche.append(g);}}else gauche.append(zone.bloc);
 vue.append(gauche,apercu.hote);corps.append(vue,liste);
 let tour=0;const page=()=>s.partie==="css"?{html:s.html,css:zone.champ.value}:{html:zone.champ.value,css:""};if(projet&&!(s.id in etat.brouillons)&&etat.codes[s.id])zone.champ.value=etat.codes[s.id];
 // À l’entraînement, rien n’est coché avant la vérification : ce serait donner la réponse.
 async function lire(){const mien=++tour,f=await apercu.montrer(page());if(mien!==tour||!f.isConnected||!f.contentDocument)return null;const r=s.criteres.map(c=>{try{return Boolean(c.ok(f.contentDocument,f.contentWindow,zone.champ.value));}catch{return false;}});for(const [i,li] of [...liste.children].entries())if(!note||r[i]&&!seance)li.dataset.verdict=r[i]?"juste":"";else delete li.dataset.verdict;return r;}
 let attente=0;
 async function suivre(){clearTimeout(attente);const r=await lire();if(!r)return;if(!note)quai("Continuer",suite,{actif:r.every(Boolean),passe:true});}
 async function verifier(){
  clearTimeout(attente);const r=await lire();if(!r)return;for(const [i,li] of [...liste.children].entries())li.dataset.verdict=r[i]?"juste":"faux";
  const rate=r.indexOf(false);if(rate<0){dernierCode=zone.champ.value;zone.champ.disabled=true;juger(s,true,"La page affichée respecte les "+r.length+" demandes.");return;}
  consigner(s,false);sauver();dire("faux","Presque. "+s.criteres[rate].texte+" : pas encore.",s.criteres[rate].aide);if(secours)secours.hidden=false;
 }
 const pret=()=>{if(note){taire();quai("Vérifier ma page",verifier,{actif:Boolean(zone.champ.value.trim()),passe:true});}clearTimeout(attente);attente=setTimeout(suivre,250);};
 zone.champ.addEventListener("input",pret);
 if(s.indice){const t=el("p","indice",s.indice),b=bouton("Un indice","discret",()=>{if(!etat.aides.includes(s.id))etat.aides.push(s.id);sauver();t.hidden=false;b.hidden=true;v.hidden=!s.exemple;}),v=solution(s);t.hidden=true;t.setAttribute("role","status");corps.append(b,t,v);}
 // À l’entraînement, la solution n’apparaît qu’après une erreur : la première réponse est déjà comptée.
 const secours=seance&&s.exemple?solution(s):null;if(secours)corps.append(secours);
 quai(note?"Vérifier ma page":"Continuer",note?verifier:suite,{actif:note&&Boolean(zone.champ.value.trim()),passe:true});suivre();
}
function schemaMachine(entree,nom,sortie){const m=el("div","machine");m.setAttribute("role","img");m.setAttribute("aria-label",entree+" entre dans "+nom+", "+sortie+" sort");m.append(el("span","valeur",String(entree)),el("span","fleche","→"),el("span","corps-machine",nom),el("span","fleche","→"),el("span","valeur",String(sortie)));return m;}
function visuel(s){
 if(s.visuel.tableau)return rangee(s.visuel.tableau,s.visuel.nom||"dons",s.visuel.fleches);
 if(s.visuel.pile)return montrerPile(s.visuel.pile);
 if(s.visuel.fiche)return fiche(s.visuel.fiche);
 if(s.visuel.table)return grille(s.visuel.table);
 if(s.visuel.code)return blocCode([{cle:"",texte:selon(s.visuel.code)}]);
 if(s.visuel.machine)return schemaMachine(...s.visuel.machine);
 else{const v=el("div","boites");v.append(boite(s.visuel.nom,s.visuel.valeur));return v;}
}
// Le déroulé d’un programme, dans une leçon ou dans « Expliquer autrement ».
function monterTrace(s,corps,surPas,{avance=null,alleger=c=>c}={}){
 const valeurs=[...s.valeurs];let pas=0,cadres=s.trace(valeurs,langage);
 const reglages=el("div","reglages"),vue=el("div","trace-vue"),gauche=el("div"),droite=el("div","memoire"),note=el("p","trace-note");note.setAttribute("role","status");
 for(const [i,t] of s.etiquettes.entries()){
  const g=el("div","reglage"),sortie=el("output","",String(valeurs[i]));g.setAttribute("role","group");g.setAttribute("aria-label",t);
  const regler=d=>{valeurs[i]=Math.max(s.min,Math.min(s.max,valeurs[i]+d));sortie.textContent=String(valeurs[i]);cadres=s.trace(valeurs,langage);pas=0;dessiner();};
  const moins=bouton("−","rond",()=>regler(-1)),plus=bouton("+","rond",()=>regler(1));moins.setAttribute("aria-label","Diminuer "+t);plus.setAttribute("aria-label","Augmenter "+t);
  g.append(el("small","",t),moins,sortie,plus);reglages.append(g);
 }
 const code=s.code(langage);if(!s.grille)vue.classList.add("suivi");if(cadres[0].pile){droite.style.setProperty("--cadres",Math.max(...cadres.map(c=>c.pile.length)));}
 function dessiner(){
  const c=cadres[pas],liste=blocCode(alleger(code(valeurs)));for(const li of liste.children)if(li.dataset.cle===c.cle){li.dataset.actif="true";li.setAttribute("aria-current","step");}
  ligneActive(gauche,liste);droite.replaceChildren();
  if(s.tableau){const r=rangee(c.rangee||valeurs,s.tableau,c.fleches);if(c.lue!==null)r.children[c.lue].dataset.lue="true";droite.append(r);}
  if(s.grille)droite.append(grille(s.grille,c.table));
  const b=el("div","boites");b.hidden=Boolean(s.grille||c.pile);if(c.pile)droite.append(montrerPile(c.pile,c.change));for(const [n,v] of Object.entries(c.variables)){const x=boite(n,v);if(c.change.includes(n)){x.dataset.change="true";const avant=cadres[pas-1]?.variables[n];if(avant!==undefined&&avant!==v)x.lastChild.dataset.avant=avant;}b.append(x);}droite.append(b);
  if(c.sortie!==undefined){const e=el("p","ecran",c.sortie);e.setAttribute("aria-label","Affiché : "+c.sortie);droite.append(e);}
  note.textContent=c.note;arriere.disabled=pas===0;compte.textContent=(pas+1)+" / "+cadres.length;
  surPas(pas===cadres.length-1,()=>{pas++;dessiner();montrerLigne(vue);const n=cadres[pas];if(n.cle==="ajout"&&!n.rangee&&n.lue!=null&&n.change.length===1)envoyer(droite.querySelector("[data-lue]>strong"),droite.querySelector(".boite[data-change]>strong"));});
 }
 const arriere=bouton("Revenir d’une ligne","discret",()=>{pas--;dessiner();montrerLigne(vue);}),compte=el("small","compte");
 const pied=el("div","trace-pied");pied.append(arriere,compte);if(avance){arriere.textContent="Revenir";arriere.setAttribute("aria-label","Revenir d’une ligne");pied.append(avance);}
 vue.append(gauche,droite);corps.append(reglages,vue,note,pied);dessiner();
}
function fiche(o){const v=el("div","boites");for(const [n,x] of Object.entries(o))v.append(boite(n,x));return v;}
function boite(nom,valeur){const b=el("div","boite");b.append(el("small","",nom),el("strong","",String(valeur)));return b;}
function editeur(texte,symboles){
 const bloc=el("div","editeur"),champ=el("textarea");champ.value=texte;champ.rows=Math.max(4,texte.split("\n").length);champ.spellcheck=false;champ.setAttribute("autocapitalize","off");champ.setAttribute("autocomplete","off");champ.setAttribute("autocorrect","off");champ.setAttribute("aria-label","Ton code");bindTextareaIndent(champ);
 const barre=el("div","symboles");barre.setAttribute("role","group");barre.setAttribute("aria-label","Symboles de code");
 for(const s of ["⇥",...symboles]){const b=bouton(s,"",()=>{const t=s==="⇥"?"    ":s;champ.setRangeText(t,champ.selectionStart,champ.selectionEnd,"end");champ.focus();champ.dispatchEvent(new Event("input",{bubbles:true}));});b.setAttribute("aria-label",s==="⇥"?"Décaler de 4 espaces":"Insérer "+s);b.addEventListener("pointerdown",e=>e.preventDefault());barre.append(b);}
 bloc.append(champ,barre);return {bloc,champ};
}
async function tourner(sources,ecran,relance){
 arret?.abort();const mien=arret=new AbortController();taire();ecran.hidden=false;delete ecran.dataset.ton;ecran.textContent="Exécution…";
 quai("Arrêter",()=>mien.abort());
 const r=await executer(cadre,langage,sources,{signal:mien.signal,surPhase:t=>{if(!mien.signal.aborted)ecran.textContent=t;}});
 if(arret!==mien)return null;arret=null;
 if(r.ok&&!mien.signal.aborted)return r;
 const stoppe=mien.signal.aborted;ecran.textContent=stoppe?"Exécution arrêtée. Ton code est toujours là.":r.erreur;
 dire("info",stoppe?"Arrêté.":"Le moteur n’a pas répondu.",stoppe?"Tu peux modifier ton code et relancer.":"Ce n’est pas ton code. Vérifie ta connexion"+(lecon.langues||courante()?.langue?", puis relance.":" ou choisis JavaScript, qui fonctionne hors ligne."));
 quai("Relancer",relance,{passe:true});return null;
}

function rendre(focus=false){
 arret?.abort();arret=null;fenetre?.close();taire();scene.replaceChildren();scene.scrollTop=0;
 if(enMissions&&!mission){
  document.body.dataset.type="missions";passer.hidden=true;$("avancement").hidden=true;choixLangage.parentElement.hidden=langues.length<2;const pour=langage;
  import("./missions-ecran.mjs").then(({montrerMissions})=>{if(pour===langage)montrerMissions(id,lecon,{el,scene,quai,langage,nomsLangages,stockage,changer:l=>{langage=choixLangage.value=l;sauver();rendre(true);}},focus);}).catch(()=>quai("Réessayer",()=>location.reload()));return;
 }
 if(epreuve){
  const c=etatsEpreuves[epreuve]?.cours;choixLangage.parentElement.hidden=langues.length<2||Boolean(c)&&!epreuveFinie(etatsEpreuves,epreuve);document.body.dataset.type="epreuve";passer.hidden=true;
  montrerEpreuve(epreuve,{el,bouton,lien,scene,valider,quai,dire,taire,tourner,colorer,editeur,grille,pagePreview,langage,sauver,etats:etatsEpreuves,avancement:$("avancement"),relancer:rendre,surPasser:f=>{abandonner=f;}},focus);return;
 }
 $("avancement").max=etat.file.length;$("avancement").value=etat.position;$("avancement").style.setProperty("--cases",etat.file.length);
 const s=courante();const ailleurs=Boolean(seance&&s?.langues&&!s.langues.includes(choixLangage.value));if(seance)langage=s?.langue||(ailleurs?s.langues[0]:choixLangage.value);document.body.dataset.type=s?.type||"fin";choixLangage.parentElement.hidden=!s||langues.length<2||Boolean(s.langue)||ailleurs;
 if(projet)choixLangage.parentElement.hidden=!s||langues.length<2||etat.position>0;
 if(!s){if(projet)finProjet();else if(seance)finSeance();else fin();return;}
 const revient=s.variante||etat.revus.includes(s.id)&&etat.file.indexOf(s.id)<etat.position;
 const tete=el("div","tete"),titre=el("h1","",s.titre);titre.tabIndex=-1;if(mission){const l=missionsDe(id,langage).missions;$("avancement").max=l.length;$("avancement").style.setProperty("--cases",l.length);$("avancement").value=l.indexOf(s.id);tete.append(el("p","rappel","Mission "+(l.indexOf(s.id)+1)+" sur "+l.length+(s.reparer?" · à réparer":"")));}if(revient)tete.append(el("p","rappel",s.variante?"Même notion, autre exemple":"On y revient"));if(ailleurs)tete.append(el("p","rappel","En "+nomsLangages[langage]));tete.append(titre);if(s.texte)tete.append(el("p","consigne",s.texte));if(s.avis)tete.append(el("p","avis",s.avis));
 const corps=el("div","corps");scene.append(tete,corps);if(s.table)corps.append(grille(s.table));if(s.apercu){const p=pagePreview();corps.append(p.hote);p.montrer(s.apercu);}types[s.type](s,corps);if(focus)titre.focus({preventScroll:true});
}
function fin(){
 const b=bilan(id,etat),tete=el("div","tete"),titre=el("h1","","Leçon terminée");titre.tabIndex=-1;
 tete.append(titre,el("p","consigne",b.seul===b.total?"Tu as tout réussi du premier coup, sans aide.":`Tu as réussi ${b.seul} question${b.seul>1?"s":""} sur ${b.total} du premier coup, sans aide.`),score(b.seul,b.total));
 const corps=el("div","corps bilan"),nox=el("img","nox-fin");nox.src="../nox/nox-v35.webp";nox.alt="Nox";nox.width=180;nox.height=180;
 const liste=el("ul","acquis");for(const a of lecon.acquis)liste.append(el("li","",a));
 corps.append(nox,el("h2","","Ce que tu as travaillé"),liste);
 if(b.aRevoir.length){const d=el("details");d.append(el("summary","","À consolider ("+b.aRevoir.length+")"));const u=el("ul");for(const t of b.aRevoir)u.append(el("li","",t));d.append(u);corps.append(d);}
 lienMissions(corps,id);
 if(lecon.suite)corps.append(lien("Passer à la leçon suivante","?l="+lecon.suite));
 if(projetApres(id))corps.append(lien("Faire le projet : "+projets[projetApres(id)].titre,"?p="+projetApres(id)));
 if(epreuveApres(id))corps.append(lien("Passer l’épreuve sans aide","?e="+epreuveApres(id)));
 corps.append(bouton("Refaire la leçon","discret",()=>{etat=nouvelEtat(id);sauver();rendre(true);}));
 scene.append(tete,corps);passer.hidden=true;
 quai("S’entraîner sur cette leçon",()=>{location.href="?s="+id;});titre.focus({preventScroll:true});
}
function lienMissions(corps,l){const n=missionsDe(l,langage).missions.length;if(n)corps.append(lien(n>1?"Faire les "+n+" missions de cette leçon":"Faire la mission de cette leçon","?m="+l));}
function lien(texte,href){const a=el("a","discret lien",texte);a.href=href;return a;}
function pastilles(force){const p=el("span","pastilles");p.setAttribute("role","img");p.setAttribute("aria-label","Mémoire : "+force+" sur 5");for(let i=0;i<5;i++){const x=el("i");if(i<force)x.dataset.plein="true";p.append(x);}return p;}
function finProjet(){
 etat.termine=true;sauver();const notees=lecon.scenes.filter(s=>s.exemple),seul=notees.filter(s=>etat.premiers[s.id]!==undefined&&!etat.aides.includes(s.id)&&!etat.passes.includes(s.id)),tete=el("div","tete"),titre=el("h1","","Projet terminé !"),corps=el("div","corps bilan"),nox=el("img","nox-fin"),liste=el("ul","acquis");titre.tabIndex=-1;
 tete.append(titre,el("p","consigne","Tu as construit « "+lecon.titre+" »."+(seul.length?" "+seul.length+" étape"+(seul.length>1?"s":"")+" sur "+notees.length+" sans aucun indice.":"")));if(seul.length)tete.append(score(seul.length,notees.length));nox.src="../nox/nox-v35.webp";nox.alt="Nox";nox.width=180;nox.height=180;
 for(const t of lecon.scenes[0].etapes)liste.append(el("li","",t));corps.append(nox,el("h2","","Ce que tu as fait"),liste);
 if(epreuveApres(lecon.apres))corps.append(lien("Passer l’épreuve sans aide","?e="+epreuveApres(lecon.apres)));
 corps.append(bouton("Revoir et modifier mon projet","discret",()=>{etat.position=etat.file.length-1;sauver();rendre(true);}));
 const suivante=Object.keys(lecons).find(x=>!donnees.lecons[x]?.termine);scene.append(tete,corps);passer.hidden=true;
 quai(suivante?"Leçon suivante : "+lecons[suivante].titre:"Voir mon chemin",()=>{location.href=suivante?"?l="+suivante:"../index.html#campus-home";});titre.focus({preventScroll:true});
}
function finSeance(){
 marquerJour(entrainement);sauver();
 const b=seance.bilan(),tete=el("div","tete"),titre=el("h1","",b.justes===b.total?"Sans faute !":"Entraînement terminé"),corps=el("div","corps bilan"),nox=el("img","nox-fin");titre.tabIndex=-1;
 tete.append(titre,el("p","consigne",b.justes+" question"+(b.justes>1?"s":"")+" sur "+b.total+" réussie"+(b.justes>1?"s":"")+" du premier coup."),score(b.justes,b.total));nox.src="../nox/nox-v35.webp";nox.alt="Nox";nox.width=180;nox.height=180;
 const liste=el("ul","memoires");for(const c of b.competences){const li=el("li"),m=entrainement.comp[c];li.append(el("strong","",competences[c].nom),pastilles(m.force),el("small","",prochainRetour(m)));liste.append(li);}
 const jours=el("ol","semaine");jours.setAttribute("aria-label","Jours d’entraînement cette semaine");for(const j of semaine(entrainement)){const li=el("li","",j.nom);if(j.fait)li.dataset.fait="true";if(j.aujourdhui)li.setAttribute("aria-current","date");jours.append(li);}
 corps.append(nox,el("h2","","Ce que tu retiens"),liste,el("h2","","Ta semaine"),jours);
 const suivante=Object.keys(lecons).find(x=>!donnees.lecons[x]?.termine),encore="?s="+(Object.hasOwn(lecons,cible)?cible:"jour");
 if(terminees.includes(cible))lienMissions(corps,cible);
 if(suivante)corps.append(lien("Encore 8 questions",encore));
 scene.append(tete,corps);passer.hidden=true;
 // La suite naturelle : leçon, entraînement, puis projet qui réunit le tout.
 const p=terminees.includes(cible)?projetApres(cible):null,projetSuivant=p&&!etatsProjets[p]?.termine?p:null;
 if(projetSuivant&&suivante)corps.append(lien("Passer à la leçon suivante","?l="+suivante));
 if(projetSuivant)quai("Projet : "+projets[projetSuivant].titre,()=>{location.href="?p="+projetSuivant;});
 else quai(suivante?"Leçon suivante : "+lecons[suivante].titre:"Encore 8 questions",()=>{location.href=suivante?"?l="+suivante:encore;});titre.focus({preventScroll:true});
}
for(const v of langues){const o=el("option","",nomsLangages[v]);o.value=v;choixLangage.append(o);}
if(projet)document.querySelector(".fermer").setAttribute("aria-label","Quitter le projet, ton code est gardé");
if(epreuve){document.querySelector(".fermer").setAttribute("aria-label","Quitter l’épreuve, ton code est gardé");$("avancement").setAttribute("aria-label","Avancement de l’épreuve");}
if(enMissions)document.querySelector(".fermer").setAttribute("aria-label",mission?"Revenir aux missions, ton code est gardé":"Quitter les missions");if(mission)document.querySelector(".fermer").href="?m="+id;
if(seance){document.querySelector(".fermer").setAttribute("aria-label","Quitter l’entraînement, tes réponses sont gardées");$("avancement").setAttribute("aria-label","Avancement de l’entraînement");}
choixLangage.value=langage;choixLangage.addEventListener("change",()=>{langage=choixLangage.value;langueChoisie=true;sauver();rendre();});
document.addEventListener("keydown",e=>{if(e.target.matches("textarea")){if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)&&!valider.disabled){e.preventDefault();actionPrincipale();}return;}if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches("select"))return;
 const champ=scene.querySelector(".saisie input:enabled");if(champ){if(e.key==="Enter"&&e.target===champ&&!valider.disabled){e.preventDefault();actionPrincipale();}else if(/^[\d-]$/.test(e.key)&&e.target!==champ)champ.focus();return;}const n=Number(e.key);if(n>=1&&n<=9)scene.querySelectorAll(".choix button")[n-1]?.click();});
// iOS ne redimensionne pas la page quand le clavier s'ouvre : on suit la zone réellement visible.
const vue=window.visualViewport;if(vue){const caler=()=>{document.documentElement.style.setProperty("--hauteur",vue.height+"px");document.body.dataset.clavier=String(window.innerHeight-vue.height>120||(document.activeElement?.tagName==="TEXTAREA"&&vue.height<520));};vue.addEventListener("resize",caler);document.addEventListener("focusin",caler);document.addEventListener("focusout",caler);caler();}
rendre();
