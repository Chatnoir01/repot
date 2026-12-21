import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync, existsSync} from "node:fs";
import {lessons} from "../campus/learning.mjs";
import {projectMap} from "../campus/catalog.mjs";
import {LANGUAGES, PRACTICE_LANGUAGES, lessonCards, lessonGroups, practiceCards, practiceGroups, practiceLanguageOf, normalizeText, summaryOf, titleFromId, languageOf, difficultyOf, formatMinutes} from "../campus/cours.mjs";

test("cours index exposes every guided lesson with its catalog metadata",()=>{
 const cards=lessonCards();
 assert.equal(cards.length,Object.keys(lessons).length);
 assert.equal(cards.length,12);
 assert.equal(new Set(cards.map(card=>card.id)).size,cards.length);
 for(const card of cards){
  assert.ok(Object.hasOwn(projectMap,card.id),card.id);
  assert.equal(card.title,projectMap[card.id].title,card.id);
  assert.equal(card.href,"index.html?project="+card.id+"#studio");
  assert.equal(card.stages,3,card.id);
  assert.equal(card.steps,3,card.id);
  assert.ok(card.summary.length>0&&card.summary.length<=200,card.id);
  assert.ok(["intro","practice","advanced"].includes(card.difficulty.id),card.id);
  assert.ok(card.search.includes(normalizeText(card.title)),card.id);
 }
 const groups=lessonGroups(cards);
 assert.deepEqual(groups.map(group=>group.id),LANGUAGES.map(language=>language.id));
 assert.deepEqual(groups.map(group=>group.lessons.length),[4,4,4]);
 assert.equal(cards.reduce((total,card)=>total+card.stages,0),36);
 assert.deepEqual(Object.fromEntries(cards.map(card=>[card.id,card.difficulty.id])),{
  "c-hello":"intro","c-functions":"practice","c-budget":"practice","c-arrays":"practice",
  "js-first":"intro","js-access":"practice","js-cart":"practice","js-scores":"practice",
  "web-hero":"intro","web-cards":"practice","web-profile":"practice","web-dashboard":"advanced"
 });
});

test("cours index exposes the 45 Atelier practice mini-lessons",()=>{
 const cards=practiceCards();
 assert.equal(cards.length,45);
 assert.equal(new Set(cards.map(card=>card.id)).size,cards.length);
 const guided=new Set(lessonCards().map(card=>card.id));
 for(const card of cards){
  assert.equal(card.kind,"practice",card.id);
  assert.ok(!guided.has(card.id),card.id);
  assert.ok(card.title.length>0,card.id);
  assert.ok(card.summary.length>0&&card.summary.length<=200,card.id);
  assert.equal(card.steps,3,card.id);
  assert.equal(card.stages,0,card.id);
  assert.ok(card.concept.length>0,card.id);
  assert.equal(card.href,"labs/index.html?lang="+card.languageId+"&exercise="+card.id);
  assert.ok(card.search.includes(normalizeText(card.title)),card.id);
  assert.ok(card.search.includes(normalizeText(card.language.name)),card.id);
  assert.ok(["python","sql","js"].includes(card.languageId),card.id);
  assert.ok(card.snippet.length>0,card.id);
 }
 const groups=practiceGroups(cards);
 assert.deepEqual(groups.map(group=>group.id),PRACTICE_LANGUAGES.map(language=>language.id));
 assert.deepEqual(groups.map(group=>group.lessons.length),[20,13,12]);
 assert.equal(cards.reduce((total,card)=>total+card.steps,0),135);
 assert.deepEqual(cards.filter(card=>card.difficulty.id==="intro").map(card=>card.id).sort(),["python-hello","python-total","python-two-fer","sql-stock"]);
 assert.equal(practiceLanguageOf("python").name,"Python");
 assert.equal(practiceLanguageOf("ruby"),null);
 const other=practiceGroups([{id:"x",languageId:"autre",language:null,steps:1,difficulty:{id:"intro",label:"Découverte",rank:1},concept:"",skills:[],snippet:"",href:"#",search:"x",title:"X",summary:""}]);
 assert.deepEqual(other.map(group=>group.id),["autre"]);
});

test("cours helpers tolerate unknown data and keep formatting predictable",()=>{
 assert.deepEqual(lessonGroups([{id:"x",languageId:"autre",language:null,stages:1,steps:1,difficulty:{id:"intro",label:"Découverte",rank:1},minutes:null,skills:[],snippet:"",href:"#",search:"x",title:"X",summary:""}]).map(group=>group.id),["autre"]);
 assert.equal(normalizeText("Écran d’accueil — HTML"),"ecran d’accueil — html");
 assert.equal(summaryOf(""),"");
 assert.equal(summaryOf("Une phrase courte."),"Une phrase courte.");
 const long="Première phrase complète. "+"Deuxième phrase très longue qui dépasse la limite demandée pour le résumé. ".repeat(4);
 const summary=summaryOf(long,90);
 assert.ok(summary.length<=90,summary);
 assert.ok(summary.startsWith("Première phrase complète."),summary);
 assert.equal(titleFromId("c-hello"),"Hello");
 assert.equal(languageOf("js-first").id,"js");
 assert.equal(languageOf("python-total"),null);
 assert.equal(difficultyOf("inconnu",{level:"Projet"}).id,"advanced");
 assert.equal(difficultyOf("inconnu",null).id,"intro");
 assert.equal(formatMinutes(45),"45 min");
 assert.equal(formatMinutes(60),"1 h");
 assert.equal(formatMinutes(75),"1 h 15");
 assert.equal(formatMinutes(0),"");
});

test("cours page, stylesheet and campus menus stay wired to the index",()=>{
 const html=readFileSync(new URL("../campus/cours.html",import.meta.url),"utf8");
 assert.ok(existsSync(new URL("../campus/cours.css",import.meta.url)));
 assert.match(html,/lang="fr"/);
 assert.match(html,/href="cours\.css"/);
 assert.match(html,/type="module" src="cours\.mjs"/);
 assert.match(html,/id="cours-query"/);
 assert.match(html,/id="cours-list"/);
 assert.match(html,/id="cours-empty"/);
 assert.match(html,/id="practice-list"/);
 assert.match(html,/id="practice-jumps"/);
 assert.match(html,/id="practice-title"/);
 assert.match(html,/id="hero-practices"/);
 for(const card of lessonCards()){
  assert.ok(html.includes('href="'+card.href+'"'),"noscript link "+card.id);
 }
 for(const href of ["labs/index.html?lang=python","labs/index.html?lang=sql","labs/index.html?lang=js"]){
  assert.ok(html.includes('href="'+href+'"'),"noscript practice link "+href);
 }
 for(const href of ["essentiel/index.html","labs/index.html","index.html#journey-title","universal/index.html"]){
  assert.ok(html.includes('href="'+href+'"'),"other resources link "+href);
 }
 const home=readFileSync(new URL("../campus/index.html",import.meta.url),"utf8");
 const essentiel=readFileSync(new URL("../campus/essentiel/index.html",import.meta.url),"utf8");
 assert.ok(home.includes('href="cours.html"'),"Campus home link");
 assert.ok(essentiel.includes('href="../cours.html"'),"Essential directory link");
});
