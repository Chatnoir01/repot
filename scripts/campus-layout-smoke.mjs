import {leconsFaites} from "./lecons-faites.mjs";
import {chromium} from "playwright";
import {spawn} from "node:child_process";
import assert from "node:assert/strict";
import {mkdirSync} from "node:fs";
const base="http://127.0.0.1:8789/campus/";
const server=spawn("python3",["-m","http.server","8789","--bind","127.0.0.1"],{stdio:"ignore"});let browser;
try{
 for(let i=0;i<50;i++){try{const res=await fetch(base);if(res.ok){await res.arrayBuffer();break}}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox","--enable-unsafe-swiftshader","--use-gl=angle","--use-angle=swiftshader"]});
 mkdirSync("design-screenshots",{recursive:true});
 for(const width of [320,390,820,1440]){
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce"});await leconsFaites(p);const errors=[];p.on("pageerror",e=>errors.push(e.message));const fit=async()=>{const result=await p.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,overflow:[...document.querySelectorAll("body *")].map(e=>({name:e.tagName+"."+String(e.className?.baseVal??e.className),x:e.getBoundingClientRect().x,w:e.getBoundingClientRect().width,right:e.getBoundingClientRect().right})).filter(e=>e.w>0&&(e.right>innerWidth+2||e.x< -2)).slice(0,20)}));assert.ok(result.width<=width+2,"overflow "+width+" "+JSON.stringify(result));};
  await p.goto(base);
  assert.ok((await p.locator("#nox-companion").boundingBox()).height<0.4*900,"Nox must leave room for the home content");
  await p.locator("#home-resume").click();
  const course=p.locator("#adventure-course .course-title");
  await course.waitFor();
  assert.ok((await course.boundingBox()).y<450,"lesson heading must be above the fold");
  assert.ok((await p.locator("#nox-companion").boundingBox()).y>(await course.boundingBox()).y,"Nox follows rather than precedes course");
  // On a phone the lesson owns the screen: Explorer comes back with the Apprendre space.
  if(width<700)await p.locator('.campus-product-nav a[href="#campus-home"]').click();
  await p.locator(".campus-explore>summary").scrollIntoViewIfNeeded();await p.waitForTimeout(400);await p.locator(".campus-explore>summary").click();
  assert.equal(await p.locator(".campus-explore").evaluate(e=>e.open),true);
  await p.locator('.campus-product-nav a[href="#campus-home"]').click();await p.locator(".vers-parcours").click();
  assert.equal(await p.locator(".campus-explore").evaluate(e=>e.open),false,"main navigation closes the resources overlay");
  const route=p.locator(".skill-route");
  await route.waitFor();
  const nodes=route.locator(".skill-node");const first=await nodes.nth(0).getAttribute("data-map-id"),second=await nodes.nth(1).getAttribute("data-map-id");
  await p.locator("#nox-map-traveler").waitFor();
  assert.equal(await p.locator("#nox-map-traveler").getAttribute("data-waypoint"),first);
  const xp=await p.locator("#play-xp").textContent();
  await nodes.nth(1).click();
  await p.waitForFunction(id=>document.querySelector("#nox-map-traveler")?.dataset.waypoint===id,second);
  assert.equal(await p.locator("#nox-map-traveler").getAttribute("data-moving"),"false");
  assert.equal(await p.locator("#play-xp").textContent(),xp);
  assert.equal(await p.locator(".skill-stage[data-evidence=passed]").count(),0);
  await fit();await p.screenshot({path:"design-screenshots/layout-v6-route-"+width+".png",fullPage:true});
  assert.deepEqual(errors,[]);await p.close();
 }
 console.log("PASS layout, reduced motion, map navigation and unchanged evidence at 320/390/820/1440");
 for(const width of [390,927]){
  const web=await browser.newPage({viewport:{width,height:678},reducedMotion:"reduce"});await leconsFaites(web);
  await web.goto(base+"#path-title");
  await web.locator('#play-worlds [data-world="web"]').click();
  const map=web.locator('#play-path[data-world="web"] [data-skill-map]');
  assert.equal(await map.locator(".skill-route-chapter:visible").count(),2);
  assert.equal(await map.locator(".skill-node:visible").count(),4);
  await map.locator(".skill-node").last().click();
  assert.ok(await map.locator(".skill-project-outcome").isVisible());
  assert.ok(await map.getByRole("link",{name:"Ouvrir le projet",exact:true}).isVisible());
  assert.ok(await web.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"Web route overflow at "+width);
  await web.close();
 }
 console.log("PASS complete Web map and accessible project at 390 and 927 px");
 const p=await browser.newPage({viewport:{width:820,height:900},reducedMotion:"no-preference"});await leconsFaites(p);const errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.goto(base+"#path-title");await p.locator('#play-worlds [data-world="js"]').click();
 await p.locator('.nox-avatar').scrollIntoViewIfNeeded();await p.locator('#nox-companion[data-mode="3d"]').waitFor({timeout:60000});
 const traveler=p.locator("#nox-map-traveler"),canvas=p.locator("canvas[data-nox-renderer]");
 assert.equal(await traveler.locator("canvas").count(),1);assert.equal(await traveler.getAttribute("data-waypoint"),"js-first");
 await p.locator('[data-map-id="js-two-fer"]').click();await p.waitForFunction(()=>document.querySelector("#nox-map-traveler")?.dataset.moving==="true");
 assert.equal(await canvas.getAttribute("data-nox-clip"),"Marche sur place");
 await p.waitForFunction(()=>document.querySelector("#nox-map-traveler")?.dataset.moving==="false");
 assert.equal(await canvas.getAttribute("data-nox-clip"),"Repos");
 assert.equal(await traveler.getAttribute("data-waypoint"),"js-two-fer");
 await p.screenshot({path:"design-screenshots/layout-v6-nox-map-3d.png",fullPage:true});
 await p.locator('[data-map-id="js-first"]').click();await p.waitForFunction(()=>document.querySelector("#nox-map-traveler")?.dataset.moving==="false");
 await p.locator(".skill-actions a").click();await p.locator("#studio").waitFor({state:"visible"});
 await p.locator("#code-editor").fill("function doubler(n){return n;}");
 await p.locator("#btn-test").click();await p.waitForFunction(()=>document.querySelector("#nox-companion")?.dataset.state==="code-failed");
 await p.locator('.campus-product-nav a[href="#campus-home"]').click();await p.locator(".vers-parcours").click();assert.equal(await traveler.getAttribute("data-waypoint"),"js-first");
 await p.locator(".skill-actions a").click();await p.locator("#code-editor").fill("function doubler(n){return n*2;}");
 await p.locator("#btn-test").click();await p.waitForFunction(()=>document.querySelector("#nox-companion")?.dataset.state==="code-passed");
 await p.locator("#close-milestone").click();await p.locator('.campus-product-nav a[href="#campus-home"]').click();await p.locator(".vers-parcours").click();
 await p.waitForFunction(()=>document.querySelector("#nox-map-traveler")?.dataset.waypoint==="js-two-fer");
 assert.equal(await p.locator('[data-map-id="js-first"]').locator("..").getAttribute("data-evidence"),"passed");
 assert.equal(await canvas.count(),1);assert.deepEqual(errors,[]);await p.close();
 console.log("PASS real 3D travel, walk clip, one renderer, failed test does not advance, real successful test advances");
}finally{await browser?.close();server.kill();}
