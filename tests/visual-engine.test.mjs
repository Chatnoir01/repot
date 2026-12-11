import test from "node:test";
import assert from "node:assert/strict";
import {directory} from "../campus/essentiel/directory.mjs";
import {visualLabs,visualLabFor,visualCoverage,mountVisualLab,createVisualSession} from "../campus/labs/visual-engine.mjs";
test("registry has 95 distinct canonical activities across five languages",()=>{const rows=new Map(directory().map(r=>[r.id,r]));assert.equal(visualLabs.length,95);assert.equal(new Set(visualLabs.map(l=>l.id)).size,95);assert.deepEqual(new Set(visualLabs.map(l=>l.id)),new Set(rows.keys()));for(const l of visualLabs){assert.equal(rows.get(l.id)?.language,l.language);assert.equal(l.kind,"reference-model");assert.equal(visualLabFor(l.id),l);assert.ok(Object.isFrozen(l));}assert.deepEqual(visualCoverage(),{total:95,byLanguage:{c:42,python:20,sql:13,js:16,web:4}});});
test("unsupported activity does not mount or mutate anything",()=>{for(const id of [null,undefined,"constructor","__proto__","unknown","f34"]){assert.equal(visualLabFor(id),null);assert.equal(mountVisualLab(null,id),false);}});

test("session keeps the same model, evicts least recent and isolates hosts",()=>{
 const a=createVisualSession(2),b=createVisualSession(2);let calls=0;const make=id=>({id,serial:++calls});
 const first=a.get("f01",make);a.get("f02",make);assert.equal(a.get("f01",make),first);
 a.get("f03",make);assert.equal(a.size(),2);assert.notEqual(a.get("f02",make).serial,2);assert.notEqual(b.get("f01",make),first);
 assert.equal(a.get("unknown",()=>{throw Error("must not create");}),null);assert.throws(()=>createVisualSession(0));
});

import {visualInstruction} from "../campus/labs/visual-engine.mjs";
test("visual instructions cover every registered family and reject inherited keys",()=>{for(const lab of visualLabs)assert.equal(typeof visualInstruction(lab.family),"string");assert.match(visualInstruction("loop"),/répétitions/);assert.equal(visualInstruction("toString"),visualInstruction("unknown"));});
