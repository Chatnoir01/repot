import test from "node:test";import assert from "node:assert/strict";
import {directory} from "../campus/essentiel/directory.mjs";
import {courseChapters,readingFor} from "../campus/essentiel/course-map.mjs";
import {courseSources} from "../campus/essentiel/course-sources.mjs";
test("every registered activity has contextual reading in its own language",()=>{const refs=courseSources();for(const a of directory()){const r=readingFor(a.id);assert.ok(r.length,a.id);for(const c of r){assert.equal(c.language,a.language,a.id);assert.ok(refs.some(s=>s.id===c.source&&s.languages.includes(a.language)));assert.match(c.url,/^https:\/\//);assert.ok(c.license&&c.author&&c.focus);}}assert.deepEqual(readingFor("unknown"),[]);assert.deepEqual(readingFor("__proto__"),[]);});
test("chapter index is independent and noncommercial sources keep their notices",()=>{const c=courseChapters();assert.equal(c.length,new Set(c.map(x=>x.id)).size);c[0].title="changed";assert.notEqual(courseChapters()[0].title,"changed");assert.match(readingFor("js-first")[0].policy,/commercial/);assert.match(readingFor("f14")[0].focus,/C99/);});
