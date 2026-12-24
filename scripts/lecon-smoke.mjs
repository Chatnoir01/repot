// Joue les leçons de bout en bout dans un vrai navigateur, avec les vrais moteurs.
// LECON_LANGAGES=js,c,python (python télécharge son moteur depuis le CDN versionné).
import {chromium} from "playwright";import {spawn} from "node:child_process";import {mkdir} from "node:fs/promises";import assert from "node:assert/strict";
import {lecons} from "../campus/lecon/lecons.mjs";
import {projetApres} from "../campus/lecon/projets.mjs";
const base="http://127.0.0.1:8803/campus/",server=spawn("python3",["-m","http.server","8803","--bind","127.0.0.1"],{stdio:"ignore"});let browser;
const solutions={
 "seul-prix":{js:"const total = prix * quantite;",python:"total = prix * quantite",c:"  int total = prix * quantite;"},
 "seul-total":{js:"for (let i = 0; i < 5; i++) {\n  total = total + notes[i];\n}",python:"for i in range(5):\n    total = total + notes[i]",c:"  for (i = 0; i < 5; i++) {\n    total = total + notes[i];\n  }"}
};
const fausse={js:"for (let i = 0; i < 5; i++) {\n  total = notes[i];\n}",python:"for i in range(5):\n    total = notes[i]",c:"  for (i = 0; i < 5; i++) {\n    total = notes[i];\n  }"};
async function jouer(choisi,largeur,hauteur,complet){
 let langage=choisi;
 const contexte=await browser.newContext({viewport:{width:largeur,height:hauteur},hasTouch:largeur<700,isMobile:largeur<700,reducedMotion:"reduce"}),p=await contexte.newPage(),erreurs=[];p.on("pageerror",e=>erreurs.push(e.message));
 const nom=langage+"-"+largeur,valider=p.locator("#valider"),retour=p.locator("#retour");let actions=0;const clic=async l=>{actions++;await l.click();};
 const controle=async etape=>{const m=await p.evaluate(()=>{const v=document.querySelector("#valider").getBoundingClientRect(),petits=[...document.querySelectorAll("button,select,a")].filter(e=>e.getClientRects().length&&(e.getBoundingClientRect().height<43.5)).map(e=>e.className+":"+e.textContent);return {deborde:document.documentElement.scrollWidth-innerWidth,interne:document.querySelector("#scene").scrollWidth-document.querySelector("#scene").clientWidth,visible:v.top>=0&&v.bottom<=innerHeight,petits};});assert.ok(m.deborde<=0&&m.interne<=1,"débordement "+etape+" "+JSON.stringify(m));assert.ok(m.visible,"action principale hors écran : "+etape);assert.ok(await p.evaluate(()=>[...document.querySelectorAll(".code")].every(c=>c.scrollWidth<=c.clientWidth+1)),"code caché à droite : "+etape);assert.deepEqual(m.petits,[],"cibles trop petites : "+etape);
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll(".reponse")].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent)),[],"texte hors du bouton : "+etape);};
 const ensemble=etape=>toutVisible(p,etape);
 await p.goto(base);const depart=Date.now();await p.locator("#home-resume").waitFor();assert.match(await p.locator("#home-activity-title").textContent(),/Donner des ordres/);
 await clic(p.locator("#home-resume"));await p.locator("#scene h1").waitFor();await p.locator(".reponse").first().waitFor();
 console.log(nom,"premier exercice :",actions,"action,",Date.now()-depart,"ms");assert.equal(actions,1,"un débutant atteint son premier exercice en une action");
 if(langage!=="js")await p.locator("#langage").selectOption(langage);
 for(const [id,lecon] of Object.entries(lecons)){
  const admis=!lecon.langues||lecon.langues.includes(choisi);if(!admis&&!complet)break;
  langage=admis?choisi:lecon.langues[0];
  if(id!=="premiers-pas")assert.match(p.url(),new RegExp("l="+id));
  const vues=new Set();let essaiFaux=false;
  for(let tour=0;tour<40;tour++){
   const type=await p.locator("body").getAttribute("data-type");if(type==="fin")break;
   const titre=await p.locator("#scene h1").textContent(),s=lecon.scenes.find(x=>x.titre===titre);assert.ok(s,"scène inconnue "+titre);const etape=nom+" "+s.id;
   await controle(etape);if(!vues.has(s.id))await p.screenshot({path:"design-screenshots/lecon-"+nom+"-"+id+"-"+s.id+".png"});
   const premiere=!vues.has(s.id);vues.add(s.id);
   if(type==="choix"){const erreur=s.id==="retrait"&&premiere;await clic(p.locator(".reponse").nth(erreur?(s.bonne+1)%s.choix.length:s.bonne));await clic(valider);assert.equal(await retour.getAttribute("data-ton"),erreur?"faux":"juste");if(erreur){essaiFaux=true;assert.match(await retour.textContent(),/reviendra à la fin/);await p.screenshot({path:"design-screenshots/lecon-"+nom+"-erreur.png"});}await controle(etape+" retour");await clic(valider);}
   else if(type==="expliquer"){const avant=await p.locator(".explication").textContent();await clic(p.getByRole("button",{name:"Expliquer autrement"}));assert.notEqual(await p.locator(".explication").textContent(),avant);await clic(valider);}
   else if(type==="case"){for(const i of s.bonnes||[s.bonne])await clic(p.locator(".case button").nth(i));await clic(valider);assert.equal(await retour.getAttribute("data-ton"),"juste");await clic(valider);}
   else if(type==="bug"){await clic(p.locator('.code li[data-cle="'+(s.cle||"bug")+'"] button'));await clic(valider);assert.equal(await retour.getAttribute("data-ton"),"juste");await clic(valider);}
   else if(type==="lignes"){for(const [i,l] of s.lignes.entries())if(s.vrai(l))await clic(p.locator(".lignes-table button").nth(i));await clic(valider);assert.equal(await retour.getAttribute("data-ton"),"juste");await clic(valider);}
   else if(type==="regler"){assert.ok(await valider.isDisabled());await clic(p.locator(".rond").nth(3));await p.waitForFunction(()=>{const f=document.querySelector(".apercu iframe"),b=f?.contentDocument?.querySelector("button");return b&&f.contentWindow.getComputedStyle(b).borderRadius==="4px";});await clic(valider);}
   else if(type==="essai"){assert.ok(await valider.isDisabled());await p.locator("textarea").fill(s.solution);await p.waitForFunction(()=>!document.querySelector("#valider").disabled);await controle(etape+" essai");await clic(valider);}
   else if(type==="page"){await p.locator("textarea").fill(s.presque);await clic(valider);await retour.waitFor();assert.equal(await retour.getAttribute("data-ton"),"faux");await controle(etape+" écart");await p.screenshot({path:"design-screenshots/lecon-"+nom+"-"+s.id+"-ecart.png"});await p.locator("textarea").fill(s.solution);await clic(valider);await p.waitForFunction(()=>document.querySelector("#valider").textContent==="Continuer");assert.equal(await retour.getAttribute("data-ton"),"juste",etape);assert.ok(await p.locator(".apercu iframe").evaluate(f=>f.clientHeight>=f.contentDocument.documentElement.scrollHeight),"la page est visible en entier");await p.screenshot({path:"design-screenshots/lecon-"+nom+"-"+s.id+"-reussi.png"});await clic(valider);}
   else if(type==="tri"){for(const [i,v] of s.valeurs.entries())await clic(p.locator(".tri li").nth(i).locator("button").nth(s.vrai(v)?0:1));await clic(valider);assert.equal(await retour.getAttribute("data-ton"),"juste");await clic(valider);}
   else if(type==="tantque"){await clic(p.locator(".choix button").nth(1));assert.ok(await valider.isDisabled(),"s’arrêter trop tôt ne termine pas la scène");for(let i=0;i<3;i++)await clic(p.locator(".choix button").first());await clic(p.locator(".choix button").nth(1));await clic(valider);}
   else if(type==="atelier"){assert.ok(await valider.isDisabled());await clic(p.locator(".actions button").nth(s.solution[0]));await clic(p.getByRole("button",{name:"Recommencer"}));for(const i of s.solution)await clic(p.locator(".actions button").nth(i));await controle(etape+" atteint");await p.screenshot({path:"design-screenshots/lecon-"+nom+"-"+s.id+"-atteint.png"});await clic(valider);}
   else if(type==="empiler"){const etapes=s.etapes(langage),rang=g=>s.gestes.findIndex(x=>x[0]===g),b=p.locator(".actions button");assert.ok(await valider.isDisabled());await clic(b.nth((rang(etapes[0].geste)+1)%3));assert.equal(await p.locator(".trace-note").textContent(),etapes[0].aide,"un mauvais geste est expliqué");
    for(const e of etapes){assert.equal(await p.locator(".cadres li").count(),e.pile.length,etape+" "+e.cle);await clic(b.nth(rang(e.geste)));await controle(etape+" "+e.cle);if(e!==etapes.at(-1))await ensemble(etape+" "+e.cle);if(e.cle==="c1")await p.screenshot({path:"design-screenshots/lecon-"+nom+"-"+s.id+"-pile.png"});}assert.equal(await p.locator(".memoire .ecran").textContent(),etapes.map(e=>e.sortie).filter(Boolean).join("\n"));await clic(valider);}
   else if(type==="partage"){const b=p.locator(".actions button");assert.ok(await valider.isDisabled());await clic(b.first());assert.match(await p.locator(".trace-note").textContent(),/t n’a pas bougé/);assert.ok(await valider.isDisabled());for(const i of s.solution)await clic(b.nth(i));await controle(etape+" atteint");await p.screenshot({path:"design-screenshots/lecon-"+nom+"-"+s.id+"-atteint.png"});await clic(valider);}
   else if(type==="machine"){for(let i=0;i<3;i++)await clic(p.locator(".jeton").nth(i));assert.deepEqual(await p.locator(".essais li").allTextContents(),s.entrees.slice(0,3).map(n=>n+" → "+s.regle(n)));await clic(valider);}
   else if(type==="cagnotte"){for(let i=0;i<4;i++)await clic(p.locator(".jeton:enabled").first());assert.equal(await p.locator(".pot").textContent(),"28 €");await clic(valider);}
   else if(type==="trace"){await clic(p.locator(".rond").nth(1));while(await valider.textContent()!=="Continuer"){await clic(valider);await controle(etape);if(!s.grille)await ensemble(etape);}assert.equal(await p.locator(".memoire .ecran").textContent(),s.trace(s.valeurs.map((v,i)=>i?v:v+1),langage).at(-1).sortie);await p.screenshot({path:"design-screenshots/lecon-"+nom+"-"+id+"-"+s.id+"-fin.png"});await clic(valider);}
   else if(type==="ordre"){const lignes=s.code(langage);for(const cle of s.cles){const t=lignes.find(l=>l.cle===cle).texte.trim();await clic(p.locator(".ligne-libre").filter({hasText:t}).first());}await clic(valider);assert.equal(await retour.getAttribute("data-ton"),"juste",etape);await clic(valider);}
   else if(type==="executer"){await clic(valider);await p.waitForFunction(()=>document.querySelector("#valider").textContent==="Continuer",null,{timeout:120000});assert.equal(await p.locator(".ecran").textContent(),s.attendu,etape);await clic(valider);}
   else if(type==="completer"){await clic(p.locator(".ligne-libre").nth(1));await clic(p.locator(".ligne-libre").nth(s.solution[1]));await clic(valider);await retour.waitFor({timeout:120000});assert.equal(await retour.getAttribute("data-ton"),"faux");await clic(p.locator(".trou").first());await clic(p.locator(".ligne-libre").nth(s.solution[0]));await clic(valider);await p.waitForFunction(()=>document.querySelector("#valider").textContent==="Continuer",null,{timeout:120000});assert.equal(await retour.getAttribute("data-ton"),"juste");await clic(valider);}
   else if(type==="ecrire"){
    if(s.id==="seul-total"){await p.locator("textarea").fill(fausse[langage]);await clic(valider);await retour.waitFor({timeout:120000});assert.match(await retour.textContent(),/remplacé à chaque tour/);await p.screenshot({path:"design-screenshots/lecon-"+nom+"-diagnostic.png"});assert.equal(await p.locator("textarea").inputValue(),fausse[langage],"le code de l’élève est conservé");}
    await p.locator("textarea").fill((s.solution||solutions[s.id])[langage]);await clic(valider);await p.waitForFunction(()=>document.querySelector("#valider").textContent==="Continuer",null,{timeout:120000});assert.equal(await retour.getAttribute("data-ton"),"juste",etape+" "+await p.locator(".ecran").textContent());await clic(valider);}
   else assert.fail("type non joué "+type);
  }
  assert.equal(await p.locator("body").getAttribute("data-type"),"fin");await controle(nom+" fin");await p.screenshot({path:"design-screenshots/lecon-"+nom+"-"+id+"-bilan.png"});
  assert.equal(vues.size,lecon.scenes.length);if(id==="premiers-pas")assert.ok(essaiFaux);
  assert.equal(await valider.textContent(),"S’entraîner sur cette leçon");
  {const projet=projetApres(id);assert.equal(await p.locator('.lien[href^="?p="]').count(),projet?1:0,"le projet est proposé après sa leçon");}
 if(lecon.suite){await clic(p.locator('.lien[href^="?l="]'));await p.waitForURL(u=>u.search==="?l="+lecon.suite);await p.locator("#scene h1").waitFor();}else await p.goto(base);
 }
 if(!complet)await p.goto(base);langage=choisi;
 await p.locator("#home-resume").waitFor();if(complet)assert.doesNotMatch(await p.locator("#home-activity-title").textContent(),new RegExp(Object.values(lecons).map(l=>l.titre).join("|")),"l’accueil propose la suite");
 assert.equal(await p.locator("#lecons-suivies a").first().textContent(),"Refaire");assert.deepEqual(erreurs,[]);
 // Une boucle sans fin est un problème du programme, jamais une panne annoncée.
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem("devlab-lecon-v1")).langage),choisi,"une leçon à langage imposé ne change pas le choix");
 if(langage==="js"){await p.goto(base+"lecon/index.html?l=tant-que&lang=js");await p.evaluate(()=>{const c="devlab-lecon-v1",d=JSON.parse(localStorage.getItem(c)),e=d.lecons["tant-que"];e.termine=false;e.position=e.file.indexOf("vraie-epargne");localStorage.setItem(c,JSON.stringify(d));});await p.reload();await p.locator("textarea").fill("while (true) {}");await valider.click();await retour.waitFor({timeout:15000});assert.match(await retour.textContent(),/ne jamais s’arrêter/);assert.doesNotMatch(await retour.textContent(),/Ce n’est pas ton code/);}
 // Reprise : quitter au milieu garde la place.
 await p.goto(base+"lecon/index.html?l=premiers-pas");await p.locator(".reponse").nth(1).click();await valider.click();await valider.click();await p.reload();assert.equal(await p.locator("#scene h1").textContent(),lecons["premiers-pas"].scenes[1].titre);
 console.log("PASS",nom,actions,"actions,",((Date.now()-depart)/1000).toFixed(1),"s");await contexte.close();
}
// À chaque pas d’un déroulé, la mémoire, la ligne en cours, la note et les gestes se voient sans défiler.
const toutVisible=async(p,etape)=>{const v=await p.evaluate(()=>{const z=document.querySelector("#scene").getBoundingClientRect(),dans=e=>{const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return r.top>=z.top-1&&r.bottom<=z.bottom+1&&e.contains(document.elementFromPoint(x,y));};return {memoire:[...document.querySelector("#scene .memoire").children].filter(e=>e.getClientRects().length).every(e=>{const r=e.getBoundingClientRect();return r.top>=z.top-1&&r.bottom<=z.bottom+1;}),ligne:[...document.querySelectorAll("#scene [data-actif]")].slice(0,1).every(dans),note:dans(document.querySelector(".trace-note")),gestes:[...document.querySelectorAll(".trois button")].every(dans)};});assert.deepEqual(v,{memoire:true,ligne:true,note:true,gestes:true},"tout se voit ensemble : "+etape);};
// Le plus petit écran, le langage le plus long : chaque déroulé est parcouru jusqu’au bout.
async function serre(langage){
 let pas=0;
 await Promise.all(Object.entries(lecons).filter(([,l])=>!l.langues||l.langues.includes(langage)).map(async([id,l])=>{
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:"reduce"}),p=await c.newPage();await p.goto(base+"404-vide").catch(()=>{});
  for(const [i,s] of l.scenes.entries()){if(!["trace","empiler"].includes(s.type)||s.grille)continue;
   await p.evaluate(([id,file,i,langage])=>localStorage.setItem("devlab-lecon-v1",JSON.stringify({langage,lecons:{[id]:{file,position:i,premiers:{},revus:[],aides:[],passes:[],termine:false}}})),[id,l.scenes.map(s=>s.id),i,langage]);
   await p.goto(base+"lecon/index.html?l="+id);await p.locator(".trace-note").waitFor();
   const etapes=s.type==="empiler"?s.etapes(langage):s.trace(s.valeurs,langage);
   for(const [k,e] of etapes.slice(0,-1).entries()){if(s.type==="empiler")await p.locator(".actions button").nth(s.gestes.findIndex(g=>g[0]===e.geste)).click();else await p.locator("#valider").click();pas++;await toutVisible(p,"320 "+langage+" "+id+"/"+s.id+" pas "+(k+2));}
   await p.screenshot({path:"design-screenshots/serre-"+langage+"-"+s.id+".png"});
  }
  await c.close();
 }));
 console.log("PASS serré",langage,pas,"pas");
}
try{
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 await mkdir("design-screenshots",{recursive:true});browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox"]});
 const langages=(process.env.LECON_LANGAGES||"js,c").split(",");
 for(const l of langages)await serre(l);
 await Promise.all(langages.map((l,i)=>jouer(l,...[[375,667],[1280,800],[390,844]][i%3],i===0)));
}finally{await browser?.close();server.kill();}
