import test from "node:test";
import assert from "node:assert/strict";
import {learningModes,modeLabels} from "../campus/learning-engine/learning-modes.mjs";
import {pathModel} from "../campus/play/pathway.mjs";
test("capabilities reflect available activities",()=>{assert.deepEqual(learningModes(),["course","code-test"]);assert.deepEqual(learningModes({visual:true,prediction:true,manual:true}),["course","simulation","prediction","manual-project"]);for(const lang of ["c","python","js","sql","web"])for(const r of pathModel([],[],lang).groups.flatMap(g=>g.items)){assert.ok(r.learningModes.includes("course"));assert.ok(r.learningModes.every(m=>Object.hasOwn(modeLabels,m)));assert.equal(r.learningModes.includes("code-test"),r.mode==="test");}});
