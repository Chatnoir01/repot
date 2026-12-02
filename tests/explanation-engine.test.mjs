import test from 'node:test';
import assert from 'node:assert/strict';
import {explanationFor,isLearningFailure} from '../campus/learning-engine/explanation-engine.mjs';
for(const kind of ['compile-error','prediction','test'])test(kind+' rotates distinct methods',()=>{const first=explanationFor(kind);const all=Array.from({length:first.total},(_,i)=>explanationFor(kind,i));assert.equal(new Set(all.map(x=>x.id)).size,first.total);assert.deepEqual(explanationFor(kind,first.total),first);});
test('technical failure is not a learning error',()=>{assert.equal(isLearningFailure({kind:'technical-error',passed:false}),false);assert.equal(explanationFor('technical-error'),null);});
test('no fabricated error from success',()=>{assert.equal(isLearningFailure({kind:'test',passed:true}),false);assert.equal(explanationFor('test',-1),null);assert.equal(explanationFor('constructor'),null);});
