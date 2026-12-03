import test from "node:test";
import assert from "node:assert/strict";
import {trainingLessons} from "../campus/fondations/training.mjs";
import {structChallenge} from "../campus/universal/quarantine/c/struct-exercise.mjs";
import {makeCases} from "../campus/fondations/curriculum.mjs";
import {activity} from "../campus/learning-engine/orchestrator.mjs";
import {readingFor} from "../campus/essentiel/course-map.mjs";
const byId=id=>trainingLessons.find(l=>l.id===id);
test("pointer mutation compares return value and observed memory separately",()=>{const l=byId("f32");const c=makeCases(l,l.starter)[0];assert.equal(c.expected,"7\n7");assert.match(c.source,/retour = ajouter\(q,3\);/);assert.match(c.source,/printf\("%d\\n", retour\);/);assert.match(c.source,/printf\("%d\\n", q\[0\]\);/);assert.equal(activity(l.id).concept,"pointer-write");});
test("swap verifies both positions and same-address aliasing",()=>{const l=byId("f33");assert.equal(l.tests[0].expected,"8\n3");assert.match(l.tests[2].setup,/echanger\(a,a\)/);assert.equal(l.tests[2].expected,"6");});
test("structure test fixture is global and declared before main, without changing original source",()=>{const l=structChallenge;const c=makeCases(l,l.starter)[0];assert.ok(c.source.startsWith(l.starter));assert.match(c.source,/struct Produit article;\nint main/);assert.match(c.source,/valeur\(&article\)/);assert.equal(c.expected,"15");assert.equal(activity(l.id),null);assert.equal(byId(l.id),undefined);assert.deepEqual(readingFor(l.id),[]);});

test("stock project checks return, both inventory cells and invalid operations",()=>{const l=byId("f35");assert.equal(activity(l.id).concept,"stock-project");assert.equal(l.tests.length,5);assert.equal(l.tests[2].expected,"0\n5\n9");assert.equal(l.tests[3].expected,"0\n5\n9");assert.equal(l.tests[4].expected,"0\n5\n9");assert.equal(l.tests[1].expected,"1\n5\n0");assert.ok(l.solution.indexOf("id >= n")<l.solution.indexOf("stock[id]"));});
