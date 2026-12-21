import {chromium} from "playwright";
import {spawn} from "node:child_process";
import assert from "node:assert/strict";
import {lessonCards, practiceCards} from "../campus/cours.mjs";
const base="http://127.0.0.1:8783/campus/";
const server=spawn("python3",["-m","http.server","8783","--bind","127.0.0.1"],{stdio:"ignore"});
let browser;
const cards=lessonCards(),practice=practiceCards();
const initialCount="12 cours guidés · 45 pratiques guidées dans l’Atelier";
try{
 for(let i=0;i<50;i++){try{const res=await fetch(base+"cours.html");if(res.ok){await res.arrayBuffer();break;}}catch{}await new Promise(r=>setTimeout(r,150));}
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox"]});
 for(const width of [320,390,820,1440]){
  const p=await browser.newPage({viewport:{width,height:900}});const errors=[];p.on("pageerror",e=>errors.push(e.message));
  await p.goto(base+"cours.html",{waitUntil:"load"});
  await p.locator("#cours-list .lesson-card").first().waitFor();
  assert.equal(await p.locator("#cours-list .lesson-card").count(),12);
  assert.equal(await p.locator("#cours-list .cours-group").count(),3);
  assert.equal(await p.locator("#cours-jumps .cours-jump").count(),3);
  assert.equal(await p.locator("#stat-lecons").textContent(),"12");
  assert.equal(await p.locator("#stat-langages").textContent(),"3");
  assert.equal(await p.locator("#stat-etapes").textContent(),"36");
  assert.equal(await p.locator("#hero-total").textContent(),"12");
  assert.equal(await p.locator("#hero-practices").textContent(),"45");
  assert.equal(await p.locator("#cours-count").textContent(),initialCount);
  assert.equal(await p.locator("#practice-list .lesson-card").count(),45);
  assert.equal(await p.locator("#practice-list .cours-group").count(),3);
  assert.equal(await p.locator("#practice-jumps .cours-jump").count(),3);
  assert.ok(await p.locator("#atelier").isVisible());
  assert.equal(await p.locator(".cours-more-links a").count(),4);
  assert.ok(await p.locator('.cours-more-links a[href="essentiel/index.html"]').isVisible());
  for(const card of cards){
   const link=p.locator('#cours-list .lesson-item[data-lesson="'+card.id+'"] .lesson-card');
   assert.equal(await link.getAttribute("href"),card.href,card.id);
   assert.ok(await link.isVisible(),card.id);
  }
  if(width===390){
   for(const card of practice){
    const link=p.locator('#practice-list .lesson-item[data-lesson="'+card.id+'"] .lesson-card');
    assert.equal(await link.getAttribute("href"),card.href,card.id);
    assert.ok(await link.isVisible(),card.id);
    assert.equal(await link.locator(".lesson-open").textContent(),"Ouvrir dans l’Atelier →",card.id);
   }
  }
  const widths=await p.evaluate(()=>({view:innerWidth,body:document.documentElement.scrollWidth}));
  assert.ok(widths.body<=widths.view+2,"overflow "+width+" "+JSON.stringify(widths));
  assert.deepEqual(errors,[]);
  await p.close();
 }
 console.log("PASS cours index: 12 cours + 45 pratiques, 6 groupes, exact links and no overflow at 320/390/820/1440");
 const p=await browser.newPage({viewport:{width:390,height:844}});const errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.goto(base+"cours.html",{waitUntil:"load"});
 await p.locator("#cours-list .lesson-card").first().waitFor();
 await p.locator("#cours-query").fill("grille");
 assert.equal(await p.locator(".lesson-item:visible").count(),2);
 assert.ok(await p.locator('#cours-list .lesson-item[data-lesson="web-cards"]').isVisible());
 assert.ok(await p.locator('#cours-list .lesson-item[data-lesson="web-dashboard"]').isVisible());
 assert.ok(await p.locator('#cours-list .lesson-item[data-lesson="c-hello"]').isHidden());
 assert.ok(await p.locator("#atelier").isHidden());
 assert.equal(await p.locator("#cours-count").textContent(),"2 cours affichés sur 12 · aucune pratique affichée");
 assert.ok(await p.locator("#cours-reset").isVisible());
 await p.locator("#cours-query").fill("python");
 assert.equal(await p.locator("#cours-list .cours-group:visible").count(),0);
 assert.equal(await p.locator("#practice-list .lesson-item:visible").count(),20);
 assert.ok(await p.locator("#atelier").isVisible());
 assert.ok(await p.locator('#practice-list .lesson-item[data-lesson="python-leap"]').isVisible());
 assert.ok(await p.locator('#practice-list .lesson-item[data-lesson="sql-stock"]').isHidden());
 assert.equal(await p.locator("#cours-count").textContent(),"aucun cours affiché · 20 pratiques affichées sur 45");
 await p.locator("#cours-query").fill("boucle");
 assert.equal(await p.locator(".lesson-item:visible").count(),5);
 assert.equal(await p.locator("#cours-list .lesson-item:visible").count(),1);
 assert.equal(await p.locator("#practice-list .lesson-item:visible").count(),4);
 assert.equal(await p.locator("#cours-count").textContent(),"1 cours affiché sur 12 · 4 pratiques affichées sur 45");
 await p.locator("#cours-query").fill("introuvable-xyz");
 assert.equal(await p.locator(".lesson-item:visible").count(),0);
 assert.ok(await p.locator("#cours-empty").isVisible());
 assert.ok(await p.locator("#atelier").isHidden());
 await p.locator("#cours-empty-reset").click();
 assert.equal(await p.locator(".lesson-item:visible").count(),57);
 assert.equal(await p.locator("#cours-query").inputValue(),"");
 assert.equal(await p.locator("#cours-count").textContent(),initialCount);
 await p.evaluate(()=>localStorage.setItem("devlab-learning-observations-v1",JSON.stringify({version:2,events:[{activity:"c-hello",kind:"test",passed:true,assisted:false},{activity:"web-hero",kind:"manual"},{activity:"python-leap",kind:"test",passed:true,assisted:false}]})));
 await p.reload({waitUntil:"load"});
 await p.locator("#cours-list .lesson-card").first().waitFor();
 const passed=p.locator('#cours-list .lesson-item[data-lesson="c-hello"] .lesson-status');
 assert.ok(await passed.isVisible());
 assert.equal(await passed.textContent(),"Dernier test réussi");
 const practised=p.locator('#cours-list .lesson-item[data-lesson="web-hero"] .lesson-status');
 assert.equal(await practised.textContent(),"Pratique déclarée");
 const practicePassed=p.locator('#practice-list .lesson-item[data-lesson="python-leap"] .lesson-status');
 assert.ok(await practicePassed.isVisible());
 assert.equal(await practicePassed.textContent(),"Dernier test réussi");
 assert.match(await p.locator("#cours-count").textContent(),/3 activités avec un état enregistré/);
 await p.locator('#cours-list .lesson-item[data-lesson="c-hello"] .lesson-card').click();
 await p.waitForURL(/index\.html\?project=c-hello/);
 await p.locator("#studio").waitFor({state:"visible"});
 await p.goto(base+"cours.html",{waitUntil:"load"});
 await p.locator("#cours-list .lesson-card").first().waitFor();
 await p.locator('#practice-list .lesson-item[data-lesson="python-leap"] .lesson-card').click();
 await p.waitForURL(/labs\/index\.html\?lang=python&exercise=python-leap/);
 await p.locator("#exercise-select").waitFor();
 assert.equal(await p.locator("#exercise-select").inputValue(),"python-leap");
 await p.locator("#mini-lesson h3").waitFor();
 assert.equal(await p.locator("#mini-lesson h3").textContent(),"Comprendre avant de coder");
 assert.deepEqual(errors,[]);
 await p.close();
 console.log("PASS cours index: search across cours and pratiques, empty state, reset, local progression badges, Studio and Atelier navigation");
 const home=await browser.newPage({viewport:{width:390,height:844}});const homeErrors=[];home.on("pageerror",e=>homeErrors.push(e.message));
 await home.goto(base+"index.html",{waitUntil:"load"});
 await home.locator(".campus-explore summary").click();
 await home.locator('.campus-explore-menu a[href="cours.html"]').click();
 await home.waitForURL(/cours\.html/);
 await home.locator("#cours-list .lesson-card").first().waitFor();
 assert.equal(await home.locator("#cours-list .lesson-card").count(),12);
 assert.equal(await home.locator("#practice-list .lesson-card").count(),45);
 assert.deepEqual(homeErrors,[]);
 await home.close();
 console.log("PASS cours index: reachable from the Campus menu");
}finally{
 if(browser)await browser.close();
 server.kill("SIGTERM");
}
