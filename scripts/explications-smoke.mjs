// Après une erreur, « Expliquer autrement » : chaque forme s'affiche, se manipule, et une question neuve vérifie.
import {chromium} from "playwright";import {spawn} from "node:child_process";import {mkdir} from "node:fs/promises";import assert from "node:assert/strict";
import {lecons,nouvelEtat,languesDe} from "../campus/lecon/lecons.mjs";
const base="http://127.0.0.1:8813/campus/lecon/index.html",server=spawn("python3",["-m","http.server","8813","--bind","127.0.0.1"],{stdio:"ignore"});let browser;
async function ecran(largeur,hauteur){const c=await browser.newContext({viewport:{width:largeur,height:hauteur},hasTouch:largeur<700,isMobile:largeur<700,reducedMotion:"reduce"}),p=await c.newPage();p.pannes=[];p.on("pageerror",e=>p.pannes.push(e.message));return p;}
async function aller(p,lecon,scene,langage){
 const e=nouvelEtat(lecon);e.position=e.file.indexOf(scene);await p.goto(base);await p.evaluate(d=>localStorage.setItem("devlab-lecon-v1",d),JSON.stringify({langage,lecons:{[lecon]:e}}));await p.goto(base+"?l="+lecon);
}
async function controle(p,ou){
 const m=await p.evaluate(()=>{const d=document.querySelector("dialog.autrement"),c=d.querySelector(":scope>.corps"),r=d.getBoundingClientRect(),v=d.querySelector(":scope>.gestes .principal").getBoundingClientRect();const blocs=[...c.children].filter(e=>e.offsetHeight&&!e.matches(".trace-pied")).map(e=>[e.className||e.tagName,e.getBoundingClientRect()]).sort((a,b)=>a[1].top-b[1].top),couverts=blocs.slice(1).filter((b,i)=>b[1].top<blocs[i][1].bottom-1).map(b=>b[0]);for(const e of c.children)if(e.scrollHeight>e.clientHeight+1&&e.matches("p"))couverts.push("coupé : "+e.className);return {couverts,x:c.scrollWidth-c.clientWidth,page:document.documentElement.scrollWidth-innerWidth,large:r.right-innerWidth,visible:v.bottom<=innerHeight+1&&v.top>0,petits:[...d.querySelectorAll("button")].filter(b=>b.offsetParent&&(b.getBoundingClientRect().height<44||b.getBoundingClientRect().width<44)).map(b=>b.textContent||b.ariaLabel)};});
 assert.ok(m.x<=0&&m.page<=0&&m.large<=1,ou+" déborde "+JSON.stringify(m));assert.ok(m.visible,ou+" action hors de l’écran");assert.deepEqual(m.petits,[],ou);assert.deepEqual(m.couverts,[],ou+" : blocs qui se recouvrent");
}
async function fenetre(p,ou,photo){
 const d=p.locator("dialog.autrement"),clair=d.locator(":scope>.gestes .principal"),autre=d.locator(":scope>.gestes .discret");
 await p.locator("#retour").getByRole("button",{name:"Expliquer autrement"}).click();await d.waitFor();assert.equal(await p.evaluate(()=>document.activeElement.id),"autrement-titre",ou);
 const vues=[];
 for(let i=0;i<7;i++){
  const forme=await d.locator('.forme[aria-pressed="true"]').textContent();vues.push(forme);await controle(p,ou+" "+forme);assert.ok((await d.locator(":scope>.corps").textContent()).trim().length>30,ou+" "+forme+" vide");
  if(forme==="Ligne par ligne"){
   const avance=d.getByRole("button",{name:"Avancer d’une ligne"}),bas=await avance.boundingBox(),limite=await d.locator(":scope>.gestes").boundingBox();assert.ok(bas.y+bas.height<=limite.y+1,ou+" « Avancer » est caché");
   const plus=d.locator(".reglage .rond").last();if(await plus.isEnabled())await plus.click();
   for(let n=0;n<60&&await avance.isEnabled();n++)await avance.click();const [ici,total]=(await d.locator(".compte").textContent()).split(" / ");assert.equal(ici,total,ou);assert.ok(await d.locator(".memoire .ecran").count(),ou+" le résultat s’affiche");await controle(p,ou+" fin du déroulé");
  }
  if(photo)await p.screenshot({path:"design-screenshots/autrement-"+photo+"-"+(i+1)+".png"});
  if(forme==="Question neuve"){await d.locator(".reponse").first().click();await d.locator(".verdict-neuf[data-ton]").waitFor();await controle(p,ou+" verdict");if(photo)await p.screenshot({path:"design-screenshots/autrement-"+photo+"-verdict.png"});await d.getByRole("button",{name:"Une autre question"}).click();assert.equal(await d.locator(".reponse:enabled").count(),await d.locator(".reponse").count());}
  if(await autre.isHidden())break;await autre.click();
 }
 assert.ok(vues.length>=4&&new Set(vues).size===vues.length,ou+" "+vues);
 assert.equal(await d.locator('.forme[data-vue="true"]').count(),vues.length,"les formes vues restent accessibles");return {d,clair,vues};
}
// Une erreur sur une question de chaque leçon, dans un langage et une taille différents à chaque fois.
async function toutes(largeur,hauteur,rang){
 const p=await ecran(largeur,hauteur);
 for(const [i,id] of Object.keys(lecons).entries()){
  const l=lecons[id],langue=languesDe(l)[(i+rang)%languesDe(l).length],s=l.scenes.find((s,k)=>s.type==="choix"&&k>l.scenes.findIndex(x=>x.type==="expliquer")),ou=id+" "+langue+" "+largeur;
  await aller(p,id,s.id,langue);await p.locator(".reponse").nth((s.bonne+1)%s.choix.length).click();await p.locator("#valider").click();
  const avant=await p.evaluate(()=>localStorage.getItem("devlab-entrainement-v1"));
  const {d}=await fenetre(p,ou,largeur===390||id==="conditions"||id==="web"?id+"-"+largeur:null);await p.keyboard.press("Escape");await d.waitFor({state:"detached"});
  assert.match(await p.evaluate(()=>document.activeElement.textContent),/Expliquer autrement/,ou+" le focus revient");assert.equal(await p.evaluate(()=>localStorage.getItem("devlab-entrainement-v1")),avant,"la question neuve ne compte pas");
 }
 assert.deepEqual(p.pannes,[]);await p.context().close();console.log("ok leçons "+largeur);
}
// Un vrai programme faux, jugé par le vrai moteur ; puis la forme qui a aidé passe devant.
async function moteur(){
 const p=await ecran(390,844);await aller(p,"boucles","seul-total","js");await p.locator("textarea").fill("console.log(12);");await p.locator("#valider").click();await p.locator("#retour[data-ton=faux]").waitFor({timeout:60000});
 const {d,vues}=await fenetre(p,"vrai moteur");assert.equal(vues[0],"Deux cas");await d.getByRole("button",{name:/Au quotidien/}).click();await d.getByRole("button",{name:"C’est plus clair"}).click();await d.waitFor({state:"detached"});
 assert.equal(await p.locator("#valider").textContent(),"Tester à nouveau","l’exercice attend toujours");
 await p.goto(base+"?s=boucles&g=7");for(let i=0;i<4;i++){if(await p.locator(".reponse").count())break;await p.locator("#passer").click();}
 for(let i=0;i<6;i++){await p.locator(".reponse").first().click();await p.locator("#valider").click();if(await p.locator("#retour").getAttribute("data-ton")==="faux")break;await p.locator("#valider").click();}
 const suite=await fenetre(p,"entraînement");assert.equal(suite.vues[0],"Au quotidien");await p.keyboard.press("Escape");await p.locator("#valider").click();
 assert.equal(await p.locator("dialog").count(),0);assert.deepEqual(p.pannes,[]);await p.context().close();console.log("ok moteur et entraînement");
}
try{
 await mkdir("design-screenshots",{recursive:true});for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox"]});
 await Promise.all([toutes(320,640,0),toutes(390,844,1),toutes(1440,900,2),moteur()]);
}finally{await browser?.close();server.kill();}
