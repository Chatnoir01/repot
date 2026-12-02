import {diagnose} from './error-dna.mjs';
import {graph,recommend} from './concept-graph.mjs';
export function nextIntervention(target,history,event){graph.prerequisites(target);if(!Array.isArray(history))throw new TypeError('Invalid history');if(event!=null){if(!['technical-error','compile-error'].includes(event.kind)&&event.concept!==target)throw new RangeError('Unrelated observation');const diagnostic=diagnose(event);if(diagnostic.strategy!=='none')return {concept:target,action:diagnostic.strategy,reason:diagnostic.family};}return recommend(target,event?[...history,event]:history);}
