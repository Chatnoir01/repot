import test from 'node:test';
import assert from 'node:assert/strict';
import {recommend} from '../campus/learning-engine/concept-graph.mjs';
import {nextIntervention} from '../campus/learning-engine/tutor.mjs';
test('unknown prerequisites do not block target assessment',()=>assert.equal(recommend('loop-boundary',[]).concept,'loop-boundary'));
test('observed prerequisite difficulty takes priority',()=>assert.equal(recommend('loop-boundary',[{concept:'condition',kind:'prediction',passed:false}]).concept,'condition'));
test('compiler failure yields syntax guidance',()=>assert.equal(nextIntervention('loop-boundary',[],{kind:'compile-error',stderr:'undeclared identifier'}).action,'check-declaration'));
