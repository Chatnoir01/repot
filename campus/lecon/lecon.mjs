import {lecons,langages,nouvelEtat,noter,avancer,bilan,lireLecons,ecrireLecons,diagnostic,ordreJuste} from "./lecons.mjs";
import {executer,expliquerErreur} from "./moteurs.mjs";
import {bindTextareaIndent} from "../editor-keyboard.mjs";

const $=id=>document.getElementById(id);
const scene=$("scene"),retour=$("retour"),valider=$("valider"),passer=$("passer"),choixLangage=$("langage"),cadre=$("moteur");
let stockage=null;try{stockage=window.localStorage;}catch{}
const parametres=new URLSearchParams(location.search),demande=parametres.get("l"),id=Object.hasOwn(lecons,demande)?demande:"premiers-pas",lecon=lecons[id];
const donnees=lireLecons(stockage);
let etat=donnees.lecons[id];if(!etat||etat.termine)etat=nouvelEtat(id);
let langage=langages.some(l=>l[0]===parametres.get("lang"))?parametres.get("lang"):donnees.langage,arret=null;
document.title=lecon.titre+" · Campus";

const el=(tag,cls="",texte)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(texte!==undefined)n.textContent=texte;return n;};
const bouton=(texte,cls,action)=>{const b=el("button",cls,texte);b.type="button";b.addEventListener("click",action);return b;};
const selon=v=>v&&typeof v==="object"&&!Array.isArray(v)?v[langage]:v;
function sauver(){donnees.lecons[id]=etat;donnees.langage=langage;return ecrireLecons(stockage,donnees);}

/* ---- Code lisible : lignes, coloration minimale, ligne active ---- */
const mots=/("(?:[^"\\]|\\.)*"|#include[^\n]*)|\b(let|const|for|while|if|else|int|return|in|def|function|void)\b|\b(\d+)\b/g;
function colorer(hote,texte){let fin=0;for(const m of texte.matchAll(mots)){hote.append(texte.slice(fin,m.index));hote.append(el("span",m[1]?"t-texte":m[2]?"t-mot":"t-nombre",m[0]));fin=m.index+m[0].length;}hote.append(texte.slice(fin));}
function blocCode(lignes,surLigne){
 const liste=el("ol","code");liste.setAttribute("aria-label","Programme en "+langages.find(l=>l[0]===langage)[1]);
 for(const [i,l] of lignes.entries()){
  const li=el("li"),hote=surLigne?el("button","ligne"):el("span","ligne");li.dataset.cle=l.cle;
  if(surLigne){hote.type="button";hote.setAttribute("aria-label","Ligne "+(i+1)+" : "+l.texte.trim());hote.setAttribute("aria-pressed","false");hote.addEventListener("click",()=>surLigne(l,hote));}
  colorer(hote,l.texte);li.append(hote);liste.append(li);
 }
 return liste;
}
function rangee(valeurs,nom){
 const r=el("ol","rangee");r.setAttribute("aria-label","Tableau "+nom);
 for(const [i,v] of valeurs.entries()){const li=el("li","case");li.append(el("strong","",String(v)),el("small","",String(i)));r.append(li);}
 return r;
}

/* ---- Quai : une action principale, le retour au même endroit ---- */
let actionPrincipale=()=>{};
function quai(texte,action,{actif=true,passe=false}={}){actionPrincipale=action;valider.textContent=texte;valider.disabled=!actif;passer.hidden=!passe;}
valider.addEventListener("click",()=>actionPrincipale());
function dire(ton,titre,texte,extra){
 retour.replaceChildren();retour.dataset.ton=ton;retour.hidden=false;
 const nox=el("img","nox");nox.src="../nox/nox-v35.webp";nox.alt="";nox.width=56;nox.height=56;
 const mots=el("div");mots.append(el("strong","",titre),el("p","",texte));if(extra)mots.append(extra);
 retour.append(nox,mots);
}
function taire(){retour.hidden=true;retour.replaceChildren();}
function suite(){avancer(etat);sauver();rendre(true);}
passer.addEventListener("click",()=>{const s=courante();if(!etat.passes.includes(s.id))etat.passes.push(s.id);suite();});
function juger(s,reussi,texte){
 noter(etat,s,reussi);const reviendra=!reussi&&etat.file.slice(etat.position+1).includes(s.id);sauver();
 dire(reussi?"juste":"faux",reussi?"C’est ça.":"Pas encore.",texte+(reviendra?" Cette question reviendra à la fin.":""));
 quai("Continuer",suite);valider.focus({preventScroll:true});
}
const brouillons=new Map();
function garderBrouillon(s,zone){const cle=s.id+":"+langage;if(brouillons.has(cle))zone.champ.value=brouillons.get(cle);zone.champ.addEventListener("input",()=>brouillons.set(cle,zone.champ.value));}
const courante=()=>lecon.scenes.find(s=>s.id===etat.file[etat.position]);

/* ---- Scènes ---- */
const types={
 choix(s,corps){
  let choisi=-1;if(s.code)corps.append(blocCode(s.code(langage)));
  const g=el("div","choix");g.setAttribute("role","group");g.setAttribute("aria-label","Réponses");
  for(const [i,t] of s.choix.entries()){const b=bouton(t,"reponse",()=>{choisi=i;for(const x of g.children)x.setAttribute("aria-pressed",String(x===b));valider.disabled=false;});b.setAttribute("aria-pressed","false");g.append(b);}
  corps.append(g);
  quai("Vérifier",()=>{for(const [i,b] of [...g.children].entries()){b.disabled=true;if(i===s.bonne)b.dataset.verdict="juste";else if(i===choisi)b.dataset.verdict="faux";}juger(s,choisi===s.bonne,choisi===s.bonne?s.juste:s.faux);},{actif:false,passe:true});
 },
 case(s,corps){
  let choisi=-1;const r=rangee(s.valeurs,"dons");r.classList.add("tactile");
  for(const [i,li] of [...r.children].entries()){const b=bouton("","",()=>{choisi=i;for(const x of r.children)x.firstChild.setAttribute("aria-pressed",String(x===li));valider.disabled=false;});b.setAttribute("aria-label","Case contenant "+s.valeurs[i]);b.setAttribute("aria-pressed","false");b.append(el("strong","",String(s.valeurs[i])));li.replaceChildren(b,el("small","","?"));}
  corps.append(r);
  quai("Vérifier",()=>{for(const [i,li] of [...r.children].entries()){li.firstChild.disabled=true;li.lastChild.textContent=String(i);if(i===s.bonne)li.dataset.verdict="juste";else if(i===choisi)li.dataset.verdict="faux";}juger(s,choisi===s.bonne,choisi===s.bonne?s.juste:s.faux);},{actif:false,passe:true});
 },
 bug(s,corps){
  let choisie=null;const c=blocCode(s.code(langage),(l,b)=>{choisie=l;for(const x of c.querySelectorAll("button"))x.setAttribute("aria-pressed",String(x===b));valider.disabled=false;});c.classList.add("tactile");corps.append(c);
  const cle=s.cle||"bug";
  quai("Vérifier",()=>{const ok=choisie.cle===cle;for(const li of c.children){li.firstChild.disabled=true;if(li.dataset.cle===cle)li.dataset.verdict="juste";else if(li.firstChild.getAttribute("aria-pressed")==="true")li.dataset.verdict="faux";}juger(s,ok,ok?selon(s.juste):selon(s.faux));},{actif:false,passe:true});
 },
 expliquer(s,corps){
  let f=0;
  if(s.visuel.tableau)corps.append(rangee(s.visuel.tableau,"dons"));
  else if(s.visuel.machine)corps.append(schemaMachine(...s.visuel.machine));
  else{const v=el("div","boites");v.append(boite(s.visuel.nom,s.visuel.valeur));corps.append(v);}
  const nom=el("h2","facon"),p=el("p","explication"),autre=bouton("Expliquer autrement","discret",()=>{f=(f+1)%s.facons.length;montrer();});p.setAttribute("aria-live","polite");
  function montrer(){nom.textContent=s.facons[f][0];p.textContent=s.facons[f][1];}
  montrer();corps.append(nom,p,autre);quai("J’ai compris",suite);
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
 trace(s,corps){
  const valeurs=[...s.valeurs];let pas=0,cadres=s.trace(valeurs,langage);
  const reglages=el("div","reglages"),vue=el("div","trace-vue"),gauche=el("div"),droite=el("div","memoire"),note=el("p","trace-note");note.setAttribute("role","status");
  for(const [i,t] of s.etiquettes.entries()){
   const g=el("div","reglage"),sortie=el("output","",String(valeurs[i]));g.setAttribute("role","group");g.setAttribute("aria-label",t);
   const regler=d=>{valeurs[i]=Math.max(s.min,Math.min(s.max,valeurs[i]+d));sortie.textContent=String(valeurs[i]);cadres=s.trace(valeurs,langage);pas=0;dessiner();};
   const moins=bouton("−","rond",()=>regler(-1)),plus=bouton("+","rond",()=>regler(1));moins.setAttribute("aria-label","Diminuer "+t);plus.setAttribute("aria-label","Augmenter "+t);
   g.append(el("small","",t),moins,sortie,plus);reglages.append(g);
  }
  const code=s.code(langage);
  function dessiner(){
   const c=cadres[pas],liste=blocCode(code(valeurs));for(const li of liste.children)if(li.dataset.cle===c.cle){li.dataset.actif="true";li.setAttribute("aria-current","step");}
   gauche.replaceChildren(liste);droite.replaceChildren();
   if(s.tableau){const r=rangee(valeurs,s.tableau);if(c.lue!==null)r.children[c.lue].dataset.lue="true";droite.append(r);}
   const b=el("div","boites");for(const [n,v] of Object.entries(c.variables)){const x=boite(n,v);if(c.change.includes(n))x.dataset.change="true";b.append(x);}droite.append(b);
   if(c.sortie!==undefined){const e=el("p","ecran",c.sortie);e.setAttribute("aria-label","Affiché : "+c.sortie);droite.append(e);}
   note.textContent=c.note;arriere.disabled=pas===0;compte.textContent=(pas+1)+" / "+cadres.length;
   if(pas===cadres.length-1)quai("Continuer",suite);else quai("Avancer d’une ligne",()=>{pas++;dessiner();},{passe:true});
  }
  const arriere=bouton("Revenir d’une ligne","discret",()=>{pas--;dessiner();}),compte=el("small","compte");
  const pied=el("div","trace-pied");pied.append(arriere,compte);
  vue.append(gauche,droite);corps.append(reglages,vue,note,pied);dessiner();
 },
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
  const zone=editeur(s.code(langage).map(l=>l.texte).join("\n"),["=","+","<",">","(",")",";"]),ecran=el("pre","ecran","Ton programme n’a pas encore tourné.");ecran.setAttribute("role","status");let lance=false;garderBrouillon(s,zone);
  const deux=el("div","deux");deux.append(zone.bloc,ecran);corps.append(deux);
  const lancer=async()=>{
   const source=zone.champ.value,r=await tourner([source],ecran,lancer);if(!r)return;const x=r.resultats[0];lance=true;
   ecran.textContent=x.ok?(x.sortie||"(rien ne s’est affiché)"):x.erreur;ecran.dataset.ton=x.ok?"juste":"faux";
   if(!x.ok)dire("faux","Le moteur s’est arrêté.",expliquerErreur(x.erreur));
   else if(x.sortie===s.attendu)dire("juste","Le vrai moteur dit "+x.sortie+".","Ta prévision et l’exécution sont d’accord.");
   else dire("info","Le vrai moteur dit "+(x.sortie||"rien")+".","Tu as changé le programme, donc le résultat change. Est-ce celui que tu avais prévu ?");
   quai("Continuer",suite);
  };
  const relancer=()=>{taire();quai("Lancer le programme",lancer,{passe:!lance});};zone.champ.addEventListener("input",relancer);relancer();
 },
 completer(s,corps){
  const pose=[null,null],bloc=el("pre","code-trous"),reserve=el("div","reserve"),ecran=el("pre","ecran");ecran.hidden=true;ecran.setAttribute("role","status");let actif=0;
  reserve.setAttribute("role","group");reserve.setAttribute("aria-label","Morceaux de code");
  function dessiner(){
   bloc.replaceChildren();for(const p of s.gabarit[langage]){if(typeof p==="string"){colorer(bloc,p);continue;}const b=bouton(pose[p]===null?"trou "+(p+1):s.jetons[pose[p]],"trou",()=>{pose[p]=null;actif=p;dessiner();});b.dataset.plein=String(pose[p]!==null);b.setAttribute("aria-pressed",String(actif===p));b.setAttribute("aria-label",pose[p]===null?"Trou "+(p+1)+", vide":"Trou "+(p+1)+" : "+s.jetons[pose[p]]+". Toucher pour vider");bloc.append(b);}
   valider.disabled=pose.includes(null);
  }
  for(const [i,t] of s.jetons.entries())reserve.append(bouton(t,"ligne-libre",()=>{pose[actif]=i;const vide=pose.indexOf(null);if(vide>=0)actif=vide;taire();quai("Tester avec le vrai moteur",tester,{passe:true});dessiner();}));
  async function tester(){
   const corpsCode=s.gabarit[langage].map(p=>typeof p==="string"?p:s.jetons[pose[p]]).join(""),r=await tourner(s.cas.map(v=>s.assemble(langage,v,corpsCode)),ecran,tester);if(!r)return;ecran.hidden=false;
   conclure(s,r,ecran,tester,()=>s.juste,()=>s.faux);
  }
  corps.append(bloc,reserve,ecran);quai("Tester avec le vrai moteur",tester,{actif:false,passe:true});dessiner();
 },
 ecrire(s,corps){
  const [avant,apres]=s.assemble(langage,s.cas[0],"\u0000").split("\u0000"),zone=editeur(s.depart[langage],s.symboles),ecran=el("pre","ecran");ecran.hidden=true;ecran.setAttribute("role","status");
  const gabarit=el("div","gabarit"),fixe=t=>{const p=el("pre","fixe");colorer(p,t.replace(/^\n|\n$/g,""));return p;};
  garderBrouillon(s,zone);zone.champ.placeholder="Écris ici";if(avant.trim())gabarit.append(fixe(avant));gabarit.append(zone.bloc,fixe(apres));
  const indice=bouton("Un indice","discret",()=>{if(!etat.aides.includes(s.id))etat.aides.push(s.id);sauver();texteIndice.hidden=false;indice.hidden=true;}),texteIndice=el("p","indice",s.indice[langage]);texteIndice.hidden=true;texteIndice.setAttribute("role","status");
  corps.append(gabarit,indice,texteIndice,ecran);
  async function tester(){
   const r=await tourner(s.cas.map(v=>s.assemble(langage,v,zone.champ.value)),ecran,tester);if(!r)return;ecran.hidden=false;
   conclure(s,r,ecran,tester,()=>"Ton programme donne le bon résultat avec "+s.cas.length+" jeux de données différents. Il ne récite pas une réponse, il calcule.",(v,x)=>x.ok?diagnostic(s,v,x.sortie):expliquerErreur(x.erreur));
  }
  const pret=()=>{taire();quai("Tester mon programme",tester,{actif:Boolean(zone.champ.value.trim()),passe:true});};zone.champ.addEventListener("input",pret);pret();
 }
};
function conclure(s,r,ecran,tester,bon,mauvais){
 const attendus=s.cas.map(s.attendu),rate=r.resultats.findIndex((x,i)=>!x.ok||x.sortie!==attendus[i]);
 ecran.replaceChildren();for(const [i,x] of r.resultats.entries()){const p=el("span","cas",(x.ok&&x.sortie===attendus[i]?"✓ ":"✗ ")+"Données "+s.cas[i].join(", ")+" → "+(x.ok?(x.sortie||"rien"):x.erreur)+(x.ok&&x.sortie===attendus[i]?"":"   attendu : "+attendus[i]));p.dataset.verdict=x.ok&&x.sortie===attendus[i]?"juste":"faux";ecran.append(p);}
 if(rate<0){juger(s,true,bon());return;}
 noter(etat,s,false);sauver();dire("faux","Presque. Regarde l’écart.",mauvais(s.cas[rate],r.resultats[rate]));quai("Tester à nouveau",tester,{passe:true});
}
function schemaMachine(entree,nom,sortie){const m=el("div","machine");m.setAttribute("role","img");m.setAttribute("aria-label",entree+" entre dans "+nom+", "+sortie+" sort");m.append(el("span","valeur",String(entree)),el("span","fleche","→"),el("span","corps-machine",nom),el("span","fleche","→"),el("span","valeur",String(sortie)));return m;}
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
 dire("info",stoppe?"Arrêté.":"Le moteur n’a pas répondu.",stoppe?"Tu peux modifier ton code et relancer.":"Ce n’est pas ton code. Vérifie ta connexion ou choisis JavaScript, qui fonctionne hors ligne.");
 quai("Relancer",relance,{passe:true});return null;
}

function rendre(focus=false){
 arret?.abort();arret=null;taire();scene.replaceChildren();scene.scrollTop=0;
 $("avancement").max=etat.file.length;$("avancement").value=etat.position;
 const s=courante();document.body.dataset.type=s?.type||"fin";choixLangage.parentElement.hidden=!s;
 if(!s){fin();return;}
 const revient=etat.revus.includes(s.id)&&etat.file.indexOf(s.id)<etat.position;
 const tete=el("div","tete"),titre=el("h1","",s.titre);titre.tabIndex=-1;if(revient)tete.append(el("p","rappel","On y revient"));tete.append(titre);if(s.texte)tete.append(el("p","consigne",s.texte));
 const corps=el("div","corps");scene.append(tete,corps);types[s.type](s,corps);if(focus)titre.focus({preventScroll:true});
}
function fin(){
 const b=bilan(id,etat),tete=el("div","tete"),titre=el("h1","","Leçon terminée");titre.tabIndex=-1;
 tete.append(titre,el("p","consigne",b.seul===b.total?"Tu as tout réussi du premier coup, sans aide.":`Tu as réussi ${b.seul} question${b.seul>1?"s":""} sur ${b.total} du premier coup, sans aide.`));
 const corps=el("div","corps bilan"),nox=el("img","nox-fin");nox.src="../nox/nox-v35.webp";nox.alt="Nox";nox.width=180;nox.height=180;
 const liste=el("ul","acquis");for(const a of lecon.acquis)liste.append(el("li","",a));
 corps.append(nox,el("h2","","Ce que tu as travaillé"),liste);
 if(b.aRevoir.length){const d=el("details");d.append(el("summary","","À consolider ("+b.aRevoir.length+")"));const u=el("ul");for(const t of b.aRevoir)u.append(el("li","",t));d.append(u);corps.append(d);}
 corps.append(bouton("Refaire la leçon","discret",()=>{etat=nouvelEtat(id);sauver();rendre(true);}));
 scene.append(tete,corps);passer.hidden=true;
 quai(lecon.suite?"Leçon suivante : "+lecons[lecon.suite].titre:"Voir mon parcours",()=>{location.href=lecon.suite?"?l="+lecon.suite:"../index.html#campus-home";});titre.focus({preventScroll:true});
}
for(const [v,t] of langages){const o=el("option","",t);o.value=v;choixLangage.append(o);}
choixLangage.value=langage;choixLangage.addEventListener("change",()=>{langage=choixLangage.value;sauver();rendre();});
document.addEventListener("keydown",e=>{if(e.target.matches("textarea")){if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)&&!valider.disabled){e.preventDefault();actionPrincipale();}return;}if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches("select"))return;const n=Number(e.key);if(n>=1&&n<=9)scene.querySelectorAll(".choix button")[n-1]?.click();});
// iOS ne redimensionne pas la page quand le clavier s'ouvre : on suit la zone réellement visible.
const vue=window.visualViewport;if(vue){const caler=()=>{document.documentElement.style.setProperty("--hauteur",vue.height+"px");document.body.dataset.clavier=String(window.innerHeight-vue.height>120||(document.activeElement?.tagName==="TEXTAREA"&&vue.height<520));};vue.addEventListener("resize",caler);document.addEventListener("focusin",caler);document.addEventListener("focusout",caler);caler();}
rendre();
