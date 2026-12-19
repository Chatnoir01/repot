import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {noxEvents,noxMessage,predictionEvent,testEvent,motionAllowed} from "../campus/nox/model.mjs";
import {emitNox,lastNox} from "../campus/nox/events.mjs";
test("Nox never confuses prediction, assisted success, practice or code validation",()=>{
 assert.equal(predictionEvent(true,false),"quiz-correct");
 assert.equal(predictionEvent(true,true),"quiz-assisted");
 assert.equal(predictionEvent(false,true),"quiz-incorrect");
 assert.equal(testEvent("passed"),"code-passed");
 assert.equal(testEvent("failed"),"code-failed");
 for(const status of ["error","unknown","incomplete",undefined])assert.equal(testEvent(status),"code-unverified");
 assert.match(noxMessage("quiz-assisted").title,/avec aide/);
 assert.match(noxMessage("code-finished").body,/ne valide pas/);
 assert.doesNotMatch(noxMessage("code-unverified").title,/réussis/i);
 assert.deepEqual(noxMessage("__proto__"),noxMessage("mission"));
});
test("Nox scope and event values are independent and constrained",()=>{
 emitNox("mission","quiz-correct");emitNox("studio","code-running");
 assert.equal(lastNox("mission"),"quiz-correct");assert.equal(lastNox("studio"),"code-running");
 emitNox("studio","arbitrary");emitNox("unknown","quiz-correct");
 assert.equal(lastNox("studio"),"code-running");assert.equal(lastNox("unknown"),undefined);
});
test("3D animates only when enabled, visible, foreground, motion allowed and not running user code",()=>{
 const ok={enabled:true,visible:true,foreground:true,reducedMotion:false,busy:false};
 assert.equal(motionAllowed(ok),true);
 for(const k of ["enabled","visible","foreground"])assert.equal(motionAllowed({...ok,[k]:false}),false);
 for(const k of ["reducedMotion","busy"])assert.equal(motionAllowed({...ok,[k]:true}),false);
});
test("Nox production asset is self-contained GLB, retains 8 clips and reduces draw calls",()=>{
 const b=readFileSync("campus/nox/nox-v35.glb");assert.equal(b.toString("ascii",0,4),"glTF");assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.length);
 const g=JSON.parse(b.toString("utf8",20,20+b.readUInt32LE(12)));
 assert.equal(g.animations.length,8);
 const names=new Set(g.animations.map(a=>a.name));for(const event of noxEvents)assert.ok(names.has(noxMessage(event).clip),event);
 assert.equal(g.meshes.reduce((n,m)=>n+m.primitives.length,0),105);
 assert.equal(g.nodes.filter(n=>Number.isInteger(n.mesh)&&g.meshes[n.mesh].primitives.some(p=>p.targets?.length)).length,22);
 assert.ok(g.images.every(i=>!i.uri&&Number.isInteger(i.bufferView)));
 assert.ok(g.buffers.every(i=>!i.uri));
 assert.ok(b.length<5800000);
 const poster=readFileSync("campus/nox/nox-v35.webp");assert.equal(poster.toString("ascii",8,12),"WEBP");assert.ok(poster.length<30000);
});
test("Nox starts 3D without a manual button once visible and eligible",()=>{
 const h=readFileSync("campus/index.html","utf8"),js=readFileSync("campus/nox/companion.mjs","utf8");
 assert.match(h,/id="nox-companion"[^>]*data-mode="image"/);
 assert.doesNotMatch(h,/<(?:script|link)[^>]+(?:viewer\.bundle|nox-v35\.glb)/);
 assert.match(js,/await import\("\.\/viewer\.bundle\.mjs"\)/);
 assert.doesNotMatch(h,/id="nox-toggle"/);
 assert.match(js,/if\(allowed&&!enabled&&!failed\)enable3D\(\)/);
 assert.match(js,/entries\[0\]\.isIntersecting;syncMotion\(\)/);
});
