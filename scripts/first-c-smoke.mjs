import {chromium} from "playwright";
import {spawn} from "node:child_process";
import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {KEY} from "../campus/learning-engine/orchestrator.mjs";

const origin="http://127.0.0.1:8805",server=spawn("python3",["-m","http.server","8805","--bind","127.0.0.1"],{stdio:"ignore"});
let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch(origin)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox"]});
 await mkdir("design-screenshots",{recursive:true});
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:width===320?640:844},isMobile:width<600,hasTouch:width<600});
  const errors=[];page.on("pageerror",error=>errors.push(error.message));
  await page.goto(origin+"/campus/");
  await page.locator("#home-first-c").click();
  assert.match(page.url(),/premier-c\.html$/);
  const code=page.locator("#first-c-code"),run=page.locator("#first-c-run"),test=page.locator("#first-c-test"),out=page.locator("#first-c-output"),next=page.locator("#first-c-next");
  const journal=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'{"events":[]}').events,KEY);
  assert.ok(await run.isVisible()&&await out.isVisible());
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  assert.ok(await out.evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight),"first code, Run and console fit without scrolling");
  assert.deepEqual(await journal(),[]);
  await page.screenshot({path:"design-screenshots/first-c-"+width+".png"});
  const starter=await code.inputValue();
  await run.click();await page.waitForFunction(()=>document.querySelector("#first-c-output").textContent.trim()==="Bonjour !");
  assert.deepEqual(await journal(),[]);
  await page.locator("#first-c-try").click();assert.ok(await test.isVisible());
  if(width===390)await page.locator("#first-c-help summary").click();
  await code.fill(starter.replace(');',')'));await test.click();
  await page.waitForFunction(()=>document.querySelector("#first-c-output").dataset.result==="error");
  assert.deepEqual(await journal(),[]);assert.ok(await next.isHidden());
  await code.fill(starter.replace("Bonjour !","Bonjour campus !"));await test.click();
  await page.waitForFunction(()=>document.querySelector("#first-c-output").textContent.trim()==="Bonjour campus !");
  await test.waitFor({state:"visible"});assert.ok(await next.isHidden());
  let result=(await journal()).at(-1);assert.equal(result?.passed,false);
  await code.fill(starter.replace("Bonjour !","Bonjour DEVLAB !"));await test.click();
  await next.waitFor();
  result=(await journal()).at(-1);assert.deepEqual(result,{activity:"f01",concept:"output",kind:"test",passed:true,assisted:width===390});
  await page.screenshot({path:"design-screenshots/first-c-success-"+width+".png"});
  await next.getByRole("link").click();await page.locator(".course-title").waitFor();
  assert.equal(await page.locator(".course-title").textContent(),"Deux lignes, une histoire");
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log("PASS first C lesson: real execution, compiler error, wrong output, success, shared evidence and next lesson, at 320/390/1440");
}finally{await browser?.close();server.kill();}
