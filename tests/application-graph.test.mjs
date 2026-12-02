import test from 'node:test';
import assert from 'node:assert/strict';
import {applicationFor,applicationsForConcept} from '../campus/learning-engine/application-graph.mjs';
test('all 18 foundations have a standalone demonstration',()=>{for(let i=1;i<=18;i++){const e=applicationFor('f'+String(i).padStart(2,'0'));assert.ok(e?.title&&e.description&&e.source.includes('int main(void)'));}});
test('unknown lesson abstains',()=>assert.equal(applicationFor('unknown'),null));
test('concept lookup and defensive copies',()=>{const a=applicationsForConcept('condition');assert.equal(a.length,2);a[0].title='mutated';assert.notEqual(applicationFor(a[0].id).title,'mutated');});
