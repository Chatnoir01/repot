import {chromium} from "playwright";
import {spawn} from "node:child_process";
import assert from "node:assert/strict";
import {lessons} from "../campus/fondations/curriculum.mjs";
import {trainingLessons} from "../campus/fondations/training.mjs";
const server=spawn("python3",["-m","http.server","8766","--bind","127.0.0.1","--directory","."],{stdio:"ignore"});
let browser;
const errors=[];
const uri="http://127.0.0.1:8766/campus/fondations/";
async function ready(){
 for(let i=0;i<50;i++){
  try{const r=await fetch(uri);if(r.ok){await r.arrayBuffer();return;}}catch{}
  await new Promise(resolve=>setTimeout(resolve,200));
 }
 throw Error("HTTP server unavailable");
}
async function expectText(page,id,text,ms=26000){
 await page.waitForFunction(({id,text})=>document.getElementById(id)?.textContent?.trim()===text,{id,text},{timeout:ms});
}
async function verifyEditorLayout(page){
 const layout=await page.locator(".editor-inner").evaluate(grid=>{
  const numbers=grid.querySelector("#editor-line-numbers");
  const editor=grid.querySelector("#code-editor");
  const bounds=grid.getBoundingClientRect();
  const gutter=numbers.getBoundingClientRect();
  const field=editor.getBoundingClientRect();
  return {gridWidth:bounds.width,gridRight:bounds.right,gutterRight:gutter.right,gutterTop:gutter.top,fieldLeft:field.left,fieldRight:field.right,fieldTop:field.top,fieldWidth:field.width,whiteSpace:getComputedStyle(numbers).whiteSpace};
 });
 assert.ok(Math.abs(layout.fieldTop-layout.gutterTop)<2,"Code and line numbers must start on the same row");
 assert.ok(Math.abs(layout.fieldLeft-layout.gutterRight)<2,"The editor must sit right next to the gutter");
 assert.ok(Math.abs(layout.fieldRight-layout.gridRight)<2&&layout.fieldWidth>layout.gridWidth*0.8,"The editor must fill the remaining width");
 assert.equal(layout.whiteSpace,"pre","Line numbers must stay on separate lines");
}
try{
 await ready();
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox"]});
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 page.on("pageerror",e=>errors.push("Desktop: "+e.message));
 const r=await page.goto(uri,{waitUntil:"load"});
 assert.equal(r.status(),200);
 await page.locator("#lesson-nav .nav-lesson").first().waitFor();
 assert.equal(await page.locator("#lesson-nav .nav-lesson").count(),lessons.length+trainingLessons.length);
 assert.equal(await page.locator("#lesson-progress").textContent(),"0 / "+lessons.length);
 assert.match(await page.title(),/Fondations C/);
 await verifyEditorLayout(page);
 await page.setViewportSize({width:927,height:678});
 await verifyEditorLayout(page);
 await page.setViewportSize({width:1440,height:900});
 console.log("PASS lessons and optional challenges are accessible, and the editor fills its column at 1440 and 927 px");
 assert.equal(await page.locator("#guided-details").evaluate(n=>n.open),false);
 await page.locator("#guided-details > summary").click();
 await expectText(page,"trace-counter","1 / 2");
 await page.locator("#trace-next").click();
 await expectText(page,"trace-counter","2 / 2");
 assert.match(await page.locator("#trace-caption").textContent(),/printf/);
 console.log("PASS illustrative trace changes with deliberate user interaction");
 await page.locator("#prediction-details > summary").click();
 await page.locator("#prediction-options button").nth(1).click();
 await page.locator("#check-prediction").click();
 assert.match(await page.locator("#prediction-feedback").textContent(),/Pas tout à fait/);
 await page.locator("#prediction-options button").nth(0).click();
 await page.locator("#check-prediction").click();
 assert.match(await page.locator("#prediction-feedback").textContent(),/Bien vu/);
 await expectText(page,"lesson-progress","0 / 18");
 console.log("PASS knowledge prediction provides feedback but does not falsely mark mastery");
 await page.locator("#validate-code").click();
 await expectText(page,"test-counter","0 / 1",36000);
 assert.equal(await page.locator("#completion-dialog").evaluate(n=>n.open),false);
 const failedReview=await page.evaluate(()=>JSON.parse(localStorage.getItem("devlab-play-review-v1")).items["code:f01"]);
 assert.equal(failedReview.correct,false);assert.equal(failedReview.level,0);assert.ok(failedReview.due<=Date.now());
 console.log("PASS first starter program fails genuine C test and schedules code re-evaluation");
 await page.locator("#code-editor").fill('#include <stdio.h>\nint main(void) {\n printf("Bonjour DEVLAB !\\n");\n return 0;\n}');
 await page.locator("#validate-code").click();
 await expectText(page,"test-counter","1 / 1",36000);
 await page.locator("#completion-dialog[open]").waitFor({timeout:5000});
 await expectText(page,"lesson-progress","1 / 18");
 await page.locator("#stay-lesson").click();
 const passedReview=await page.evaluate(()=>JSON.parse(localStorage.getItem("devlab-play-review-v1")).items["code:f01"]);
 assert.equal(passedReview.correct,true);assert.equal(passedReview.level,1);assert.ok(passedReview.due>Date.now()+80000000);
 console.log("PASS C compiler passes correct program, awards only earned completion and plans spaced review");
 await page.locator("#lesson-nav .nav-lesson").nth(15).click();
 await expectText(page,"lesson-chip","MISSION 16 / 18");
 await page.locator("#code-editor").fill("int doubler(int n) { return n * 2; }");
 await page.locator("#validate-code").click();
 await expectText(page,"test-counter","4 / 4",38000);
 await page.locator("#completion-dialog[open]").waitFor({timeout:5000});
 await page.locator("#stay-lesson").click();
 await expectText(page,"lesson-progress","2 / 18");
 console.log("PASS function exercise compiles and checks four distinct real C inputs");
 await page.reload({waitUntil:"load"});
 await page.locator("#lesson-nav .nav-lesson").nth(15).click();
 await expectText(page,"lesson-chip","MISSION 16 / 18");
 assert.match(await page.locator("#code-editor").inputValue(),/n \* 2/);
 await expectText(page,"lesson-progress","2 / 18");
 console.log("PASS changes and verified learning persist after reload");
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 mobile.on("pageerror",e=>errors.push("Mobile: "+e.message));
 const mr=await mobile.goto(uri,{waitUntil:"load"});
 assert.equal(mr.status(),200);
 await verifyEditorLayout(mobile);
 await mobile.locator("#lesson-library > summary").click();
 await mobile.locator("#lesson-nav .nav-lesson").first().waitFor();
 await mobile.locator("#lesson-library > summary").click();
 await mobile.locator("#guided-details > summary").click();
 await mobile.locator("#trace-next").click();
 await expectText(mobile,"trace-counter","2 / 2");
 const width=await mobile.evaluate(()=>({window:innerWidth,document:document.documentElement.scrollWidth}));
 assert.ok(width.document<=width.window+3,"Mobile horizontal overflow: "+JSON.stringify(width));
 console.log("PASS mobile 390px responsive navigation, trace controls and no page overflow");
 assert.deepEqual(errors,[]);
 console.log("PASS Fondations C browser: pedagogy, real compilation, state, responsive accessibility");
 await mobile.close();
}finally{
 if(browser)await browser.close();
 server.kill("SIGTERM");
}
