import test from "node:test";
import assert from "node:assert/strict";
import {directory} from "../campus/essentiel/directory.mjs";
import {visualLabs,visualLabFor,visualCoverage,mountVisualLab} from "../campus/labs/visual-engine.mjs";
test("registry has 41 distinct canonical activities across five languages",()=>{const rows=new Map(directory().map(r=>[r.id,r]));assert.equal(visualLabs.length,41);assert.equal(new Set(visualLabs.map(l=>l.id)).size,41);for(const l of visualLabs){assert.equal(rows.get(l.id)?.language,l.language);assert.equal(l.kind,"reference-model");assert.equal(visualLabFor(l.id),l);assert.ok(Object.isFrozen(l));}assert.deepEqual(visualCoverage(),{total:41,byLanguage:{c:26,python:5,sql:2,js:4,web:4}});});
test("unsupported activity does not mount or mutate anything",()=>{for(const id of [null,undefined,"constructor","__proto__","unknown","f18"]){assert.equal(visualLabFor(id),null);assert.equal(mountVisualLab(null,id),false);}});
