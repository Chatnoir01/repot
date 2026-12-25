// Progression : ce que l'élève a fait dans les leçons s'y lit, et son avancement se garde puis se reprend.
import {chromium} from "playwright";import {spawn} from "node:child_process";import {mkdir,readFile} from "node:fs/promises";import assert from "node:assert/strict";
import {nouvelEtat} from "../campus/lecon/lecons.mjs";import {noterReponse,JOUR} from "../campus/lecon/entrainement.mjs";import {nouveauProjet} from "../campus/lecon/projets.mjs";
import {missions} from "../campus/play/game.mjs";
const STOCK=missions.find(q=>q.id==="sql-stock"),TITRE=STOCK.title,BONNE=STOCK.correct;
const base="http://127.0.0.1:8811/campus/index.html",server=spawn("python3",["-m","http.server","8811","--bind","127.0.0.1"],{stdio:"ignore"});let browser;
const finie=id=>({...nouvelEtat(id),position:nouvelEtat(id).file.length,termine:true});
function avancement(){
 const e={comp:{},jours:[]},t=Date.now();
 for(const [age,id,juste] of [[14,"boucle",true],[12,"boucle",true],[3,"boucle",true],[0,"variable",true],[0,"case",false],[5,"ecrire-calcul",true]])noterReponse(e,id,juste,{maintenant:t-age*JOUR-1000});
 return {"devlab-lecon-v1":JSON.stringify({langage:"python",lecons:{"premiers-pas":finie("premiers-pas"),boucles:finie("boucles")}}),"devlab-entrainement-v1":JSON.stringify(e),"devlab-play-review-v1":JSON.stringify({version:1,items:{"sql-stock":{at:t-2*JOUR,due:t-JOUR,level:1,correct:true,assisted:false},f25:{at:t-2*JOUR,due:t-JOUR,level:1,correct:true,assisted:false}}}),"devlab-projets-v1":JSON.stringify({cagnotte:{...nouveauProjet("cagnotte"),position:2,codes:{total:"for don in dons:\n    total += don"}}})};
}
async function parcours(largeur,hauteur){
 const contexte=await browser.newContext({viewport:{width:largeur,height:hauteur},hasTouch:largeur<700,isMobile:largeur<700,reducedMotion:"reduce",acceptDownloads:true}),p=await contexte.newPage(),pannes=[],ou="à "+largeur;p.on("pageerror",e=>pannes.push(e.message));
 const zone=p.locator("#competences"),carte=p.locator("#sauvegarde"),message=carte.locator("[data-sauvegarde=message]"),accord=carte.locator("[data-sauvegarde=accord]");
 const ouvrir=async()=>{await p.goto(base+"#play-progress-title");await p.reload();await zone.locator("h2").first().waitFor();};
 const controle=async nom=>{
  const m=await p.evaluate(()=>({x:document.documentElement.scrollWidth-innerWidth,petits:[...document.querySelectorAll("#competences :is(a,summary,button),#sauvegarde button")].filter(b=>b.offsetParent&&b.getBoundingClientRect().height<44).map(b=>b.textContent)}));
  assert.ok(m.x<=0,nom+" déborde de "+m.x);assert.deepEqual(m.petits,[],nom);
 };
 const choisir=(nom,texte)=>carte.locator("[data-sauvegarde=fichier]").setInputFiles({name:nom,mimeType:"application/json",buffer:Buffer.from(texte)});
 await ouvrir();assert.match(await zone.textContent(),/Rien d’enregistré/);await carte.getByRole("button",{name:"Télécharger ma sauvegarde"}).click();const vide=await message.textContent();assert.ok(vide,"une réponse visible");
 const donnees=avancement();await p.evaluate(d=>{for(const [k,v] of Object.entries(d))localStorage.setItem(k,v);},donnees);await ouvrir();
 assert.match(await zone.locator(".comp-resume").textContent(),/1 retenue dans la durée, 2 réussies sans aide, 1 réutilisée dans un projet/);
 // Une seule liste : le quiz f25 rejoint « Écrire dans une boucle », le quiz SQL garde sa ligne.
 assert.deepEqual(await zone.locator(".comp-reprendre li").evaluateAll(l=>l.map(x=>x.textContent)),["Lire une case de tableauBoucles et tableaux · dernier essai à corriger","Écrire un calculDonner des ordres à un ordinateur · révision prévue",TITRE+"SQL · révision prévue","Écrire dans une boucleBoucles et tableaux · pas encore entraînée"]);
 assert.equal(await zone.locator(".comp-commencer").getAttribute("href"),"lecon/index.html?s=jour");await zone.locator(".comp-reprendre summary").click();
 await p.goto(base+"#campus-home");await p.reload();const jour=p.locator(".chemin-seance");await jour.locator("a").first().waitFor();assert.match(await jour.textContent(),/4 notions à revoir, dont 1 dans d’autres exercices/);await controle(ou+" accueil");await jour.screenshot({path:"design-screenshots/revision-accueil-"+largeur+".png"});await jour.getByRole("link",{name:"Voir la liste"}).click();await zone.locator(".comp-reprendre").waitFor();
 await zone.locator(".comp-reprendre a",{hasText:TITRE}).click();await p.locator("#play-question").waitFor();assert.match(await p.locator("#play-kind").textContent(),/RÉVISION · SQL/);assert.equal(await p.locator("#play-review-bubble").textContent(),"4");
 await p.locator('#play-options button[data-option="'+BONNE+'"]').click();await p.locator("#play-check").click();assert.equal(await p.locator("#play-review-bubble").textContent(),"3","la réponse retire la ligne");await p.evaluate(d=>{for(const [k,v] of Object.entries(d))localStorage.setItem(k,v);for(const k of Object.keys(localStorage))if(!(k in d))localStorage.removeItem(k);},donnees);await ouvrir();
 const boucles=zone.locator("details.comp-chapitre",{hasText:"Boucles et tableaux"});await boucles.locator("summary").click();assert.match(await boucles.textContent(),/Prévoir une boucleRetenue dans la durée/);assert.match(await boucles.textContent(),/Écrire dans une boucleEn cours · réutilisée dans « Une cagnotte entre amis »/);
 await controle(ou+" progression");await p.screenshot({path:"design-screenshots/progression-"+largeur+".png",fullPage:true});
 const [fichier]=await Promise.all([p.waitForEvent("download"),carte.getByRole("button",{name:"Télécharger ma sauvegarde"}).click()]);assert.match(fichier.suggestedFilename(),/^campus-avancement-\d{4}-\d\d-\d\d\.json$/);
 const texte=await readFile(await fichier.path(),"utf8");for(const [k,v] of Object.entries(donnees))assert.equal(JSON.parse(texte).donnees[k],v,k);
 // Un autre appareil, avec un autre avancement.
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem("devlab-play-v2","ancien");localStorage.setItem("autre-site","reste");});await ouvrir();
 await choisir("photo.json","pas du json");assert.match(await message.textContent(),/abîmé/);assert.ok(await accord.isHidden());
 await choisir("s.json",texte);await accord.waitFor();assert.match(await accord.textContent(),/2 leçons terminées, 4 notions travaillées, 1 projet commencé/);assert.match(await accord.textContent(),/0 leçon terminée/);assert.equal(await p.evaluate(()=>document.activeElement.dataset.sauvegarde),"titre");await controle(ou+" accord");await accord.scrollIntoViewIfNeeded();await p.screenshot({path:"design-screenshots/sauvegarde-"+largeur+".png"});
 await accord.getByRole("button",{name:"Annuler"}).click();assert.equal(await p.evaluate(()=>localStorage.getItem("devlab-play-v2")),"ancien","annuler ne change rien");
 await choisir("s.json",texte);await accord.waitFor();await Promise.all([p.waitForEvent("load"),accord.getByRole("button",{name:"Remplacer"}).click()]);await zone.locator(".comp-resume").waitFor();
 const apres=await p.evaluate(()=>({...localStorage}));for(const [k,v] of Object.entries(donnees))assert.equal(apres[k],v,"repris : "+k);assert.equal(apres["autre-site"],"reste");assert.notEqual(apres["devlab-play-v2"],"ancien");
 await zone.locator(".comp-reprendre a").first().click();await p.waitForURL(/lecon\/index\.html\?s=boucles/);await p.locator("#scene").waitFor();
 assert.deepEqual(pannes,[]);await contexte.close();console.log("ok "+largeur);
}
try{
 await mkdir("design-screenshots",{recursive:true});for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox"]});await Promise.all([[320,640],[390,844],[820,1180],[1440,900]].map(x=>parcours(...x)));
}finally{await browser?.close();server.kill();}
