// Les épreuves avec les vrais moteurs : chaque variante, chaque langage, sa solution acceptée et son piège refusé.
import {chromium} from "playwright";import {spawn} from "node:child_process";import {mkdir} from "node:fs/promises";import assert from "node:assert/strict";
import {epreuves,problemes,problemesDe,cleEpreuves} from "../campus/lecon/epreuves.mjs";
const base="http://127.0.0.1:8817/campus/",page0=base+"lecon/index.html",server=spawn("python3",["-m","http.server","8817","--bind","127.0.0.1"],{stdio:"ignore"});let browser;
async function ecran(largeur,hauteur){const c=await browser.newContext({viewport:{width:largeur,height:hauteur},hasTouch:largeur<700,isMobile:largeur<700,reducedMotion:"reduce"}),p=await c.newPage();p.pannes=[];p.on("pageerror",e=>p.pannes.push(e.message));await p.goto(page0);return p;}
async function ouvrir(p,id,langue,k){
 const variantes=Object.fromEntries(problemesDe(id,langue).map(x=>[x,k%problemes[x].variantes.length]));
 await p.evaluate(([cle,d])=>{localStorage.clear();localStorage.setItem(cle,d);},[cleEpreuves,JSON.stringify({[id]:{resultats:{},variantes,cours:{langue,position:0,rendus:{},brouillons:{}}}})]);await p.goto(page0+"?e="+id);
}
const lire=p=>p.evaluate(cle=>JSON.parse(localStorage.getItem(cle)),cleEpreuves);
async function controle(p,ou){
 const m=await p.evaluate(()=>{const vus=[...document.querySelectorAll("button,a,select,textarea")].filter(b=>b.offsetParent&&!b.disabled),q=document.getElementById("valider").getBoundingClientRect(),blocs=[...document.querySelectorAll(".corps>*")].filter(e=>e.offsetHeight&&!e.matches(".nox-fin")).map(e=>[e.className||e.tagName,e.getBoundingClientRect()]);return {x:document.documentElement.scrollWidth-innerWidth,scene:document.getElementById("scene").scrollWidth-document.getElementById("scene").clientWidth,petits:vus.filter(b=>b.getBoundingClientRect().height<43.5).map(b=>b.textContent||b.id),quai:q.bottom<=innerHeight+1&&q.top>0,couverts:blocs.slice(1).filter((b,i)=>b[1].top<blocs[i][1].bottom-1).map(b=>b[0]),indice:/indice/i.test(document.getElementById("scene").textContent)&&!!document.querySelector("textarea")};});
 assert.ok(m.x<=0&&m.scene<=0,ou+" déborde "+JSON.stringify(m));assert.deepEqual(m.petits,[],ou);assert.deepEqual(m.couverts,[],ou);assert.ok(m.quai,ou+" action hors de l’écran");assert.equal(m.indice,false,ou+" aucun indice");
}
const verdict=p=>p.locator("#retour[data-ton=juste],#retour[data-ton=faux]").waitFor({timeout:60000});
async function passer(p,id,langue,k,juste,photo){
 await ouvrir(p,id,langue,k);const liste=problemesDe(id,langue);
 for(const [i,x] of liste.entries()){
  const v=problemes[x].variantes[k%problemes[x].variantes.length],ou=[langue,v.titre,juste?"solution":"piège"].join(" "),code=juste?v.solution:v.pieges;
  assert.equal(await p.locator("h1").textContent(),v.titre);if(!i)await controle(p,ou);
  await p.locator("textarea").fill(typeof code==="string"?code:code[langue]);if(photo&&!i)await p.screenshot({path:"design-screenshots/epreuve-"+photo+"-probleme.png"});
  await p.getByRole("button",{name:/^Rendre/}).click();await verdict(p);
  assert.equal(await p.locator("#retour").getAttribute("data-ton"),juste?"juste":"faux",ou+" "+await p.locator("#scene").textContent());
  assert.equal(await p.locator("details.solution").count(),juste?0:1,ou);await controle(p,ou+" verdict");assert.ok(await p.evaluate(()=>{const n=document.querySelector(".cas,.criteres li").getBoundingClientRect(),q=document.getElementById("quai").getBoundingClientRect();return n.top>=0&&n.bottom<=q.top+1;}),ou+" : les résultats sont cachés par le verdict");if(photo&&!i)await p.screenshot({path:"design-screenshots/epreuve-"+photo+"-verdict.png"});
  await p.locator("#valider").click();
 }
 assert.equal(await p.locator(".resultats li[data-verdict="+(juste?"juste":"faux")+"]").count(),liste.length);await controle(p,"bilan "+id);if(photo)await p.screenshot({path:"design-screenshots/epreuve-"+photo+"-bilan.png"});
}
async function langage(langue,ids,taille,series=[0,1,2]){
 const p=await ecran(...taille);
 for(const id of ids)for(const k of series.filter(k=>k<Math.max(...problemesDe(id,langue).map(x=>problemes[x].variantes.length))))for(const juste of [true,false])await passer(p,id,langue,k,juste,k===0?id+"-"+langue+"-"+taille[0]+(juste?"-ok":"-non"):null);
 assert.deepEqual(p.pannes,[]);await p.context().close();console.log("ok "+langue+" "+ids+" "+series);
}
// Les règles du jeu : essai libre, exemple non compté, une seule remise, reprise, passage confirmé.
async function regles(){
 const p=await ecran(320,640);await p.evaluate(()=>localStorage.clear());await p.goto(page0+"?e=bases&lang=js");await controle(p,"règles");await p.screenshot({path:"design-screenshots/epreuve-regles-320.png"});
 assert.equal(await p.locator("#passer").isHidden(),true);await p.locator("#valider").click();const id=problemesDe("bases","js")[0],etat=async()=>(await lire(p)).bases,v=problemes[id].variantes[(await etat()).variantes[id]];
 await p.locator("textarea").fill("rien du tout");await p.getByRole("button",{name:/^Rendre/}).click();await p.locator("#retour[data-ton=info]").waitFor();assert.match(await p.locator("#retour").textContent(),/Rien n’est compté/);assert.deepEqual((await etat()).resultats,{},"un exemple raté ne compte pas");
 await p.locator("textarea").fill(v.pieges.js);await p.getByRole("button",{name:"Essayer sur l’exemple"}).click();await p.locator("#retour[data-ton=info]").waitFor();assert.match(await p.locator("#retour").textContent(),/L’exemple est bon/);assert.equal(await p.locator(".cas").count(),1,"l’essai ne montre que l’exemple");assert.deepEqual((await etat()).resultats,{});await controle(p,"essai");
 await p.reload();assert.equal(await p.locator("textarea").inputValue(),v.pieges.js,"le code est gardé");
 // Une boucle sans fin doit s'arrêter toute seule et laisser la main.
 await p.locator("textarea").fill("while (true) {}");await p.getByRole("button",{name:"Essayer sur l’exemple"}).click();await p.locator("#retour[data-ton=info]").waitFor({timeout:30000});assert.equal(await p.locator("textarea").isEditable(),true);
 await p.locator("textarea").fill(v.pieges.js);await p.getByRole("button",{name:/^Rendre/}).click();await verdict(p);await p.reload();assert.match(await p.locator(".rappel").textContent(),/Problème 2/,"un problème rendu ne se rejoue pas");assert.equal((await etat()).resultats[id].reussi,false);
 for(let i=1;i<4;i++){await p.locator("#passer").click();assert.equal(Object.keys((await etat()).cours.rendus).length,i,"passer demande confirmation");await controle(p,"passer");await p.getByRole("button",{name:"Oui, passer"}).click();await p.locator("#valider").click();}
 assert.match(await p.locator("h1").textContent(),/Épreuve terminée/);const avant=(await etat()).variantes;await p.getByRole("button",{name:/Recommencer/}).click();const apres=(await etat()).variantes;for(const k of Object.keys(avant))assert.notEqual(avant[k],apres[k],"un autre problème");
 // Le chemin et Progression racontent le même résultat.
 await ouvrir(p,"sql","sql",0);await p.locator("textarea").fill(problemes.trouver.variantes[0].solution.sql);await p.getByRole("button",{name:/^Rendre/}).click();await verdict(p);
 await p.goto(base);const carte=p.locator('.etape.epreuve a[href$="?e=sql"]');await carte.waitFor();assert.match(await carte.textContent(),/en cours/i);assert.equal(await p.locator(".etape.epreuve").count(),5);await carte.scrollIntoViewIfNeeded();await p.screenshot({path:"design-screenshots/epreuve-chemin-320.png"});
 assert.deepEqual(p.pannes,[]);await p.context().close();console.log("ok règles");
}
try{
 await mkdir("design-screenshots",{recursive:true});await new Promise(r=>setTimeout(r,700));
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox"]});
 const deux=["bases","donnees","memoire"];
 // Python est le plus long à démarrer : ses trois séries tournent à côté des autres langages.
 const python=k=>langage("python",deux,[1440,900],[k]);
 await Promise.all([python(0),python(1),python(2),(async()=>{await Promise.all([langage("js",deux,[390,844]),langage("c",deux,[320,640])]);await Promise.all([regles(),langage("sql",["sql"],[390,844]),langage("web",["web"],[390,844])]);})()]);
}finally{await browser?.close();server.kill();}
