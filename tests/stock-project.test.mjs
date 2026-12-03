import test from "node:test";import assert from "node:assert/strict";
import {stockProject,projectProgress,projectStage} from "../campus/fondations/stock-project.mjs";
import {trainingLessons} from "../campus/fondations/training.mjs";
import {makeCases} from "../campus/fondations/curriculum.mjs";
import {directory} from "../campus/essentiel/directory.mjs";
test("project stages exist exactly once and progress ignores unrelated and duplicate completions",()=>{assert.equal(stockProject.stages.length,4);for(const id of stockProject.stages){assert.equal(trainingLessons.filter(l=>l.id===id).length,1);assert.equal(directory().filter(r=>r.id===id&&r.group===stockProject.title).length,1);}assert.deepEqual(projectProgress(["f01","f35","f35","f37"]),{total:4,passed:2});assert.equal(projectStage("f01"),null);});
test("receive and transfer refuse without changing either cell",()=>{for(const id of ["f36","f37"]){const l=trainingLessons.find(x=>x.id===id);assert.equal(l.tests.length,5);assert.equal(l.tests[2].expected,id==="f36"?"0\n98\n9":"0\n5\n98");assert.ok(l.solution.indexOf("100 - stock[")<l.solution.lastIndexOf(" = stock["));}});
test("journal checks intermediate states and uses explicitly provided references",()=>{const l=trainingLessons.find(x=>x.id==="f38"),cases=makeCases(l,l.solution);assert.match(l.mission,/pas tes solutions sauvegardées/);assert.equal(cases[0].expected,"1\n8\n9\n1\n6\n9\n15\n6");assert.equal(cases[1].expected,"0\n5\n9\n1\n5\n11\n1\n5\n10\n15\n5");assert.equal((cases[1].source.match(/r = mouvement\(/g)||[]).length,3);});
