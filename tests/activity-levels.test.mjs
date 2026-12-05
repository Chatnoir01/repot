import test from "node:test";
import assert from "node:assert/strict";
import {directory} from "../campus/essentiel/directory.mjs";
import {activityLevel,classifiedIds} from "../campus/learning-engine/activity-levels.mjs";
test("all canonical activities have an explicit editorial level",()=>{const rows=directory();assert.equal(rows.length,57);assert.deepEqual(new Set(rows.map(r=>r.id)),new Set(classifiedIds()));for(const r of rows){assert.ok(r.level>=1&&r.level<=4);assert.equal(r.level,activityLevel(r.id).level);}assert.equal(activityLevel("unknown"),null);assert.ok(activityLevel("f31").level>activityLevel("f03").level);});
