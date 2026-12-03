import {trainingLessons} from "../campus/fondations/training.mjs";
import {structChallenge} from "../campus/universal/quarantine/c/struct-exercise.mjs";
import {makeCases,lessons} from "../campus/fondations/curriculum.mjs";
import {activity} from "../campus/learning-engine/orchestrator.mjs";
import {application,activityHref} from "../campus/learning-engine/universal-applications.mjs";
import {readingFor} from "../campus/essentiel/course-map.mjs";
import {execFileSync} from "node:child_process";
import {mkdtempSync,writeFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";import {join} from "node:path";import assert from "node:assert/strict";
const dir=mkdtempSync(join(tmpdir(),"devlab-training-")),src=join(dir,"test.c"),exe=join(dir,"test");
const run=code=>{writeFileSync(src,code);execFileSync("gcc",["-std=c89","-pedantic-errors",src,"-o",exe],{timeout:5000});return execFileSync(exe,[],{encoding:"utf8",timeout:2000,maxBuffer:64000}).trim();};
let red=0,green=0;
try{assert.equal(lessons.length,18);assert.equal(new Set([...lessons,...trainingLessons].map(l=>l.id)).size,lessons.length+trainingLessons.length);for(const l of trainingLessons){assert.equal(activity(l.id).concept,l.learningConcept||activity(l.parent).concept);assert.ok(readingFor(l.id).length);assert.ok(activityHref(l.id).includes("lesson="+l.id));assert.equal(application(l.id).source,l.application.source);const initial=makeCases(l,l.starter),fixed=makeCases(l,l.solution);const initialResults=initial.map(c=>run(c.source));assert.ok(initialResults.some((value,i)=>value!==initial[i].expected),l.id+" starter must fail");red++;for(const c of fixed){assert.equal(run(c.source),c.expected,l.id+" "+c.name);green++;}}console.log("PASS "+red+" red starters and "+green+" green C89 challenge cases");assert.equal(activity(structChallenge.id),null);const draft=makeCases(structChallenge,structChallenge.starter);assert.ok(draft.map(c=>run(c.source)).some((v,i)=>v!==draft[i].expected));for(const c of makeCases(structChallenge,structChallenge.solution))assert.equal(run(c.source),c.expected);assert.equal(run(structChallenge.application.source),structChallenge.application.expected.trim());console.log("PASS quarantined struct: native-only red/green, excluded from browser registry");}finally{rmSync(dir,{recursive:true,force:true});}
