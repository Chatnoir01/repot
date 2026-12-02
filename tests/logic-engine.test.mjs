import test from 'node:test';
import assert from 'node:assert/strict';
import {compareBehavior,explainBehavior} from '../campus/learning-engine/logic-engine.mjs';
test('equivalent output',()=>assert.equal(compareBehavior('0\n1','0\r\n1\n').status,'match'));
test('extra iteration',()=>{const r=compareBehavior('0\n1','0\n1\n2');assert.equal(r.kind,'extra-output');assert.equal(r.line,3);assert.equal(r.cause,null);});
test('missing output',()=>assert.equal(compareBehavior('0\n1','0').kind,'missing-output'));
test('wrong value',()=>assert.equal(compareBehavior('3','4').kind,'different-output'));
test('no unsupported diagnosis',()=>assert.match(explainBehavior(compareBehavior('3','4')),/reste à confirmer/));

test('empty actual',()=>assert.equal(compareBehavior('x','').kind,'missing-output'));
test('empty expected',()=>assert.equal(compareBehavior('','x').kind,'extra-output'));
test('strict whitespace',()=>assert.equal(compareBehavior('x',' x',{strict:true}).kind,'different-output'));
test('default normalization',()=>assert.equal(compareBehavior('x',' x').status,'match'));
