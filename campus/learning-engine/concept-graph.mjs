import {assess} from './learning-dna.mjs';
export function createGraph(definition){
 if(!definition||typeof definition!=='object'||Array.isArray(definition))throw new TypeError('Invalid graph');
 const entries=Object.entries(definition);if(entries.length>256)throw new RangeError('Graph too large');
 const nodes=new Map();
 for(const [id,deps] of entries){if(!/^[a-z][a-z0-9-]{0,63}$/.test(id)||!Array.isArray(deps)||deps.some(d=>typeof d!=='string'))throw new TypeError('Invalid node');nodes.set(id,[...new Set(deps)]);}
 const cache=new Map(),active=new Set();
 function visit(id){if(!nodes.has(id))throw new RangeError('Unknown concept: '+id);if(active.has(id))throw new Error('Cycle: '+id);if(cache.has(id))return cache.get(id);active.add(id);const ordered=new Set();for(const dep of nodes.get(id)){for(const p of visit(dep))ordered.add(p);ordered.add(dep);}active.delete(id);const result=[...ordered];cache.set(id,result);return result;}
 for(const id of nodes.keys())visit(id);return Object.freeze({prerequisites:id=>[...visit(id)]});
}
export const graph=createGraph({variable:[],'integer-type':[],assignment:['variable','integer-type'],comparison:['variable','integer-type'],condition:['comparison'],increment:['assignment'],'loop-variable-name':['variable'],'loop-boundary':['condition','increment'],'loop-choice':['loop-boundary'],'array-index':['integer-type','variable'],'array-traversal':['array-index','loop-boundary'],'string-traversal':['array-traversal'],'pointer-read':['variable'],'pointer-write':['pointer-read','assignment'],'struct-fields':['pointer-read','variable'],'function-call':['variable'],'stock-project':['array-traversal','function-call','loop-choice']});
export function recommend(target,events,g=graph){const candidates=[...g.prerequisites(target),target].map(concept=>({concept,...assess(events,concept)}));const prerequisite=candidates.slice(0,-1);const selected=prerequisite.find(c=>['concept-to-check','difficulty-observed'].includes(c.status))||candidates.at(-1);return {concept:selected.concept,action:selected.next,reason:selected.status};}
