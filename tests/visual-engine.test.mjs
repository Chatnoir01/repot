import test from "node:test";
import assert from "node:assert/strict";
import {directory} from "../campus/essentiel/directory.mjs";
import {visualLabs,visualLabFor,visualCoverage,mountVisualLab} from "../campus/labs/visual-engine.mjs";
test("registry has 18 distinct canonical activities across three languages",()=>{const rows=new Map(directory().map(r=>[r.id,r]));assert.equal(visualLabs.length,18);assert.equal(new Set(visualLabs.map(l=>l.id)).size,18);for(const l of visualLabs){assert.equal(rows.get(l.id)?.language,l.language);assert.equal(l.kind,"reference-model");assert.equal(visualLabFor(l.id),l);assert.ok(Object.isFrozen(l));}assert.deepEqual(visualCoverage(),{total:18,byLanguage:{c:15,python:2,sql:1}});});
test("unsupported activity does not mount or mutate anything",()=>{for(const id of [null,undefined,"constructor","__proto__","unknown","web-hero"]){assert.equal(visualLabFor(id),null);assert.equal(mountVisualLab(null,id),false);}});
