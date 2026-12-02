import test from "node:test";import assert from "node:assert/strict";
import {directory,languages,searchDirectory} from "../campus/essentiel/directory.mjs";
import {courseSources} from "../campus/essentiel/course-sources.mjs";
import {activities} from "../campus/learning-engine/orchestrator.mjs";
test("directory covers each registered activity exactly once",()=>{const d=directory();assert.deepEqual(d.map(r=>r.id).sort(),activities().map(a=>a.id).sort());for(const r of d){assert.ok(r.title&&r.description&&r.group);assert.match(r.href,/^\.\.\/(fondations\/index\.html\?lesson=|labs\/index\.html\?exercise=|index\.html\?project=)/);assert.ok(!r.href.includes("academy"));}});
test("language and accent-insensitive search",()=>{const d=directory();assert.ok(searchDirectory(d,"python","bissextile").some(r=>r.id==="python-leap"));assert.ok(searchDirectory(d,"python","annee").some(r=>r.id==="python-leap"));assert.equal(searchDirectory(d,"sql","bissextile").length,0);assert.equal(searchDirectory(d).length,d.length);});
test("references cover all languages and NC restrictions",()=>{for(const l of languages)assert.ok(courseSources(l.id).length>0);const all=courseSources();assert.equal(new Set(all.map(s=>s.id)).size,all.length);for(const s of all){assert.match(s.pdf,/^https:\/\//);assert.ok(s.license&&s.policy);if(s.license.includes("NC"))assert.match(s.policy,/commercial/);}});
