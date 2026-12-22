import {leconsFaites} from "./lecons-faites.mjs";
import {chromium} from "playwright";
import {spawn} from "node:child_process";
import assert from "node:assert/strict";
import {missions} from "../campus/play/game.mjs";
import {adventureById} from "../campus/play/adventure-catalog.mjs";
import {mkdirSync} from "node:fs";
const base="http://127.0.0.1:8799/campus/";
const server=spawn("python3",["-m","http.server","8799","--bind","127.0.0.1"],{stdio:"ignore"});let browser;
try{
 for(let i=0;i<50;i++){try{const res=await fetch(base);if(res.ok){await res.arrayBuffer();break}}catch{}await new Promise(r=>setTimeout(r,100))}
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox","--enable-unsafe-swiftshader","--use-gl=angle","--use-angle=swiftshader"]});
 mkdirSync("design-screenshots",{recursive:true});
 const q=missions.find(q=>q.id==="python-hello");
 for(const width of [320,390,820,1440]){
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce"});await leconsFaites(p);const errors=[],heavy=[];
  p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(/nox-v35\.glb|viewer\.bundle/.test(r.url()))heavy.push(r.url())});
  const card=p.locator("#nox-companion"),state=async v=>await p.waitForFunction(v=>document.querySelector("#nox-companion").dataset.state===v,v),fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"overflow "+width);
  await p.goto(base);await card.waitFor({state:"visible"});await state("welcome");await p.locator(".nox-avatar img").waitFor();
  assert.ok(await p.locator(".nox-avatar img").evaluate(i=>i.complete&&i.naturalWidth===320));assert.equal(await card.getAttribute("data-mode"),"image");
  assert.equal(await p.locator("#nox-toggle").count(),0);assert.equal(heavy.length,0);
  await fit();await p.screenshot({path:"design-screenshots/nox-home-"+width+".png",fullPage:false});
  await p.locator('.campus-product-nav a[href="#campus-home"]').click();await p.locator(".vers-parcours").click();await p.locator('#play-worlds [data-world="python"]').click();await p.locator('.campus-product-nav a[href="#journey-title"]').click();await p.locator("#play-world-quiz").click();
  await state("lesson");assert.equal(await card.evaluate(e=>e.parentElement.id),"nox-mission-slot");assert.ok(await p.locator("#nox-help").isHidden());
  await p.locator("#play-course [data-course-continue]").click();await state("mission");
  await p.locator("#nox-help").click();await state("help");assert.ok(await p.locator('#play-tutor [aria-label="Aide pédagogique"]').isVisible());
  await p.locator('[data-option="'+((q.correct+1)%q.options.length)+'"]').click();await p.locator("#play-check").click();await state("quiz-incorrect");assert.equal(await p.locator("#play-xp").textContent(),"0 XP");
  await p.locator("#play-check").click();await state("summary");await p.locator("#play-restart").click();await p.locator("#play-course [data-course-continue]").click();
  await p.locator('[data-option="'+q.correct+'"]').click();await p.locator("#play-check").click();await state("quiz-correct");assert.equal(await p.locator("#play-xp").textContent(),"20 XP");
  await p.locator("#play-focus").click();assert.ok(await card.isHidden());await p.locator("#play-focus").click();assert.ok(await card.isVisible());await fit();
  await p.goto(base+"?track=js#studio");await state("studio");assert.equal(await card.evaluate(e=>e.parentElement.id),"nox-studio-slot");
  await p.locator("#nox-help").click();await state("help");assert.ok(await p.locator("#hint-output").isVisible());
  if(width===390||width===1440){
   await p.locator("#code-editor").fill("function doubler(n){return n;}");
   await p.locator("#btn-test").click();await state("code-failed");
   await p.locator("#code-editor").fill("function doubler(n){return n*2;}");
   await p.locator("#btn-test").click();await state("code-passed");assert.equal(await p.locator("#checks-count").textContent(),"3 / 3");await p.locator("#close-milestone").click();
   await p.locator("#btn-run").click();await state("code-finished");assert.match(await p.locator("#nox-body").textContent(),/ne valide pas/);
  }
  await fit();assert.equal(heavy.length,0);assert.deepEqual(errors,[]);await p.close();console.log("PASS Nox poster, genuine feedback, focus, route, no downloads at "+width);
 }
 const adventurePage=await browser.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"});await leconsFaites(adventurePage);const errors=[];adventurePage.on("pageerror",e=>errors.push(e.message));
 const adventureState=async expected=>await adventurePage.waitForFunction(expected=>document.querySelector("#nox-companion").dataset.state===expected,expected);
 await adventurePage.goto(base+"#journey-title");const adventure=adventureById("js-first"),question=missions.find(q=>q.id===adventure.id);
 const target=adventurePage.locator('[data-adventure="js-first"]');if(!await target.isVisible())await adventurePage.locator("#journey-more").click();await target.click();await adventureState("lesson");
 await adventurePage.locator("#adventure-course [data-course-continue]").click();await adventureState("mission");
 await adventurePage.locator("#nox-help").click();await adventureState("help");
 await adventurePage.locator('[data-choice="'+question.correct+'"]').click();await adventurePage.locator("#adventure-check").click();await adventureState("quiz-assisted");
 await adventurePage.locator("#adventure-check").click();for(let i=0;i<adventure.puzzle.lines.length-1;i++)await adventurePage.locator('[data-position="'+i+'"][data-move="1"]').click();
 await adventurePage.locator("#adventure-check").click();await adventureState("quiz-correct");await adventurePage.locator("#adventure-check").click();
 await adventurePage.locator("#adventure-editor").fill("function doubler(n){return n;}");await adventurePage.locator("#adventure-check").click();await adventureState("code-failed");
 await adventurePage.locator("#adventure-editor").fill("function doubler(n){return n*2;}");await adventurePage.locator("#adventure-check").click();await adventureState("code-passed");
 await adventurePage.locator("#adventure-check").click();await adventureState("summary");assert.equal(await adventurePage.locator("#play-xp").textContent(),"60 XP");assert.deepEqual(errors,[]);await adventurePage.close();console.log("PASS real JS adventure, assisted prediction, failed/passed tests and completion");
 for(const width of [390,1440]){
  const p=await browser.newPage({viewport:{width,height:900}});await leconsFaites(p);const errors=[],heavy=[];p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(/nox-v35\.glb|viewer\.bundle/.test(r.url()))heavy.push(r.url())});
  await p.goto(base);await p.locator("#nox-companion").scrollIntoViewIfNeeded();assert.equal(await p.locator("#nox-toggle").count(),0);
  await p.locator('#nox-companion[data-mode="3d"]').waitFor({timeout:60000});assert.equal(heavy.filter(u=>u.endsWith(".glb")).length,1);assert.equal(await p.locator("canvas[data-nox-renderer]").count(),1);
  assert.ok(await p.locator(".nox-avatar img").isHidden());await p.screenshot({path:"design-screenshots/nox-3d-"+width+".png"});
  await p.locator("#home-resume").click();assert.equal(await p.locator("#nox-companion").evaluate(e=>e.parentElement.id),"nox-mission-slot");assert.equal(await p.locator("canvas[data-nox-renderer]").count(),1);
  await p.emulateMedia({reducedMotion:"reduce"});await p.locator(".nox-avatar img").waitFor();assert.equal(await p.locator("canvas[data-nox-renderer]").count(),0);
  assert.deepEqual(errors,[]);await p.close();console.log("PASS automatic 3D, reparent and release for reduced motion at "+width);
 }
 const cancelled=await browser.newPage();await leconsFaites(cancelled);await cancelled.route("**/nox-v35.glb",async r=>{await new Promise(resolve=>setTimeout(resolve,700));try{await r.continue()}catch{}});
 const request=cancelled.waitForRequest("**/nox-v35.glb");await cancelled.goto(base);await cancelled.locator(".nox-avatar").scrollIntoViewIfNeeded();await request;await cancelled.emulateMedia({reducedMotion:"reduce"});await cancelled.waitForTimeout(1000);assert.equal(await cancelled.locator("#nox-companion").getAttribute("data-mode"),"image");assert.equal(await cancelled.locator("canvas[data-nox-renderer]").count(),0);await cancelled.close();console.log("PASS cancellation does not resurrect 3D");
 const p=await browser.newPage();await leconsFaites(p);await p.route("**/nox-v35.glb",r=>r.abort());await p.goto(base);await p.locator("#nox-companion").scrollIntoViewIfNeeded();
 await p.locator('#nox-companion[data-mode="image"] #nox-status:not([hidden])').waitFor({timeout:60000});assert.match(await p.locator("#nox-status").textContent(),/indisponible/);assert.ok(await p.locator(".nox-avatar img").isVisible());await p.locator("#home-resume").click();assert.ok(await p.locator("#play-arena").isVisible());await p.close();console.log("PASS unavailable GLB fallback and lesson still usable");
}finally{await browser?.close();server.kill()}
