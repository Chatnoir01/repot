// Les missions d'une leçon, du chemin à l'exercice réussi et retour, avec le vrai compilateur C et le vrai moteur JavaScript.
import {chromium} from "playwright";import {spawn} from "node:child_process";import {mkdir} from "node:fs/promises";import assert from "node:assert/strict";
import {nouvelEtat,cleLecons,lecons} from "../campus/lecon/lecons.mjs";
import {sceneMission} from "../campus/lecon/missions-code.mjs";
import {modeleNotions} from "../campus/play/notions.mjs";
import {natives,missionsDe} from "../campus/learning-engine/cartes.mjs";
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
 assert.match(await p.locator(".retour-suite").getAttribute("href"),/lesson=f05&chemin=premiers-pas/);
 assert.equal(await p.locator("#continue-lesson").textContent(),"Mission suivante");await p.locator("#stay-lesson").click();await p.locator(".retour-missions").scrollIntoViewIfNeeded();await p.screenshot({path:"design-screenshots/missions-c-barre-reussie.png"});
 await p.locator(".retour-haut a").click();await liste(p);assert.equal(await p.locator('[data-statut="faite"]').count(),1);assert.equal(await p.locator("#valider").textContent(),"Mission suivante");await voir("liste-apres");
 assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).lecons["premiers-pas"].termine,cleLecons),true,"la leçon reste terminée");
 await p.goto(base);await p.locator(".etape-missions").first().waitFor();assert.match(await p.locator(".etape-missions").first().textContent(),/1 sur 5/);await fin();
}
async function enJs(){
 const {p,voir,fin}=await eleve("js","js",["objets","fonctions"],390,844);
 await p.goto(base);await p.locator(".etape-missions").first().waitFor();assert.equal(await p.locator(".etape-missions").count(),2);
 await p.goto(base+"lecon/index.html?m=objets");await liste(p);assert.equal(await p.locator(".corps>.missions-liste>li").count(),5);await voir("objets");
 await p.goto(base+"lecon/index.html?m=fonctions");await liste(p);await p.locator(".mission").first().click();await p.waitForURL(/project=js-first.*chemin=fonctions/);await p.locator(".retour-missions").waitFor();
 await p.locator("#code-editor").fill("function doubler(n) {\n  return n * 2;\n}");await p.locator("#btn-test").click();await p.locator(".retour-suite").waitFor({state:"attached",timeout:60000});await p.locator(".retour-missions").scrollIntoViewIfNeeded();await voir("studio",".retour-missions");
 assert.equal(await p.locator("#next-project").textContent(),"Mission suivante");await p.locator("#next-project").click();await p.waitForURL(/project=js-access.*chemin=fonctions/);await p.locator(".retour-missions").waitFor();assert.match(await p.locator(".retour-haut").textContent(),/Mission 2 sur 5/);await fin();
}
async function nouveaute(){
 const {p,voir,fin}=await eleve("python","python",["fonctions","sql","web"],390,844);
 await p.goto(base+"lecon/index.html?m=fonctions");await liste(p);await voir("liste");await p.locator('.mission[href*="python-collatz"]').click();await p.locator(".retour-nouveau").waitFor();assert.match(await p.locator(".retour-nouveau").textContent(),/partie entière/);assert.equal(await p.locator(".retour-nouveau details[open]").count(),1);await p.locator(".retour-nouveau details[open] button").click();await p.waitForFunction(()=>/moteur répond :\n3\n4\.0/.test(document.querySelector(".retour-nouveau [role=status]").textContent),null,{timeout:90000});await voir("nouveau",".retour-missions");
 for(const [l,n] of [["sql",5],["web",4]]){await p.goto(base+"lecon/index.html?m="+l);await liste(p);assert.equal(await p.locator(".corps>.missions-liste>li").count(),n);assert.equal(await p.locator(".langage").isVisible(),false);}
 // Ouverte sans passer par le chemin, une activité n'a pas de barre de missions, mais ses fiches d'outils sont là, repliées.
 await p.goto(base+"labs/index.html?exercise=python-collatz");await p.locator("#activity-title").waitFor();assert.equal(await p.locator(".retour-haut").count(),0);const seuls=p.locator(".outils-activite");await seuls.waitFor();assert.equal(await seuls.locator("details[open]").count(),0);await seuls.locator("summary").first().click();assert.match(await seuls.textContent(),/partie entière/);await voir("bibliotheque",".outils-activite");await p.goto(base+"index.html?project=c-hello#studio");await p.locator("#btn-run").waitFor();assert.equal(await p.locator(".outils-activite").count(),(await p.evaluate(async()=>(await import("/campus/learning-engine/fiches-outils.mjs")).nouveautes("c-hello").length))?1:0);await fin();
}
// Les exemples des fiches et les réponses de référence en Python et en C, avec les vrais moteurs. Node vérifie déjà JavaScript et SQL.
async function exemples(){
 const {p,fin}=await eleve("exemples","python",[],1280,800);await p.goto(base);
 const {rates,joues}=await p.evaluate(async()=>{
  const {executer}=await import("/campus/lecon/moteurs.mjs"),{fiches,programme}=await import("/campus/learning-engine/fiches-outils.mjs"),{practiceList,submission,evaluatePractice}=await import("/campus/labs/practice.mjs"),{solutions}=await import("/tests/solutions-activites.mjs"),{placeDe}=await import("/campus/learning-engine/cartes.mjs"),rates=[];let joues=0;
  const jouer=async(langue,sources)=>{const c=document.createElement("iframe");c.setAttribute("sandbox","allow-scripts");document.body.append(c);try{return await executer(c,langue,sources);}finally{c.remove();}};
  const noter=(nom,juste,s)=>{joues++;if(!juste)rates.push(nom+" : "+JSON.stringify(s??"aucun résultat"));};
  for(const [k,x] of Object.entries(fiches).filter(([,x])=>x.langue==="c")){const s=(await jouer("c",[programme(x)])).resultats[0];noter(k,s?.ok&&s.sortie===x.rend,s);}
  const py=Object.entries(fiches).filter(([,x])=>x.langue==="python"),ex=practiceList().filter(e=>e.language==="python"&&placeDe(e.id)),q=await jouer("python",[...py.map(([,x])=>programme(x)),...ex.map(e=>submission(e,solutions[e.id]))]);
  py.forEach(([k,x],i)=>noter(k,q.resultats[i]?.ok&&q.resultats[i].sortie===x.rend,q.resultats[i]));ex.forEach((e,i)=>{const s=q.resultats[py.length+i];noter(e.id,s?.ok&&evaluatePractice(e,{ok:true,output:s.sortie+"\n"}).status==="passed",s);});
  return {rates,joues};
 });
 assert.deepEqual(rates,[]);assert.ok(joues>=49,"joués : "+joues);await fin();
}
// Chaque mission écrite pour l'écran des leçons, jouée comme un élève : une erreur courante, puis une réponse juste.
async function ecrites(langue,lecon,largeur,hauteur){
 const {p,voir,fin}=await eleve(langue+"-"+lecon,langue,[lecon],largeur,hauteur),toutes=missionsDe(lecon,langue).missions,ids=toutes.filter(id=>natives[id]),valider=p.locator("#valider"),retour=p.locator("#retour");
 const lancer=async code=>{await p.locator("textarea").fill(code);await valider.click();await p.waitForFunction(()=>{const r=document.querySelector("#retour");return !r.hidden&&r.dataset.ton!=="info";},null,{timeout:90000});};
 await p.goto(base+"lecon/index.html?m="+lecon);await liste(p);assert.equal(await p.locator(".corps>.missions-liste>li").count(),toutes.length);assert.match(await p.locator(".mission").first().textContent(),/à réparer/);await voir("liste");await valider.click();
 for(const [i,id] of ids.entries()){
  const s=sceneMission(id),ou=natives[id].base;await p.waitForURL(u=>u.searchParams.get("x")===ou);await p.locator("textarea").waitFor();assert.equal(await p.locator("#scene h1").textContent(),s.titre);assert.match(await p.locator(".rappel").textContent(),new RegExp("Mission "+(i+1)+" sur "+toutes.length));
  if(s.reparer)assert.equal(await p.locator("textarea").inputValue(),s.depart[langue],"le code à réparer est déjà là");await voir(ou);
  if(s.reparer){await valider.click();await p.waitForFunction(()=>/Voilà le défaut/.test(document.querySelector("#retour").textContent),null,{timeout:90000});}
  else{await lancer(s.piege[langue]);assert.equal(await retour.getAttribute("data-ton"),"faux",id);}assert.ok(await p.evaluate(()=>{const e=document.querySelector("#scene .ecran").getBoundingClientRect(),z=document.querySelector("#scene").getBoundingClientRect();return e.top+40<=z.bottom&&e.bottom>z.top;}),id+" : l’écart se voit");await voir(ou+"-ecart");
  if(i===0&&s.reparer)await p.locator("textarea").fill(s.depart[langue]+" ");
  if(i===0){await p.reload();await p.locator("textarea").waitFor();assert.equal(await p.locator("textarea").inputValue(),s.depart[langue]+" ","le code est gardé");}
  await lancer(s.solution[langue]);assert.equal(await retour.getAttribute("data-ton"),"juste",id+" "+await retour.textContent());assert.match(await retour.textContent(),s.reparer?/sans aide\. Cela compte pour/:/passe par l’entraînement/);await voir(ou+"-reussie");
  assert.equal(await valider.textContent(),i+1<ids.length?"Mission suivante":"Revenir à mes missions");await valider.click();
 }
 await liste(p);assert.equal(await p.locator('[data-statut="faite"]').count(),ids.length);
 const d=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),cleLecons);assert.equal(d.lecons[lecon].termine,true,"la leçon reste terminée");assert.equal(d.langage,langue);
 await p.goto(base);await p.locator(".etape-missions").first().waitFor();assert.match(await p.locator(".etape-missions").first().textContent(),new RegExp((ids.length===toutes.length?"Missions réussies.*":"Missions.*")+ids.length+" sur "+toutes.length));
 // La page de progression en tient compte, sans confondre « du premier coup » et « avec de l'aide ».
 await p.goto(base+"index.html#play-progress-title");await p.reload();const d1=p.locator("#competences details.comp-chapitre",{hasText:lecons[lecon].titre}).first();await d1.locator("summary").click();const lu=await d1.locator("li").allTextContents(),notions=modeleNotions({lecons:{}},{comp:{}},{},0,{},ids.map(activity=>({activity,kind:"test",passed:true,assisted:!sceneMission(activity).reparer}))).groupes.find(g=>g.id===lecon).items.filter(x=>x.missions);
 for(const n of notions)assert.ok(lu.some(t=>t.includes(n.titre)&&t.includes(n.niveau==="reussie"?"Réussie sans aide":"En cours")&&t.includes(n.missions+" mission")),n.titre+" : "+lu);await d1.scrollIntoViewIfNeeded();await voir("progression","#competences");await fin();
}
async function detailsMission(){
 const {p,voir,fin}=await eleve("details","js",["pile"],320,568);await p.goto(base+"lecon/index.html?m=pile&x=fois");await p.locator("textarea").fill("function fois(a, b) {\n  return a * b;\n}");await p.locator("#valider").click();assert.match(await p.locator("#retour").textContent(),/ne pas utiliser \*/);
 await p.locator("#langage").selectOption("c");await p.locator("textarea").waitFor();assert.equal(await p.locator("textarea").inputValue(),"","chaque langage a son code");await p.locator("textarea").fill(sceneMission("fois-c").solution.c);await p.locator("#valider").click();await p.waitForFunction(()=>document.querySelector("#retour").dataset.ton==="juste",null,{timeout:60000});
 await p.locator(".fermer").click();await liste(p);assert.equal(await p.locator('[data-statut="faite"]').count(),1);await p.goto(base+"lecon/index.html?m=pile&x=inconnue");await liste(p);
 await p.goto(base+"lecon/index.html?m=tant-que&x=marches");await p.locator("textarea").fill("x");await p.getByRole("button",{name:"Remettre le code de départ"}).click();assert.match(await p.locator("textarea").inputValue(),/hauteur <= but/);await p.getByRole("button",{name:"Un indice"}).click();await voir("indice");await fin();
}
async function grandEcran(){
 const {p,voir,fin}=await eleve("ordinateur","c",["premiers-pas","conditions","boucles"],1280,800);
 await p.goto(base);await p.locator(".etape-missions").first().waitFor();await p.locator("#chemin").scrollIntoViewIfNeeded();await voir("chemin",".chemin");await p.goto(base+"lecon/index.html?m=premiers-pas");await liste(p);await voir("liste");await fin();
}
try{
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 await mkdir("design-screenshots",{recursive:true});browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox"]});
 await Promise.all([enC(),enJs(),nouveaute(),exemples(),grandEcran(),detailsMission()]);
 const jouees=["premiers-pas","conditions","combiner","boucles","tant-que","pile","objets"];await Promise.all([...jouees.map(l=>ecrites("js",l,320,568)),ecrites("c","pile",390,844),ecrites("c","boucles",320,568),ecrites("c","objets",390,844)]);await Promise.all(jouees.map((l,i)=>ecrites("python",l,...(i%2?[390,844]:[320,568]))));
}finally{await browser?.close();server.kill();}
