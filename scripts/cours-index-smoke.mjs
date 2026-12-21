import {chromium} from "playwright";
import {spawn} from "node:child_process";
import assert from "node:assert/strict";
import {lessonCards} from "../campus/cours.mjs";
const base="http://127.0.0.1:8783/campus/";
const server=spawn("python3",["-m","http.server","8783","--bind","127.0.0.1"],{stdio:"ignore"});
let browser;
const cards=lessonCards();
try{
 for(let i=0;i<50;i++){try{const res=await fetch(base+"cours.html");if(res.ok){await res.arrayBuffer();break;}}catch{}await new Promise(r=>setTimeout(r,150));}
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox"]});
 for(const width of [320,390,820,1440]){
  const p=await browser.newPage({viewport:{width,height:900}});const errors=[];p.on("pageerror",e=>errors.push(e.message));
  await p.goto(base+"cours.html",{waitUntil:"load"});
  await p.locator(".lesson-card").first().waitFor();
  assert.equal(await p.locator(".lesson-card").count(),12);
  assert.equal(await p.locator(".cours-group").count(),3);
  assert.equal(await p.locator(".cours-jump").count(),3);
  assert.equal(await p.locator("#stat-lecons").textContent(),"12");
  assert.equal(await p.locator("#stat-langages").textContent(),"3");
  assert.equal(await p.locator("#stat-etapes").textContent(),"36");
  assert.equal(await p.locator("#cours-count").textContent(),"12 cours guidés");
  assert.equal(await p.locator(".cours-more-links a").count(),4);
  assert.ok(await p.locator('.cours-more-links a[href="essentiel/index.html"]').isVisible());
  for(const card of cards){
   const link=p.locator('.lesson-item[data-lesson="'+card.id+'"] .lesson-card');
   assert.equal(await link.getAttribute("href"),card.href,card.id);
   assert.ok(await link.isVisible(),card.id);
  }
  const widths=await p.evaluate(()=>({view:innerWidth,body:document.documentElement.scrollWidth}));
  assert.ok(widths.body<=widths.view+2,"overflow "+width+" "+JSON.stringify(widths));
  assert.deepEqual(errors,[]);
  await p.close();
 }
 console.log("PASS cours index: 12 cards, 3 languages, 36 steps, exact links and no overflow at 320/390/820/1440");
 const p=await browser.newPage({viewport:{width:390,height:844}});const errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.goto(base+"cours.html",{waitUntil:"load"});
 await p.locator(".lesson-card").first().waitFor();
 await p.locator("#cours-query").fill("grille");
 assert.equal(await p.locator(".lesson-item:visible").count(),2);
 assert.ok(await p.locator('.lesson-item[data-lesson="web-cards"]').isVisible());
 assert.ok(await p.locator('.lesson-item[data-lesson="web-dashboard"]').isVisible());
 assert.ok(await p.locator('.lesson-item[data-lesson="c-hello"]').isHidden());
 assert.match(await p.locator("#cours-count").textContent(),/2 cours affichés sur 12/);
 assert.ok(await p.locator("#cours-reset").isVisible());
 await p.locator("#cours-query").fill("introuvable-xyz");
 assert.equal(await p.locator(".lesson-item:visible").count(),0);
 assert.ok(await p.locator("#cours-empty").isVisible());
 await p.locator("#cours-empty-reset").click();
 assert.equal(await p.locator(".lesson-item:visible").count(),12);
 assert.equal(await p.locator("#cours-query").inputValue(),"");
 await p.evaluate(()=>localStorage.setItem("devlab-learning-observations-v1",JSON.stringify({version:2,events:[{activity:"c-hello",kind:"test",passed:true,assisted:false},{activity:"web-hero",kind:"manual"}]})));
 await p.reload({waitUntil:"load"});
 await p.locator(".lesson-card").first().waitFor();
 const passed=p.locator('.lesson-item[data-lesson="c-hello"] .lesson-status');
 assert.ok(await passed.isVisible());
 assert.equal(await passed.textContent(),"Dernier test réussi");
 const practised=p.locator('.lesson-item[data-lesson="web-hero"] .lesson-status');
 assert.equal(await practised.textContent(),"Pratique déclarée");
 assert.match(await p.locator("#cours-count").textContent(),/2 cours avec un état enregistré/);
 await p.locator('.lesson-item[data-lesson="c-hello"] .lesson-card').click();
 await p.waitForURL(/index\.html\?project=c-hello/);
 await p.locator("#studio").waitFor({state:"visible"});
 assert.deepEqual(errors,[]);
 await p.close();
 console.log("PASS cours index: search, empty state, reset, local progression badges and Studio navigation");
 const home=await browser.newPage({viewport:{width:390,height:844}});const homeErrors=[];home.on("pageerror",e=>homeErrors.push(e.message));
 await home.goto(base+"index.html",{waitUntil:"load"});
 await home.locator(".campus-explore summary").click();
 await home.locator('.campus-explore-menu a[href="cours.html"]').click();
 await home.waitForURL(/cours\.html/);
 await home.locator(".lesson-card").first().waitFor();
 assert.equal(await home.locator(".lesson-card").count(),12);
 assert.deepEqual(homeErrors,[]);
 await home.close();
 console.log("PASS cours index: reachable from the Campus menu");
}finally{
 if(browser)await browser.close();
 server.kill("SIGTERM");
}
