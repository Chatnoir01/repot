// Les missions d'une leçon, du chemin à l'exercice réussi et retour, avec le vrai compilateur C et le vrai moteur JavaScript.
import {chromium} from "playwright";import {spawn} from "node:child_process";import {mkdir} from "node:fs/promises";import assert from "node:assert/strict";
import {nouvelEtat,cleLecons} from "../campus/lecon/lecons.mjs";
const base="http://127.0.0.1:8820/campus/",server=spawn("python3",["-m","http.server","8820","--bind","127.0.0.1"],{stdio:"ignore"});let browser;
async function eleve(nom,langage,finies,largeur,hauteur){
 const c=await browser.newContext({viewport:{width:largeur,height:hauteur},hasTouch:largeur<700,isMobile:largeur<700,reducedMotion:"reduce"}),p=await c.newPage(),pannes=[];p.on("pageerror",e=>pannes.push(e.message));
 await p.goto(base+"404-vide").catch(()=>{});await p.evaluate(([k,v])=>localStorage.setItem(k,v),[cleLecons,JSON.stringify({langage,lecons:Object.fromEntries(finies.map(id=>{const e=nouvelEtat(id);return [id,{...e,position:e.file.length,termine:true}];}))})]);
 const voir=async(ou,zone="body")=>{
  const m=await p.evaluate(z=>({x:document.documentElement.scrollWidth-innerWidth,petits:[...document.querySelectorAll(z+" a,"+z+" button,"+z+" summary")].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().height<43.5).map(e=>e.textContent)}),zone);
  assert.ok(m.x<=0,nom+" "+ou+" déborde de "+m.x);assert.deepEqual(m.petits,[],nom+" "+ou);await p.screenshot({path:"design-screenshots/missions-"+nom+"-"+ou+".png"});
 };
 return {p,voir,fin:async()=>{assert.deepEqual(pannes,[],nom);await c.close();console.log("PASS",nom);}};
}
const liste=p=>p.locator('body[data-type="missions"] #scene h1').waitFor();
async function enC(){
 const {p,voir,fin}=await eleve("c","c",["premiers-pas","conditions"],320,568);
 await p.goto(base);const lien=p.locator(".etape-missions").first();await lien.waitFor();assert.equal(await p.locator(".etape-missions").count(),2);assert.match(await lien.textContent(),/Missions.*0 sur 5/);await lien.scrollIntoViewIfNeeded();await voir("chemin",".chemin");
 await lien.click();await liste(p);assert.equal(await p.locator(".corps>.missions-liste>li").count(),5);assert.equal(await p.evaluate(()=>new Set([...document.querySelectorAll(".corps>.missions-liste .mission")].map(e=>Math.round(e.getBoundingClientRect().width))).size),1,"cartes de même largeur");await voir("liste");
 await p.locator("#valider").click();await p.waitForURL(/lesson=f03&chemin=premiers-pas/);await p.locator(".retour-missions").waitFor();assert.match(await p.locator(".retour-haut").textContent(),/Mission 1 sur 5/);assert.equal(await p.locator(".retour-suite").count(),0,"pas de suite avant d’avoir réussi");
 await p.locator(".retour-missions").scrollIntoViewIfNeeded();await voir("activite",".retour-missions");
 await p.locator("#code-editor").fill('#include <stdio.h>\nint main(void) {\n  int age = 18;\n  printf("Age : %d\\n", age);\n  return 0;\n}');await p.locator("#validate-code").click();
 await p.locator(".retour-suite").waitFor({state:"attached",timeout:60000});assert.match(await p.locator(".retour-haut").textContent(),/Mission réussie/);await p.locator(".retour-missions").scrollIntoViewIfNeeded();await voir("reussie",".retour-missions");
 assert.match(await p.locator(".retour-suite").getAttribute("href"),/lesson=f06&chemin=premiers-pas/);
 assert.equal(await p.locator("#continue-lesson").textContent(),"Mission suivante");await p.locator("#stay-lesson").click();await p.locator(".retour-missions").scrollIntoViewIfNeeded();await p.screenshot({path:"design-screenshots/missions-c-barre-reussie.png"});
 await p.locator(".retour-haut a").click();await liste(p);assert.equal(await p.locator('[data-statut="faite"]').count(),1);assert.equal(await p.locator("#valider").textContent(),"Mission suivante");await voir("liste-apres");
 assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).lecons["premiers-pas"].termine,cleLecons),true,"la leçon reste terminée");
 await p.goto(base);await p.locator(".etape-missions").first().waitFor();assert.match(await p.locator(".etape-missions").first().textContent(),/1 sur 5/);await fin();
}
async function enJs(){
 const {p,voir,fin}=await eleve("js","js",["conditions","fonctions"],390,844);
 await p.goto(base);await p.locator(".etape-missions").first().waitFor();assert.equal(await p.locator(".etape-missions").count(),1,"aucune mission promise là où il n’y en a pas");
 await p.goto(base+"lecon/index.html?m=conditions");await liste(p);assert.match(await p.locator(".consigne").textContent(),/Pas encore de mission en JavaScript/);await voir("vide");await p.locator(".missions button").first().click();await p.locator(".missions-liste").waitFor();await voir("autre-langage");
 await p.locator("#langage").selectOption("js");await p.goto(base+"lecon/index.html?m=fonctions");await liste(p);await p.locator(".mission").first().click();await p.waitForURL(/project=js-first.*chemin=fonctions/);await p.locator(".retour-missions").waitFor();
 await p.locator("#code-editor").fill("function doubler(n) {\n  return n * 2;\n}");await p.locator("#btn-test").click();await p.locator(".retour-suite").waitFor({state:"attached",timeout:60000});await p.locator(".retour-missions").scrollIntoViewIfNeeded();await voir("studio",".retour-missions");
 assert.equal(await p.locator("#next-project").textContent(),"Mission suivante");await p.locator("#next-project").click();await p.waitForURL(/project=js-access.*chemin=fonctions/);await p.locator(".retour-missions").waitFor();assert.match(await p.locator(".retour-haut").textContent(),/Mission 2 sur 5/);await fin();
}
async function nouveaute(){
 const {p,voir,fin}=await eleve("python","python",["fonctions","sql","web"],390,844);
 await p.goto(base+"lecon/index.html?m=fonctions");await liste(p);await voir("liste");await p.locator('.mission[href*="python-collatz"]').click();await p.locator(".retour-nouveau").waitFor();assert.match(await p.locator(".retour-nouveau").textContent(),/reste d’une division.*partie entière/s);await voir("nouveau",".retour-missions");
 for(const [l,n] of [["sql",5],["web",4]]){await p.goto(base+"lecon/index.html?m="+l);await liste(p);assert.equal(await p.locator(".corps>.missions-liste>li").count(),n);assert.equal(await p.locator(".langage").isVisible(),false);}
 // Ouverte sans passer par le chemin, une activité garde son écran habituel.
 await p.goto(base+"labs/index.html?exercise=python-collatz");await p.locator("#activity-title").waitFor();assert.equal(await p.locator(".retour-missions").count(),0);await fin();
}
async function grandEcran(){
 const {p,voir,fin}=await eleve("ordinateur","c",["premiers-pas","conditions","boucles"],1280,800);
 await p.goto(base);await p.locator(".etape-missions").first().waitFor();await p.locator("#chemin").scrollIntoViewIfNeeded();await voir("chemin",".chemin");await p.goto(base+"lecon/index.html?m=premiers-pas");await liste(p);await voir("liste");await fin();
}
try{
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 await mkdir("design-screenshots",{recursive:true});browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox"]});
 await Promise.all([enC(),enJs(),nouveaute(),grandEcran()]);
}finally{await browser?.close();server.kill();}
