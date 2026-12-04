import {chromium} from "playwright";
import {spawn} from "node:child_process";
import assert from "node:assert/strict";
import {adventureById} from "../campus/play/adventure-catalog.mjs";
import {missions} from "../campus/play/game.mjs";
const base="http://127.0.0.1:8791/campus/",server=spawn("python3",["-m","http.server","8791","--bind","127.0.0.1"],{stdio:"ignore"});let browser;
try{
 for(let i=0;i<60;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox"]});const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"}),errors=[];p.on("pageerror",e=>errors.push(e.message));await p.goto(base);await p.locator('#play-worlds button').first().waitFor();assert.equal(await p.locator('#play-worlds button').count(),5);assert.deepEqual(errors,[]);
 for(const [id,bad,good] of [["python-total","def total(prix, quantite):\n    return 0","def total(prix, quantite):\n    return prix * quantite"],["sql-stock","SELECT nom, quantite FROM stock;","SELECT nom, quantite FROM stock WHERE quantite < 5 ORDER BY quantite;"]]){
  const a=adventureById(id),q=missions.find(x=>x.id===id);await p.locator('[data-adventure="'+id+'"]').click();await p.locator("#adventure-course [data-course-continue]").click();await p.locator('[data-choice="'+q.correct+'"]').click();await p.locator("#adventure-check").click();await p.locator("#adventure-check").click();for(let i=0;i<a.puzzle.lines.length-1;i++)await p.locator('[data-position="'+i+'"][data-move="1"]').click();await p.locator("#adventure-check").click();await p.locator("#adventure-check").click();await p.locator("#adventure-editor").fill(bad);await p.locator("#adventure-check").click();await p.waitForFunction(()=>document.querySelector("#adventure-check")?.textContent==="Réessayer le test",null,{timeout:120000});assert.match(await p.locator("#adventure-result").textContent(),/attendu/);await p.locator("#adventure-editor").fill(good);await p.locator("#adventure-check").click();await p.waitForFunction(()=>document.querySelector("#adventure-result")?.textContent.includes("vrais tests réussis"),null,{timeout:120000});await p.locator("#adventure-check").click();assert.match(await p.locator("#adventure-title").textContent(),/terminée/);
 }
 assert.equal(await p.locator("#play-xp").textContent(),"120 XP");assert.match(await p.locator("#play-tested").textContent(),/^2 /);await p.reload();assert.equal(await p.locator("#play-journey .journey-node small").filter({hasText:"Terminée"}).count(),2);assert.deepEqual(errors,[]);console.log("PASS Python and SQL adventures use real laboratory runtimes");
}finally{await browser?.close();server.kill();}
