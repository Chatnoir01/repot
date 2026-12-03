import {chromium} from "playwright";
import {spawn} from "node:child_process";
import assert from "node:assert/strict";
import {trainingLessons} from "../campus/fondations/training.mjs";
const base="http://127.0.0.1:8791/campus/",server=spawn("python3",["-m","http.server","8791","--bind","127.0.0.1"],{stdio:"ignore"});
let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox"]});
 const p=await browser.newPage({viewport:{width:390,height:844}}),errors=[];p.on("pageerror",e=>errors.push(e.message));
 const lesson=trainingLessons.find(l=>l.id==="f23");
 const verify=async expected=>{await p.locator("#validate-code").click();await p.waitForFunction(()=>!document.querySelector("#validate-code").disabled,{},{timeout:45000});const observed=await p.locator("#test-counter").textContent(),details=await p.locator("#result-console").textContent();assert.equal(observed,expected,"Runtime: "+await p.locator("#runtime-status").textContent()+" / "+details+" / "+await p.locator("#test-cases").textContent());};
 await p.goto(base+"essentiel/");await p.locator('#language-filters button[data-language="c"]').click();await p.locator('[data-activity="f23"] > a').click();
 await p.waitForFunction(()=>document.querySelector("#lesson-title").textContent==="Additionner de 1 à n");
 assert.equal(await p.locator("#lesson-progress").textContent(),"0 / 18");
 assert.equal(await p.locator("#challenge-progress").textContent(),"0 / "+trainingLessons.length+" défis facultatifs réussis");
 await verify("1 / 3");assert.equal(await p.locator("#completion-dialog").evaluate(e=>e.open),false);
 await p.locator("#code-editor").fill(lesson.solution);
 await p.evaluate(starter=>{document.querySelector("#validate-code").click();const input=document.querySelector("#code-editor");input.value=starter;input.dispatchEvent(new Event("input",{bubbles:true}));},lesson.starter);
 await p.waitForFunction(()=>!document.querySelector("#validate-code").disabled,{},{timeout:45000});
 assert.equal(await p.locator("#runtime-status").textContent(),"CODE MODIFIÉ");
 assert.equal(await p.locator("#completion-dialog").evaluate(e=>e.open),false);
 assert.equal(await p.locator("#challenge-progress").textContent(),"0 / "+trainingLessons.length+" défis facultatifs réussis");
 await p.locator("#code-editor").fill(lesson.solution);await verify("3 / 3");await p.locator("#stay-lesson").click();
 assert.equal(await p.locator("#lesson-progress").textContent(),"0 / 18");
 assert.equal(await p.locator("#challenge-progress").textContent(),"1 / "+trainingLessons.length+" défis facultatifs réussis");
 await p.locator('#related-training a[href*="lesson=f14"]').click();
 await p.waitForFunction(()=>document.querySelector("#lesson-number").textContent==="MISSION 14");
 assert.notEqual(await p.locator("#code-editor").inputValue(),lesson.solution);
 await p.locator('#related-training a[href*="lesson=f23"]').click();
 await p.waitForFunction(()=>document.querySelector("#lesson-title").textContent==="Additionner de 1 à n");
 assert.equal(await p.locator("#code-editor").inputValue(),lesson.solution);
 const data=trainingLessons.find(l=>l.id==="f25"),str=trainingLessons.find(l=>l.id==="f28");
 for(const exercise of [data,str]){
  await p.goto(base+"fondations/?lesson="+exercise.id);
  await p.waitForFunction(title=>document.querySelector("#lesson-title").textContent===title,exercise.title);
  assert.match(await p.locator("#concept-text").textContent(),/tableau|chaîne/i);
  await verify(exercise.id==="f25"?"1 / 3":"1 / 3");
  await p.locator("#code-editor").fill(exercise.solution);await verify("3 / 3");await p.locator("#stay-lesson").click();
 }
 assert.equal(await p.locator("#lesson-progress").textContent(),"0 / 18");
 assert.equal(await p.locator("#challenge-progress").textContent(),"3 / "+trainingLessons.length+" défis facultatifs réussis");
 for(const [id,red] of [["f32","1 / 3"],["f33","1 / 3"]]){
  const exercise=trainingLessons.find(l=>l.id===id);
  await p.goto(base+"fondations/?lesson="+id);await p.waitForFunction(title=>document.querySelector("#lesson-title").textContent===title,exercise.title);
  await verify(red);await p.locator("#code-editor").fill(exercise.solution);await verify("3 / 3");await p.locator("#stay-lesson").click();
 }
 assert.equal(await p.locator("#lesson-progress").textContent(),"0 / 18");
 assert.equal(await p.locator("#challenge-progress").textContent(),"5 / "+trainingLessons.length+" défis facultatifs réussis");
 await p.goto(base+"fondations/?lesson=f32");
 await p.locator('#related-training a[href*="lesson=f35"]').click();
 await p.waitForFunction(()=>document.querySelector("#lesson-title").textContent==="Gestionnaire de stock — retrait sécurisé");
 const project=trainingLessons.find(l=>l.id==="f35");
 await verify("4 / 5");
 assert.equal(await p.locator("#completion-dialog").evaluate(e=>e.open),false);
 await p.locator("#code-editor").fill(project.solution);await verify("5 / 5");await p.locator("#stay-lesson").click();
 assert.equal(await p.locator("#challenge-progress").textContent(),"6 / "+trainingLessons.length+" défis facultatifs réussis");
 assert.equal(await p.locator("#lesson-progress").textContent(),"0 / 18");
 await p.locator('#related-training a[href*="lesson=f32"]').click();
 await p.waitForFunction(()=>document.querySelector("#lesson-title").textContent==="Modifier une quantité à distance");
 assert.equal(await p.locator("#code-editor").inputValue(),trainingLessons.find(l=>l.id==="f32").solution);
 await p.goto(base+"fondations/?lesson=f35");
 assert.match(await p.locator("#stock-project-path").textContent(),/1 \/ 5 étapes déjà validées/);
 for(const id of ["f36","f37","f38"]){
  const exercise=trainingLessons.find(l=>l.id===id);
  await p.locator('#stock-project-path a[href*="lesson='+id+'"]').click();
  await p.waitForFunction(title=>document.querySelector("#lesson-title").textContent===title,exercise.title);
  await verify(id==="f38"?"2 / 5":"4 / 5");
  await p.locator("#code-editor").fill(exercise.solution);await verify("5 / 5");await p.locator("#stay-lesson").click();
 }
 assert.match(await p.locator("#stock-project-path").textContent(),/4 \/ 5 étapes déjà validées/);
 assert.equal(await p.locator("#lesson-progress").textContent(),"0 / 18");
 await p.reload();assert.match(await p.locator("#stock-project-path").textContent(),/4 \/ 5 étapes déjà validées/);
 await p.locator('#stock-project-path a[href*="lesson=f39"]').click();
 const assembled=trainingLessons.find(l=>l.id==="f39");
 await p.waitForFunction(title=>document.querySelector("#lesson-title").textContent===title,assembled.title);
 assert.match(await p.locator("#assembly-status").textContent(),/Trois composants disponibles/);
 assert.equal(await p.locator("#code-editor").inputValue(),assembled.starter);
 await verify("2 / 5");
 await p.locator("#code-editor").fill(assembled.solution);await verify("5 / 5");await p.locator("#stay-lesson").click();
 assert.match(await p.locator("#stock-project-path").textContent(),/5 \/ 5 étapes déjà validées/);
 await p.locator('#assembly-components a[href*="lesson=f35"]').click();
 const own=trainingLessons.find(l=>l.id==="f35").solution+"\n/* Mon composant personnel */\n";
 await p.locator("#code-editor").fill(own);
 await p.locator('#stock-project-path a[href*="lesson=f39"]').click();
 assert.match(await p.locator("#assembly-components").textContent(),/Modifié depuis le test/);
 await p.locator("#validate-code").click();assert.equal(await p.locator("#runtime-status").textContent(),"COMPOSANTS MANQUANTS");
 assert.equal(await p.locator("#code-editor").inputValue(),assembled.solution);
 await p.locator('#assembly-components a[href*="lesson=f35"]').click();await verify("5 / 5");
 await p.locator('#stock-project-path a[href*="lesson=f39"]').click();
 assert.match(await p.locator("#assembly-source").textContent(),/Mon composant personnel/);
 assert.equal(await p.locator("#code-editor").inputValue(),assembled.solution);
 await verify("5 / 5");await p.reload();
 assert.match(await p.locator("#assembly-source").textContent(),/Mon composant personnel/);
 assert.deepEqual(errors,[]);console.log("PASS C challenge compiler red/green, stale rejection, direct parent links and independent persistence");
}finally{await browser?.close();server.kill();}
