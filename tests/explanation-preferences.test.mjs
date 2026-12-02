import test from 'node:test';import assert from 'node:assert/strict';import {cleanPreferences,ratePreference,chooseExplanation} from '../campus/learning-engine/explanation-preferences.mjs';
test('explicit helpful rating influences selection',()=>{let p=ratePreference({},'test','trace',true);assert.equal(chooseExplanation('test',p).id,'trace');});
test('unseen method takes priority over repetition',()=>{let p=ratePreference({},'test','trace',true);assert.notEqual(chooseExplanation('test',p,['trace']).id,'trace');});
test('negative feedback lowers preference',()=>{let p=ratePreference({},'test','evidence',false);assert.notEqual(chooseExplanation('test',p).id,'evidence');});
test('invalid data ignored',()=>{assert.deepEqual(cleanPreferences({'test:trace':{yes:-1,no:0},'unknown:foo':{yes:1,no:0}}),{});assert.equal(chooseExplanation('technical-error',{}),null);});
