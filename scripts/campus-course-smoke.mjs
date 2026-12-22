import {chromium} from "playwright";
import {spawn} from "node:child_process";
import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {formativeQuestion} from "../campus/play/formative-check.mjs";
const base="http://127.0.0.1:8799/campus/",server=spawn("python3",["-m","http.server","8799","--bind","127.0.0.1"],{stdio:"ignore"});
let browser;
try{
 for(let i=0;i<50;i++){try{const res=await fetch(base);if(res.ok){await res.arrayBuffer();break;}}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox"]});
 await mkdir("design-screenshots",{recursive:true});
 for(const [width,id] of [[320,"f14"],[390,"python-total"],[820,"sql-stock"],[1440,"web-cards"],[390,"js-first"]]){
  const page=await browser.newPage({viewport:{width,height:900}}),errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto(base+"?lesson="+id+"#play-arena");
  const root=page.locator("#play-course"),outline=root.locator(".course-outline"),check=root.locator(".course-checkpoint");
  await root.locator(".course-title").waitFor();
  assert.equal(await page.locator(".campus-product-mark img").evaluate(e=>e.complete&&e.naturalWidth>0),true);
  assert.match(await page.locator('link[rel="icon"]').getAttribute("href"),/nox\/brand\.svg$/);
  const snapshot=()=>page.evaluate(()=>Object.fromEntries(Object.keys(localStorage).filter(k=>/learning-observations|play-v|play-review/.test(k)).map(k=>[k,localStorage.getItem(k)])));
  const before=await snapshot(),fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"overflow at "+width+" "+id);
  await fit();
  const jump=async label=>{await outline.locator("summary").click();await outline.getByRole("button",{name:new RegExp(label)}).click();};
  await jump("Comment raisonner");
  assert.equal(await root.locator(".course-reasoning-method").count(),1);assert.equal(await root.locator(".course-reasoning-trap").count(),1);
  await page.screenshot({path:"design-screenshots/reasoning-v8-"+id+"-"+width+".png",fullPage:true});
  await jump("À toi de réfléchir");
  let q=formativeQuestion(id,0);
  assert.equal(await check.locator(".course-check-feedback").count(),0);assert.ok(await check.locator("[data-course-check]").isDisabled());
  await check.locator('[data-check-choice="'+((q.correct+1)%3)+'"]').click();await check.locator("[data-course-check]").click();
  assert.equal(await check.locator(".course-check-feedback").getAttribute("data-correct"),"false");
  assert.equal(await check.locator('[data-check-choice][data-result="incorrect"] .play-option-verdict').count(),1);
  assert.equal(await check.locator('[data-check-choice][data-result="incorrect"]').getAttribute("aria-description"),"Réponse incorrecte");
  await root.locator(".course-page-nav").getByRole("button",{name:"← Précédent",exact:true}).click();
  await root.locator(".course-page-nav").getByRole("button",{name:"Suivant →",exact:true}).click();
  assert.equal(await check.locator(".course-check-feedback").getAttribute("data-correct"),"false");
  await check.locator("[data-course-check-next]").click();assert.equal(await check.locator(".course-check-feedback").count(),0);q=formativeQuestion(id,0,1);
  await check.locator('[data-check-choice="'+q.correct+'"]').click();await check.locator("[data-course-check]").click();
  assert.equal(await check.locator(".course-check-feedback").getAttribute("data-correct"),"true");await fit();
  assert.deepEqual(await snapshot(),before);
  await page.screenshot({path:"design-screenshots/checkpoint-v8-"+id+"-"+width+".png",fullPage:true});
  await root.getByRole("button",{name:"Observer et manipuler"}).click();assert.equal(await root.locator(".visual-lab").evaluate(e=>e.open),true);await fit();
  await root.locator("[data-course-continue]").click();assert.equal(await page.locator("#play-quiz").isVisible(),true);assert.deepEqual(await snapshot(),before);
  assert.ok(await page.locator("#play-options .play-option-text").count()>1);
  assert.equal(await page.locator("#play-options .play-option-verdict").count(),await page.locator("#play-options button").count());
  const first=page.locator("#play-options button").first();await first.click();assert.equal(await first.getAttribute("aria-pressed"),"true");
  assert.equal(await page.locator("#play-check").isEnabled(),true);
  await fit();await page.screenshot({path:"design-screenshots/quiz-v9-"+id+"-"+width+".png",fullPage:true});
  await page.locator("#play-check").click();assert.ok(await page.locator("#play-feedback").isVisible());
  assert.equal(await page.locator("#play-options button[data-result=correct]").count(),1);
  await fit();
  assert.deepEqual(errors,[]);await page.close();
 }

 for(const correctFirst of [true,false]){
  const guided=await browser.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"});
  await guided.goto(base+"#path-title");
  await guided.locator('#play-worlds [data-world="c"]').click();
  await guided.locator("#play-world-start").click();
  const flow=guided.locator(".learning-flow");
  await flow.getByRole("button",{name:"Manipuler l’exemple →"}).click();
  assert.ok(await flow.locator("[data-learning-exercise]").isDisabled());
  await flow.locator('[data-basic-parameter="first"]').fill("Salut");
  await flow.locator("[data-learning-exercise]").click();
  const q=formativeQuestion("f01",0,0);
  await flow.locator(".play-option").nth(correctFirst?q.correct:(q.correct+1)%q.options.length).click();
  await flow.getByRole("button",{name:"Vérifier",exact:true}).click();
  // On a phone the correction and the next action must be readable together, above the navigation bar.
  assert.ok(await flow.locator(".quai-exercice").evaluate(e=>{
   const seen=[...e.querySelectorAll(".learning-flow-feedback,.play-primary:not([hidden])")].map(n=>n.getBoundingClientRect()),nav=document.querySelector(".campus-product-nav").getBoundingClientRect();
   return seen.length===2&&seen.every(r=>r.height>0&&r.top>=0&&r.bottom<=nav.top+1);
  }),"feedback and next action visible together");
  if(correctFirst){
   assert.ok(await flow.getByRole("button",{name:"Continuer →",exact:true}).isVisible());
   assert.equal(await flow.locator("[data-learning-retry]").count(),0);
  }else{
   assert.equal(await flow.locator("[data-learning-retry]").isVisible(),false,"a locked action is not shown");
   await flow.getByRole("button",{name:"Expliquer autrement"}).click();
   await flow.locator("[data-learning-retry]").click();
   assert.match(await flow.locator(".learning-flow-method").textContent(),/Exercice 2/);
  }
  await guided.close();
 }
 console.log("PASS guided learning requires manipulation and adapts the number of exercises");
 console.log("PASS course reader: reasoning, wrong/right formative checks, retained response, new variant, visual labs, quiz transition, no progression across five languages and four widths");
}finally{await browser?.close();server.kill();}
