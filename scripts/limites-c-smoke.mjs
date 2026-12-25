// Le moteur C lance les vrais pointeurs (&x, p + 1), les structures et les fichiers sur chaque page.
// Ce qu'il ne connaît pas (goto) est refusé en parlant d'une limite de Campus, jamais d'une erreur de l'élève.
import {chromium} from "playwright";import {spawn} from "node:child_process";import {mkdir} from "node:fs/promises";import assert from "node:assert/strict";
import {lecons} from "../campus/lecon/lecons.mjs";
const site="http://127.0.0.1:8819/",server=spawn("python3",["-m","http.server","8819","--bind","127.0.0.1"],{stdio:"ignore"});let browser;
const main=corps=>"#include <stdio.h>\nint main(void) {\n"+corps+"\n  return 0;\n}\n",faux=main('  goto fin;\n  fin: ;'),juste=main('  int t[2] = {10, 20};\n  int *p = &t[0];\n  printf("%d\\n", *(p + 1));'),texte=main('  char *s = "abc";\n  printf("%c\\n", *(s + 1));');
const limite=/Limite de Campus.*goto/s,saut="int doubler(int n) {\n  goto fin;\n  fin: return n * 2;\n}",avance="int doubler(int n) {\n  int t[2], *p = t;\n  *(p + 1) = n * 2;\n  return *(&t[0] + 1);\n}";
async function page(largeur=390,hauteur=844){const c=await browser.newContext({viewport:{width:largeur,height:hauteur},reducedMotion:"reduce"}),p=await c.newPage(),pannes=[];p.on("pageerror",e=>pannes.push(e.message));return {p,fin:async nom=>{assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),nom+" déborde");await mkdir("design-screenshots",{recursive:true});await p.screenshot({path:"design-screenshots/limite-"+nom+".png"});assert.deepEqual(pannes,[],nom);await c.close();console.log("PASS",nom);}};}
const contient=(p,sel,motif)=>p.waitForFunction(([s,m])=>new RegExp(m,"s").test(document.querySelector(s)?.textContent||""),[sel,motif],{timeout:60000});
async function moteurs(){
 const {p,fin}=await page();await p.goto(site+"academy-v4/");
 for(const dossier of ["academy","academy-v4"]){
  const r=await p.evaluate(([url,sources])=>new Promise((ok,non)=>{const w=new Worker(url);w.onerror=e=>non(new Error(e.message));w.onmessage=e=>{if(e.data.kind==="done"){w.terminate();ok(e.data.results);}else if(e.data.kind==="error")non(new Error(e.data.message));};w.postMessage({requestId:1,cases:sources.map((source,i)=>({name:String(i),source,stdin:""}))});}),["/"+dossier+"/compile-worker.js",[faux,juste,texte]]);
  assert.equal(r[0].phase,"limit",dossier);assert.equal(r[0].stdout,"");assert.match(r[0].stderr,limite);assert.deepEqual(r.slice(1).map(x=>x.stdout.trim()),["20","b"],dossier);
 }
 await fin("moteurs");
}
async function academie(dossier){
 const {p,fin}=await page(1280,900);await p.goto(site+dossier+"/");await p.locator("#run-code").waitFor();
 await p.evaluate(source=>{const cm=document.querySelector(".CodeMirror")?.CodeMirror;if(cm)cm.setValue(source);else{const e=document.querySelector("#c-editor");e.value=source;e.dispatchEvent(new Event("input",{bubbles:true}));}},faux);
 await p.locator("#run-code").click();await contient(p,"#terminal-label","LIMITE DU MOTEUR C");assert.match(await p.locator("#terminal-output").textContent(),limite);assert.match(await p.locator("body").innerText(),/pas forcément une erreur/);await p.locator("#terminal-output").scrollIntoViewIfNeeded();await fin(dossier);
}
async function studio(){
 const {p,fin}=await page();await p.goto(site+"campus/?project=c-functions#studio");await p.locator("#btn-run").waitFor();
 await p.locator("#code-editor").fill(saut);
 for(const b of ["#btn-run","#btn-test"]){await p.locator(b).click();await contient(p,"#runtime-status","LIMITE DU MOTEUR C");assert.match(await p.locator("#result-console").textContent(),limite);await p.waitForFunction(()=>!document.querySelector("#btn-run").disabled);await p.evaluate(()=>{document.querySelector("#runtime-status").textContent="";});}
 await p.locator("#code-editor").fill(avance);await p.locator("#btn-test").click();await contient(p,"#runtime-status","COMPILATION RÉUSSIE");await fin("studio");
}
async function fondations(){
 const {p,fin}=await page();await p.goto(site+"campus/fondations/?lesson=f01");await p.locator("#compile-run").waitFor();
 const traces=()=>p.evaluate(()=>JSON.stringify(localStorage).split("compile-error").length-1),avant=await traces();
 await p.locator("#code-editor").fill(faux);await p.locator("#compile-run").click();await contient(p,"#runtime-status","LIMITE DU MOTEUR C");
 assert.match(await p.locator("#diagnostic-title").textContent(),/limite de Campus/);assert.match(await p.locator("#diagnostic-detail").textContent(),limite);assert.equal(await traces(),avant,"une limite n’est pas notée comme une erreur de l’élève");await p.locator("#diagnostic-panel").scrollIntoViewIfNeeded();
 await p.screenshot({path:"design-screenshots/limite-fondations-message.png"});
 await p.locator("#code-editor").fill(juste);await p.locator("#compile-run").click();await contient(p,"#runtime-status","^EXÉCUTÉ$");assert.equal((await p.locator("#result-console").textContent()).trim(),"20");await fin("fondations");
}
async function aventure(){
 const {p,fin}=await page();await p.goto(site+"campus/404-vide").catch(()=>{});
 await p.evaluate(source=>localStorage.setItem("devlab-play-adventure-c-v1",JSON.stringify({step:2,source})),saut);
 await p.goto(site+"campus/#play-progress-title");await p.locator("#play-pilot").click();await p.locator("#adventure-editor").waitFor();await p.locator("#adventure-check").click();await contient(p,"#adventure-result","Limite de Campus.*goto");
 assert.doesNotMatch(await p.locator("#adventure-result").textContent(),/attendu/);assert.equal(await p.locator("#play-xp").textContent(),"0 XP");await p.locator("#adventure-result").scrollIntoViewIfNeeded();await fin("aventure");
}
async function lecon(){
 const {p,fin}=await page(320,568),l=lecons.pointeurs,s=l.scenes.find(x=>x.id==="seul-remise");await p.goto(site+"campus/404-vide").catch(()=>{});
 await p.evaluate(([file,position])=>localStorage.setItem("devlab-lecon-v1",JSON.stringify({langage:"c",lecons:{pointeurs:{file,position,premiers:{},revus:[],aides:[],passes:[],termine:false}}})),[l.scenes.map(x=>x.id),l.scenes.indexOf(s)]);
 await p.goto(site+"campus/lecon/index.html?l=pointeurs");await p.locator("textarea").fill("void remise(int *prix) {\n  goto fin;\n  fin: ;\n}");await p.locator("#valider").click();await p.locator("#retour").waitFor();
 assert.match(await p.locator("#retour").textContent(),/Programme non lancé.*limite de Campus.*goto/s);assert.equal(await p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem("devlab-lecon-v1")).lecons.pointeurs.premiers).length),0,"une limite ne compte pas comme un essai raté");
 await p.locator("textarea").fill("void remise(int *prix) {\n  int *fin = prix + 3;\n  while (prix < fin) *prix++ -= 2;\n}");await p.locator("#valider").click();await p.waitForFunction(()=>document.querySelector("#retour")?.dataset.ton==="juste",null,{timeout:60000});await fin("lecon");
}
try{
 for(let i=0;i<50;i++){try{if((await fetch(site+"campus/")).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox"]});
 await Promise.all([moteurs(),studio(),fondations()]);await Promise.all([aventure(),lecon(),academie("academy"),academie("academy-v4")]);
}finally{await browser?.close();server.kill();}
