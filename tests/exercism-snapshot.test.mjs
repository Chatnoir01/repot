import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";import {language} from "../campus/universal/languages.mjs";import {practiceList} from "../campus/labs/practice.mjs";
const snapshot=JSON.parse(readFileSync(new URL("../campus/universal/exercism-snapshot.json",import.meta.url),"utf8"));
test("snapshot reconciles unique IDs and pinned provenance",()=>{assert.equal(snapshot.records.length,new Set(snapshot.records.map(x=>x.id)).size);assert.equal(snapshot.records.length,snapshot.sources.reduce((a,x)=>a+x.discovered,0));for(const record of snapshot.records){const source=snapshot.sources.find(x=>x.languageId===record.language);assert.ok(source&&language(record.language));assert.equal(record.status,"discovered");assert.equal(record.source.commit,source.commit);assert.match(record.source.commit,/^[a-f0-9]{40}$/);assert.equal(record.source.repository,"https://github.com/exercism/"+source.track);}});
test("records stay grouped in official track order with per-language totals",()=>{const order=[...new Set(snapshot.records.map(x=>x.language))];assert.deepEqual(order,snapshot.sources.map(x=>x.languageId));for(const source of snapshot.sources)assert.equal(snapshot.records.filter(x=>x.language===source.languageId).length,source.discovered);});
test("adapted practice exercises point at pinned snapshot records",()=>{const adapted=practiceList().filter(x=>x.source);assert.equal(adapted.length,30);for(const exercise of adapted){const key=exercise.source.repository+"/tree/"+exercise.source.commit+"/"+exercise.source.path;assert.ok(snapshot.records.some(x=>x.source.repository+"/tree/"+x.source.commit+"/"+x.source.path===key),key);}});

import {indexReferences,referenceGroups,REFERENCE_PAGE_SIZE} from "../campus/universal/exercism-library.mjs";

test("all active references are placed once, with native adaptations and rank preserved by filters",()=>{
 const adapted=practiceList().filter(record=>record.source);
 const local=new Map(adapted.map(({id,source})=>[source.repository+"/tree/"+source.commit+"/"+source.path,id]));
 const index=indexReferences(snapshot.records,local);
 const all=referenceGroups(index),flatten=groups=>[...groups.values()].flat();
 assert.equal(all.size,12);
 assert.equal(flatten(all).length,1562);
 assert.equal(flatten(referenceGroups(index,{access:"local"})).length,30);
 assert.equal(flatten(referenceGroups(index,{access:"external"})).length,1532);
 assert.equal(flatten(referenceGroups(index,{kind:"concept"})).length+flatten(referenceGroups(index,{kind:"practice"})).length,1562);
 const [hello]=flatten(referenceGroups(index,{language:"python",query:"héllo-world"}));
 assert.equal(hello.slug,"hello-world");
 assert.equal(hello.number,all.get("python").find(row=>row.id===hello.id).number);
 assert.equal(REFERENCE_PAGE_SIZE,20);
});

import {referenceActions,referenceFiltersFromURL,referenceFilterURL} from "../campus/universal/exercism-library.mjs";
import {learningEntry} from "../campus/learning-engine/activity-discovery.mjs";

test("the thirty adaptations lead to a guided activity and filters can be shared independently",()=>{
 const adapted=practiceList().filter(record=>record.source);
 for(const item of adapted){
  const [lesson,lab]=referenceActions({localId:item.id});
  const url=new URL(lesson.href,"https://campus.test/campus/universal/index.html");
  assert.deepEqual(learningEntry(url.searchParams),{mode:"lesson",id:item.id});
  assert.equal(url.searchParams.get("mode"),"learn");
  assert.equal(new URL(lab.href,url).searchParams.get("exercise"),item.id);
 }
 assert.deepEqual(referenceActions({localId:null}),[]);
 const href=referenceFilterURL("https://campus.test/campus/universal/index.html?lang=web",{language:"python",query:" hello ",kind:"practice",access:"local"});
 assert.equal(href.searchParams.get("lang"),"web");
 assert.equal(href.hash,"#external-collection");
 assert.deepEqual(referenceFiltersFromURL(href),{language:"python",query:"hello",kind:"practice",access:"local"});
 assert.deepEqual(referenceFiltersFromURL(referenceFilterURL(href,{})),{language:"",query:"",kind:"",access:""});
});
import {pinnedRecords,workbookData,workbookHref,mergeDraft} from "../campus/universal/exercism-workbench.mjs";
import {pythonTestProgram} from "../campus/universal/workbook-python.mjs";

test("every pinned exercise opens an internal workbook with an official brief, starter and tests",()=>{
 let count=0,answers=0;
 for(const [track,records] of pinnedRecords(snapshot)){
  const pack=JSON.parse(readFileSync(new URL("../campus/universal/workbooks/"+track+".json",import.meta.url),"utf8"));
  assert.equal(Object.keys(pack.exercises).length,records.length);
  for(const record of records){
   const work=workbookData(pack,record);
   assert.match(work.license,/Permission is hereby granted/);
   assert.ok(work.documents["instructions.md"]?.text||work.documents["instructions.append.md"]?.text,record.id);
   assert.ok(work.starter.length>0&&work.starter.every(path=>Object.hasOwn(work.files,path)),record.id);
   assert.ok(work.tests.length>0&&work.tests.every(path=>Object.hasOwn(work.files,path)),record.id);
   assert.ok(referenceActions(record).some(action=>action.href===workbookHref(record.id)),record.id);
   if(track==="python"){
    const program=pythonTestProgram(work,mergeDraft(work,{}));
    assert.ok(program&&program.length<=256000,record.id);
   }
   count++;
   if(Object.values(work.answers).some(file=>file.text))answers++;
  }
 }
 assert.equal(count,1562);
 assert.ok(answers>1300);
});

test("workbook drafts only modify editable starter files",()=>{
 const work={starter:["src/main.py"],files:{"src/main.py":{text:"starter"},"test.py":{text:"original test"}}};
 assert.deepEqual(mergeDraft(work,{"src/main.py":"my draft","test.py":"changed"}),{"src/main.py":"my draft"});
 assert.deepEqual(mergeDraft(work,{"src/main.py":42}),{"src/main.py":"starter"});
});
import {createWorkbookZip} from "../campus/universal/workbook-export.mjs";
import {unzipSync,strFromU8} from "../campus/universal/vendor/fflate-0.8.2.mjs";

test("the exported folder keeps learner code, official tests, setup files and license",()=>{
 const record=snapshot.records.find(row=>row.id==="java-practice-hello-world");
 const pack=JSON.parse(readFileSync(new URL("../campus/universal/workbooks/java.json",import.meta.url),"utf8"));
 const work=workbookData(pack,record);
 const draft=mergeDraft(work,{[work.starter[0]]:"// learner code"});
 const files=unzipSync(createWorkbookZip(record,work,draft));
 assert.equal(strFromU8(files[work.starter[0]]),"// learner code");
 assert.equal(strFromU8(files[work.tests[0]]),work.files[work.tests[0]].text);
 assert.ok(files["gradle/wrapper/gradle-wrapper.jar"].length>10000);
 assert.match(strFromU8(files.LICENSE),/Permission is hereby granted/);
 assert.ok(files[".docs/instructions.md"]);
});
