// L'écran d'une épreuve : les règles, un problème à la fois, puis le bilan. Aucun indice avant d'avoir rendu.
import {epreuves,problemes,problemesDe,commencer,rendreProbleme} from "./epreuves.mjs";
import {competences} from "./entrainement.mjs";
import {lecons,nomsLangages} from "./lecons.mjs";
import {expliquerErreur} from "./moteurs.mjs";

export const epreuveFinie=(etats,id)=>{const c=etats[id]?.cours;return Boolean(c&&c.position>=problemesDe(id,c.langue).length);};

export function montrerEpreuve(id,o,focus){
 const {el,bouton,scene,quai,dire,taire,tourner,colorer,etats,langage,sauver,relancer,avancement}=o,e=epreuves[id];
 let c=etats[id]?.cours;const liste=problemesDe(id,c?.langue||langage);
 // Un problème déjà rendu ne se rejoue pas, même après avoir rechargé la page.
 while(c&&c.position<liste.length&&Object.hasOwn(c.rendus,liste[c.position]))c.position++;
 avancement.max=liste.length;avancement.value=c?c.position:0;
 const tete=el("div","tete"),titre=el("h1"),corps=el("div","corps epreuve");titre.tabIndex=-1;scene.append(tete,corps);
 const fixe=t=>{const p=el("pre","fixe");colorer(p,t.replace(/^\n|\n$/g,""));return p;};
 const debuter=()=>{commencer(etats,id,langage);sauver();relancer(true);};
 if(!c)accueil();else if(c.position>=liste.length)bilan();else probleme(liste[c.position]);
 if(focus)titre.focus({preventScroll:true});

 function accueil(){
  titre.textContent=e.titre;tete.append(titre,el("p","consigne",liste.length+" problèmes nouveaux, "+e.duree+" minutes environ."));
  const regles=el("ul","acquis"),web=langage==="web";
  for(const t of ["Aucun indice : tu cherches avec ce que tu sais déjà.",web?"Tu vois ta page pendant que tu écris.":"Tu peux essayer ton programme sur l’exemple autant de fois que tu veux.",web?"Tu rends chaque page une seule fois. Les demandes sont alors vérifiées une par une.":"Tu rends chaque programme une seule fois. Il est alors testé sur d’autres cas, que tu n’as pas vus.","Tu peux quitter et revenir : ton code est gardé.","Raté ? Tu recommences quand tu veux, avec d’autres problèmes."])regles.append(el("li","",t));
  corps.classList.add("bilan","sans-nox");corps.append(el("h2","","Comment ça marche"),regles);quai("Commencer",debuter);
 }

 function probleme(p){
  const s=problemes[p].variantes[etats[id].variantes[p]],page=s.type==="problemePage";
  titre.textContent=s.titre;tete.append(el("p","rappel","Problème "+(c.position+1)+" sur "+liste.length),titre,el("p","consigne",s.texte));
  const zone=o.editeur(page?s.depart:s.depart[langage],s.symboles),{champ}=zone;champ.placeholder="Écris ici";if(Object.hasOwn(c.brouillons,p))champ.value=c.brouillons[p];
  const ecran=el("pre","ecran");ecran.hidden=true;ecran.setAttribute("role","status");
  const finir=(reussi,titreRetour,texte)=>{
   rendreProbleme(etats,id,p,reussi);sauver();champ.disabled=true;for(const b of corps.querySelectorAll(".symboles button,.essayer"))b.disabled=true;
   if(!reussi){const d=el("details","deja solution");d.append(el("summary","","Voir une solution"),fixe(page?s.solution:s.solution[langage]));corps.append(d);}
   dire(reussi?"juste":"faux",titreRetour,texte);
   quai(c.position+1<liste.length?"Problème suivant":"Voir mon résultat",()=>{c.position++;sauver();relancer(true);});o.valider.focus({preventScroll:true});
  };
  // Passer compte comme non réussi : on demande avant.
  o.surPasser(()=>{const oui=bouton("Oui, passer","discret",()=>finir(false,"Problème passé.","Regarde une solution, puis continue."));dire("info","Passer ce problème ?","Il comptera comme non réussi. Ton code ne sera pas testé.",oui);oui.focus({preventScroll:true});});
  // Le verdict parle de lignes précises : on les amène sous les yeux.
  const amener=n=>{scene.scrollTop+=n.getBoundingClientRect().top-scene.getBoundingClientRect().top-12;},hauteur=()=>{champ.rows=Math.min(12,Math.max(5,champ.value.split("\n").length));};hauteur();
  let lire=null,attente=0;
  const pret=()=>{taire();quai("Rendre",page?rendrePage:rendreCode,{actif:Boolean(champ.value.trim()),passe:true});};
  champ.addEventListener("input",()=>{hauteur();c.brouillons[p]=champ.value.slice(0,12000);sauver();pret();if(lire){clearTimeout(attente);attente=setTimeout(lire,250);}});

  if(page){
   const apercu=o.pagePreview(),criteres=el("ul","criteres"),vue=el("div","deux"),gauche=el("div","pile");champ.setAttribute("aria-label",s.partie==="css"?"Ton CSS":"Ton HTML");
   if(s.partie==="css"){const g=el("div","gabarit");g.append(fixe(s.html),zone.bloc);gauche.append(g);}else gauche.append(zone.bloc);
   vue.append(gauche,apercu.hote);corps.append(vue,criteres);criteres.hidden=true;criteres.setAttribute("aria-label","Ce que la page devait contenir");
   lire=()=>apercu.montrer(s.partie==="css"?{html:s.html,css:champ.value}:{html:champ.value,css:""});
   var rendrePage=async()=>{
    clearTimeout(attente);champ.readOnly=true;const f=await lire();if(!f.isConnected||!f.contentDocument)return;
    const r=s.criteres.map(x=>{try{return Boolean(x.ok(f.contentDocument,f.contentWindow,champ.value));}catch{return false;}}),rate=r.indexOf(false);
    for(const [i,x] of s.criteres.entries()){const li=el("li","",x.texte);li.dataset.verdict=r[i]?"juste":"faux";criteres.append(li);}criteres.hidden=false;
    finir(rate<0,rate<0?"Réussi, sans aide.":"Pas cette fois.",rate<0?"Ta page respecte les "+r.length+" demandes.":s.criteres[rate].texte+" : non. "+s.criteres[rate].aide);amener(criteres);
   };
   pret();lire();return;
  }

  const attendus=s.cas.map(s.attendu),sources=n=>s.cas.slice(0,n).map(v=>s.assemble(langage,v,champ.value)),juste=(x,i)=>x.ok&&x.sortie===attendus[i];
  const ligne=(x,i)=>{const n=el("span","cas",(juste(x,i)?"✓ ":"✗ ")+s.libelle(s.cas[i])+" → "+(x.ok?(x.sortie.includes("\n")?"\n":"")+(x.sortie||"rien"):x.erreur)+(juste(x,i)?"":(attendus[i].includes("\n")?"\nattendu :\n":"   attendu : ")+attendus[i]));n.dataset.verdict=juste(x,i)?"juste":"faux";return n;};
  const exemple=el("div","exemple-epreuve"),sortie=el("pre","ecran",attendus[0]);exemple.append(el("small","","Exemple : "+s.libelle(s.cas[0])),sortie);sortie.setAttribute("aria-label","Résultat attendu pour l’exemple");
  const [avant,apres]=s.assemble(langage,s.cas[0],"\u0000").split("\u0000"),gabarit=el("div","gabarit");
  if(avant.trim()&&!s.nu)gabarit.append(fixe(avant));gabarit.append(zone.bloc);if(apres.trim())gabarit.append(fixe(apres));
  const essai=bouton("Essayer sur l’exemple","discret essayer",essayer);
  if(s.table)corps.append(o.grille(s.table));corps.append(exemple,gabarit,essai,ecran);
  async function lancer(n,relance){
   champ.readOnly=true;essai.disabled=true;const r=await tourner(sources(n),ecran,relance);champ.readOnly=false;essai.disabled=false;if(!r)return null;
   ecran.hidden=false;ecran.replaceChildren(...r.resultats.map(ligne));return r.resultats;
  }
  const manque=x=>x.ok?"Compare ton résultat avec celui qui est attendu.":expliquerErreur(x.erreur);
  async function essayer(){
   if(!champ.value.trim()){dire("info","Rien à essayer.","Écris d’abord ton programme.");return;}
   const r=await lancer(1,essayer);if(!r)return;pret();
   if(juste(r[0],0))dire("info","L’exemple est bon.","Pense aux autres cas possibles avant de rendre.");else dire("info","L’exemple n’est pas encore bon.",manque(r[0]));amener(ecran);
  }
  // Tant que l'exemple échoue, rien n'est compté : l'élève en connaît déjà le résultat.
  async function rendreCode(){
   if(s.exige&&!s.exige.ok(champ.value)){dire("info","Il manque quelque chose.",s.exige.aide+" Rien n’est compté.");return;}
   const r=await lancer(s.cas.length,rendreCode);if(!r)return;
   if(!juste(r[0],0)){ecran.replaceChildren(ligne(r[0],0));pret();dire("info","L’exemple n’est pas encore bon.",manque(r[0])+" Rien n’est compté.");amener(ecran);return;}
   const bons=r.filter(juste).length;
   finir(bons===r.length,bons===r.length?"Réussi, sans aide.":"Pas cette fois.",bons===r.length?"Ton programme est juste sur les "+r.length+" cas, dont "+(r.length-1)+" que tu n’avais pas vus.":"L’exemple passe, mais "+(r.length-bons)+" autre"+(r.length-bons>1?"s":"")+" cas sur "+(r.length-1)+" ne passe"+(r.length-bons>1?"nt":"")+" pas. Regarde les lignes marquées ✗.");amener(ecran);
  }
  pret();
 }

 function bilan(){
  const reussis=liste.filter(p=>c.rendus[p]),rates=liste.filter(p=>!c.rendus[p]),tout=!rates.length,noms=p=>problemes[p].notions.map(n=>competences[n].nom).join(", ");
  titre.textContent=tout?"Épreuve réussie !":"Épreuve terminée";tete.append(titre,el("p","consigne",reussis.length+" problème"+(reussis.length>1?"s":"")+" sur "+liste.length+" réussi"+(reussis.length>1?"s":"")+", sans aide"+(c.langue==="web"?".":", en "+nomsLangages[c.langue]+".")));
  const groupe=(t,ids)=>{if(!ids.length)return;const u=el("ul","resultats");for(const p of ids){const li=el("li");li.dataset.verdict=c.rendus[p]?"juste":"faux";li.append(el("strong","",problemes[p].variantes[etats[id].variantes[p]].titre),el("small","",noms(p)));u.append(li);}corps.append(el("h2","",t),u);};
  corps.classList.add("bilan");if(tout){const nox=el("img","nox-fin");nox.src="../nox/nox-v35.webp";nox.alt="Nox";nox.width=180;nox.height=180;corps.append(nox);}else corps.classList.add("sans-nox");
  groupe("Ce que tu sais faire sur un problème nouveau",reussis);groupe("À retravailler",rates);
  corps.append(bouton("Recommencer avec d’autres problèmes","discret",debuter));
  const cible=rates[0]&&competences[problemes[rates[0]].notions[0]].lecon;
  if(cible){corps.append(o.lien("Retour au chemin","../index.html#campus-home"));quai("S’entraîner : "+lecons[cible].titre,()=>{location.href="?s="+cible;});}
  else quai("Retour au chemin",()=>{location.href="../index.html#campus-home";});
 }
}
