import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";import vm from "node:vm";
import {lecons,langages,traceBillets,traceTotal,programmeTotal,diagnostic,nouvelEtat,etatValide,noter,avancer,bilan,lireLecons,ecrireLecons,prochaineLecon,cleLecons,reessayables,ordreJuste,leconsDuChapitre,languesDe} from "../campus/lecon/lecons.mjs";
import {traceTarif,traceEpargne,traceTriple} from "../campus/lecon/lecons-suite.mjs";
import {traceManege} from "../campus/lecon/lecons-logique.mjs";
import {traceLettre,tracePanier,traceLampe} from "../campus/lecon/lecons-structures.mjs";
import {traceRequete,formaterTable,stockA,stockB} from "../campus/lecon/lecons-donnees.mjs";
import {pathModel} from "../campus/play/pathway.mjs";
import {groupePython,lireGroupePython,expliquerErreur,sansFin} from "../campus/lecon/moteurs.mjs";
import {homeModel} from "../campus/play/home-model.mjs";
const js=source=>{const sorties=[];vm.runInNewContext(source,{console:{log:v=>sorties.push(String(v))}});return sorties.join("\n");};
const scene=id=>Object.values(lecons).flatMap(l=>l.scenes).find(s=>s.id===id);

test("traces are computed from the learner's values and agree with real execution",()=>{
 for(const v of [[12,5,8,3],[0,0,0,0],[7,50,1,2]]){
  const attendu=js(programmeTotal("js",v).map(l=>l.texte).join("\n"));
  for(const [lang] of langages){const t=traceTotal(v,lang);assert.equal(t.at(-1).sortie,attendu);assert.equal(t.filter(p=>p.cle==="ajout").length,v.length);assert.deepEqual(t.filter(p=>p.cle==="ajout").map(p=>p.lue),[0,1,2,3]);
   const cles=new Set(programmeTotal(lang,v).map(l=>l.cle));for(const p of t)assert.ok(cles.has(p.cle),lang+" "+p.cle);}
 }
 assert.equal(traceTotal([1,2],"python").at(-1).variables.i,1,"Python keeps the last index after the loop");assert.equal(traceTotal([1,2],"c").at(-1).variables.i,2);
 assert.equal(traceBillets([4,9]).at(-1).sortie,js(scene("suivre-billets").code("js")([4,9]).map(l=>l.texte).join("\n")));
});

test("every question's expected answer matches the program shown",()=>{
 for(const id of ["retrait","quinze-ans","sinon","un-sur-deux","ou-reduction","combien-reste","pair-impair","deux-semaines","deja-riche","deux-appels","derniere","combien-de-cases","nouvelle-case","champ-voisin","deux-fiches","n-intact"]){const s=scene(id);assert.equal(js(s.code("js").map(l=>l.texte).join("\n")),s.choix[s.bonne]);}
 assert.equal(js(scene("ordre").code("js").map(l=>l.texte).join("\n")).split("\n")[1],scene("ordre").choix[scene("ordre").bonne]);
 assert.equal(scene("case").valeurs[scene("case").bonne],8);
 for(const id of ["vrai-billets","vraie-boucle","vrai-tarif","vrai-manege","vraie-epargne","vrai-triple","vrai-compteur","vrais-doubles","vraie-lampe","vraie-somme"])assert.equal(js(scene(id).code("js").map(l=>l.texte).join("\n")),scene(id).attendu);
 assert.throws(()=>js(scene("nom").code("js").map(l=>l.texte).join("\n")),/scor is not defined/);
 assert.equal(js(scene("limite").code("js").map(l=>l.texte).join("\n")),"refus");assert.equal(js(scene("oubli-retour").code("js").map(l=>l.texte).join("\n")),"undefined");
 assert.deepEqual(scene("tri-tarif").valeurs.map(scene("tri-tarif").vrai),[true,false,false,false]);assert.equal(String(scene("machine").regle(7)),scene("deviner").choix[scene("deviner").bonne]);
 assert.equal(js(scene("trop-loin").code("js").map(l=>l.texte).join("\n")),"NaN");
});

test("every scene is complete in all its languages",()=>{
 for(const [id,l] of Object.entries(lecons)){
  assert.equal(new Set(l.scenes.map(s=>s.id)).size,l.scenes.length);assert.ok(l.suite===null||lecons[l.suite],id);
  for(const s of l.scenes)for(const lang of languesDe(l)){
   if(s.type==="bug")assert.equal(s.code(lang).filter(x=>x.cle===(s.cle||"bug")).length,1,s.id+lang);
   if(s.type==="ordre")for(const c of s.cles)assert.equal(s.code(lang).filter(x=>x.cle===c).length,1);
   if(s.type==="ecrire"){assert.ok(s.indice[lang]);assert.ok(s.cas.length>=2,"a hard-coded answer must fail");assert.notEqual(s.attendu(s.cas[0]),s.attendu(s.cas[1]));}
   if(s.type==="completer")assert.equal(s.gabarit[lang].filter(Number.isInteger).length,2);
   if(s.type==="expliquer")assert.ok(s.facons.length>=3,"several distinct explanations");
  }
 }
});

test("condition, while and function traces agree with real execution",()=>{
 for(const [id,trace,series] of [["suivre-tarif",traceTarif,[[8],[11],[12],[20],[0]]],["suivre-manege",traceManege,[[10,1],[10,0],[7,1],[8,1],[0,0]]],["suivre-epargne",traceEpargne,[[2,6],[2,2],[19,20],[20,2]]],["suivre-triple",traceTriple,[[4],[0],[20]]],["suivre-lettre",traceLettre,[[0],[4]]],["suivre-panier",tracePanier,[[3,8],[0,0],[20,20]]],["suivre-lampe",traceLampe,[[12,4],[1,1],[20,20]]]])for(const v of series){
  const attendu=js(scene(id).code("js")(v).map(l=>l.texte).join("\n"));
  for(const [lang] of langages){if(!languesDe(Object.values(lecons).find(l=>l.scenes.includes(scene(id)))).includes(lang))continue;const t=trace(v,lang),cles=new Set(scene(id).code(lang)(v).map(l=>l.cle));assert.equal(t.at(-1).sortie,attendu,id+v);for(const p of t)assert.ok(cles.has(p.cle),id+lang+p.cle);}
 }
 assert.equal(traceTarif([12]).some(p=>p.cle==="reduc"),false,"a skipped line is never shown as executed");
});

test("model answers pass every case, wrong tokens and hard-coded answers fail",()=>{
 for(const l of Object.values(lecons))for(const s of l.scenes){
  if(s.solution&&s.type==="ecrire"&&languesDe(l).includes("js"))for(const v of s.cas)assert.equal(js(s.assemble("js",v,s.solution.js)),s.attendu(v),s.id+v);
  if(s.type==="completer"&&languesDe(l).includes("js")){const remplir=c=>s.gabarit.js.map(p=>typeof p==="string"?p:(s.jetons.js||s.jetons)[c[p]]).join("");for(const v of s.cas)assert.equal(js(s.assemble("js",v,remplir(s.solution))),s.attendu(v),s.id+v);assert.ok(s.cas.some(v=>js(s.assemble("js",v,remplir([1,s.solution[1]])))!==s.attendu(v)),s.id);}
 }
});

test("the new hands-on scenes reach their goal and explain known mistakes",()=>{
 for(const l of Object.values(lecons))for(const s of l.scenes.filter(x=>x.type==="atelier")){assert.notDeepEqual(s.depart,s.but);assert.deepEqual(s.solution.reduce((e,i)=>s.actions[i].faire(e),s.depart),s.but,s.id);for(const a of s.actions)for(const lang of languesDe(l))assert.ok(a.code[lang]);
  // Le code montré sous chaque action fait vraiment ce que l'écran affiche.
  for(const a of s.actions)assert.equal(js("const "+s.nom+"="+JSON.stringify(s.depart)+";"+a.code.js+"console.log(JSON.stringify("+s.nom+"))"),JSON.stringify(a.faire(s.depart)));}
 assert.deepEqual(scene("toutes-les-a").valeurs.flatMap((x,i)=>x==="a"?[i]:[]),scene("toutes-les-a").bonnes);assert.equal(scene("troisieme").valeurs[2],"g");
 assert.throws(()=>js(scene("guillemets").code("js").map(l=>l.texte).join("\n")),/Paris is not defined/);for(const id of ["case-disparue","champ-faux"])assert.equal(js(scene(id).code("js").map(l=>l.texte).join("\n")),"undefined");
 assert.match(diagnostic(scene("seul-lettres"),["renne"],"5"),/Toutes les lettres/);assert.match(diagnostic(scene("seul-lettres"),["renne"],"1"),/un tour trop tôt/);
 assert.match(diagnostic(scene("seul-bons"),[12,4,15,10,8],"12\n15"),/>=/);assert.match(diagnostic(scene("seul-bons"),[12,4,15,10,8],"0\n2\n3"),/numéros/);assert.match(diagnostic(scene("seul-bons"),[12,4],""),/bons est resté vide/);
 assert.match(diagnostic(scene("seul-promo"),[30,10],"25"),/exactement 10/);assert.match(expliquerErreur("KeyError: 'pri'"),/« pri »/);assert.match(expliquerErreur("AttributeError: 'dict' object has no attribute 'prix'"),/crochets/);assert.match(expliquerErreur("6:4: error: unknown struct field"),/champ/);
});

test("independent lines may be swapped, dependent ones may not",()=>{
 const s=scene("ranger-epargne"),bon=[...s.cles];assert.ok(ordreJuste(s,bon).every(Boolean));
 assert.ok(ordreJuste(s,["semaines","argent","test","compte","ajout","sortie"]).every(Boolean));assert.equal(ordreJuste(s,["argent","test","semaines","ajout","compte","sortie"]).every(Boolean),false);
 for(const l of Object.values(lecons))for(const o of l.scenes.filter(x=>x.libres))for(const g of o.libres){const i=g.map(c=>o.cles.indexOf(c)).sort((a,b)=>a-b);assert.ok(i[0]>=0&&i.at(-1)-i[0]===i.length-1,"a free group is contiguous");}
});

test("an endless program is explained as a program problem, a missing engine is not",()=>{
 assert.equal(sansFin({ok:false,error:"Temps limite atteint : compilation ou boucle interrompue."}),true);assert.equal(sansFin({ok:false,error:"Temps d’exécution dépassé."}),true);assert.equal(sansFin({ok:false,error:"Chargement du moteur trop long."}),false);assert.equal(sansFin({ok:true}),false);
 assert.match(expliquerErreur("Temps limite atteint"),/ne jamais s’arrêter/);assert.match(diagnostic(scene("seul-livraison"),[50],"5"),/>=/);assert.match(diagnostic(scene("seul-perimetre"),[3,4],"None"),/return/);assert.match(diagnostic(scene("seul-perimetre"),[3,4],"12"),/aire/);
});

test("the SQL trace filters the table it shows and names its usual mistakes",()=>{
 for(const seuil of [0,3,5,15]){const t=traceRequete([seuil]),fin=t.at(-1);assert.deepEqual(fin.sortie.split("\n").filter(Boolean),stockA.filter(([,q])=>q<seuil).map(([n])=>n));assert.equal(fin.table.gardees.length+fin.table.ecartees.length,stockA.length);}
 const s=scene("seul-requete"),bon=s.attendu(stockA);assert.equal(bon,"Ecran | 0\nWebcam | 2\nSouris | 3");
 assert.match(diagnostic(s,stockA,"Ecran\nWebcam\nSouris"),/une seule colonne/);assert.match(diagnostic(s,stockA,"Souris | 3\nEcran | 0\nWebcam | 2"),/ORDER BY/);assert.match(diagnostic(s,stockA,formaterTable({values:stockA})),/WHERE/);assert.match(diagnostic(s,stockA,""),/aucune ligne/);
 assert.notEqual(scene("compter").attendu(stockA),scene("compter").attendu(stockB));assert.match(expliquerErreur("no such column: prix"),/« prix »/);assert.match(expliquerErreur('near "FORM": syntax error'),/« FORM »/);
});

test("a single-language lesson never replaces the learner's language",()=>{
 assert.deepEqual(languesDe(lecons.sql),["sql"]);assert.deepEqual(languesDe(lecons.boucles),["js","python","c"]);const source=readFileSync("campus/lecon/lecon.mjs","utf8");assert.match(source,/if\(!lecon\.langues\)donnees\.langage=langage/);
 assert.match(source,/setAttribute\("sandbox","allow-same-origin"\)/);assert.doesNotMatch(source,/allow-same-origin[^"]*allow-scripts|allow-scripts[^"]*allow-same-origin/,"a readable page may never run scripts");
});

test("route chapters link only to existing chapters and lessons",()=>{
 const reels=l=>pathModel([],[],l).groups.map(g=>g.id);let liens=0;
 for(const l of ["c","python","js","sql","web"])for(const g of reels(l))for(const x of leconsDuChapitre(l,g)){liens++;assert.ok(lecons[x.id]);assert.match(x.href,new RegExp("lang="+l));}
 assert.equal(liens,32,"every declared chapter exists in the route");assert.deepEqual(leconsDuChapitre("sql","patterns"),[]);
});

test("a recognised mistake is named from the real output, an unknown one is not invented",()=>{
 const s=scene("seul-total"),v=[4,9,7,2,6],dire=n=>diagnostic(s,v,String(n));
 assert.match(dire(6),/remplacé/);assert.match(dire(22),/dernière note/);assert.match(dire(24),/première note/);assert.match(dire(10),/numéros des cases/);assert.match(dire(0),/resté à 0/);assert.match(dire(NaN),/n’existe pas/);assert.match(dire(""),/Rien/);assert.match(dire(999),/Compare les deux valeurs/);
 assert.match(diagnostic(scene("seul-prix"),[12,3],"15"),/multiplie/);
 assert.match(expliquerErreur("NameError: name 'scor' is not defined"),/« scor »/);assert.match(expliquerErreur("IndexError: list index out of range"),/taille moins 1/);assert.match(expliquerErreur("boom"),/avant la fin/);
});

test("a missed question returns once before the end and never rewrites the first result",()=>{
 const e=nouvelEtat("boucles"),n=e.file.length,q=scene("case");noter(e,q,false);noter(e,q,true);noter(e,q,false);
 assert.equal(e.file.length,n+1);assert.equal(e.file.at(-1),"case");assert.equal(e.premiers.case,false);assert.equal(reessayables.has("ecrire"),false);
 for(let i=0;i<e.file.length;i++)avancer(e);assert.equal(e.termine,true);avancer(e);assert.equal(e.position,e.file.length);
 const b=bilan("boucles",e);assert.equal(b.seul,0);assert.ok(b.aRevoir.includes(q.titre));
});

test("help and skipped scenes are never reported as unaided success",()=>{
 const e=nouvelEtat("premiers-pas");for(const s of lecons["premiers-pas"].scenes)noter(e,s,true);const plein=bilan("premiers-pas",e);assert.equal(plein.seul,plein.total);
 e.aides.push("seul-prix");e.passes.push("ordre");assert.equal(bilan("premiers-pas",e).seul,plein.total-2);
});

test("saved state round-trips and damaged state falls back to a fresh lesson",()=>{
 const m=new Map(),s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};const e=nouvelEtat("premiers-pas");avancer(e);assert.equal(ecrireLecons(s,{langage:"c",lecons:{"premiers-pas":e}}),true);assert.deepEqual(lireLecons(s),{langage:"c",lecons:{"premiers-pas":e}});
 for(const brut of ["{","null","[]",'{"langage":"cobol","lecons":{"premiers-pas":{"file":["inconnue"],"position":0}}}','{"lecons":{"premiers-pas":{"file":["ordre"],"position":9}}}']){m.set(cleLecons,brut);assert.deepEqual(lireLecons(s),{langage:"js",lecons:{}});}
 assert.equal(etatValide("premiers-pas",{file:["ordre"],position:-1}),null);assert.deepEqual(lireLecons(null).lecons,{});assert.equal(ecrireLecons({setItem(){throw Error("quota");}},{}),false);
});

test("home proposes the first lesson to beginners and leaves experienced learners where they were",()=>{
 const vide=prochaineLecon({lecons:{}}),mission={title:"Boucles",language:"c"};
 const debut=homeModel({mission,lecon:vide});assert.equal(debut.mode,"lecon");assert.equal(debut.id,"premiers-pas");assert.match(debut.label,/sans rien connaître/);
 assert.equal(homeModel({mission,lecon:vide,solved:4}).mode,"resume","existing progress wins over the beginner lesson");
 const fini={...nouvelEtat("premiers-pas"),termine:true},suite=prochaineLecon({lecons:{"premiers-pas":fini}});assert.equal(suite.id,"conditions","if is taught before the loop that uses it");assert.equal(homeModel({mission,lecon:suite,solved:4}).mode,"lecon");
 assert.equal(homeModel({mission,lecon:suite,adventure:{title:"Stock"}}).title,"Stock");
 assert.equal(prochaineLecon({lecons:Object.fromEntries(Object.keys(lecons).map(id=>[id,{...nouvelEtat(id),termine:true}]))}),null);
});

test("Python batch output is split per case and partial output is refused",()=>{
 assert.match(groupePython(['print("a\\n")']),/json\.loads/);
 const r=lireGroupePython("<<<campus-cas>>>\n5\n<<<campus-cas>>>\n1\n<<<campus-erreur>>>NameError: x\n",2);assert.deepEqual(r.map(x=>x.ok),[true,false]);assert.equal(r[0].sortie,"5");assert.equal(r[1].erreur,"NameError: x");assert.equal(lireGroupePython("<<<campus-cas>>>\n5",2),null);
});

test("shared palette keeps text readable on every surface it is used on",()=>{
 const css=readFileSync("campus/ui.css","utf8"),t=n=>css.match(new RegExp("--n-"+n+":(#[0-9a-f]{6})"))[1],lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2];},ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05);};
 for(const [texte,fonds] of Object.entries({encre:["fond","surface","change","change-clair","corail-clair","juste-clair","nox"],doux:["fond","surface","trait"],action:["fond","surface"],corail:["surface","fond"],"nuit-encre":["nuit","nuit-2"],"nuit-doux":["nuit","nuit-2"]}))for(const f of fonds)assert.ok(ratio(t(texte),t(f))>=4.5,texte+" / "+f+" "+ratio(t(texte),t(f)).toFixed(2));
});

test("the static first screen already shows what the home model gives a new learner",()=>{
 const html=readFileSync("campus/index.html","utf8"),d=homeModel({mission:{title:"x",language:"c"},lecon:prochaineLecon({lecons:{}})});
 for(const texte of [d.label,d.title,d.description,d.action])assert.ok(html.includes(">"+texte+"<"),texte);
 for(const [,nom,reste] of html.matchAll(/data-play-panel="(\w+)"([^>]*)>/g))assert.equal(/ hidden/.test(reste),!["home","worlds"].includes(nom),nom);
});

test("and, or and remainder say what they do, and name the usual mistake",()=>{
 const s=scene("seul-offerte"),tri=scene("tri-manege"),regle=scene("machine-reste");assert.deepEqual(tri.valeurs.map(tri.vrai),[true,false,false,false]);assert.deepEqual([6,7,8,9].map(regle.regle),[0,1,2,0]);
 assert.equal(js(scene("mauvais-lien").code("js").map(l=>l.texte).join("\n")),"10","the wrong link really refuses everyone");
 assert.match(diagnostic(s,[80,15],"0"),/trop loin.*«.et.»/);assert.match(diagnostic(s,[20,3],"0"),/trop petit.*«.et.»/);assert.match(diagnostic(s,[50,9],"5"),/>=/);
 const ou=s.solution.js.replace("&&","||");assert.ok(s.cas.some(v=>js(s.assemble("js",v,ou))!==s.attendu(v)),"or instead of and is caught");
});

test("code is shown with the signs the learner has to type",()=>{
 const feuilles=["campus/design-v11-shared.css","campus/design-v11.css","campus/ui.css"];
 for(const f of feuilles)assert.match(readFileSync(f,"utf8"),/\*,::before,::after,::placeholder\{font-variant-ligatures:none!important\}/,f);
});
test("the very first lesson runs real code by its second scene, in every language",()=>{
 const [,deux]=lecons["premiers-pas"].scenes;assert.equal(deux.type,"executer");
 for(const l of ["js","python","c"])for(const mot of deux.attendu.split("\n"))assert.ok(deux.code(l).some(x=>x.texte.includes(mot)),l+" "+mot);
});
