import test from "node:test";import assert from "node:assert/strict";
import {PATHWAY_KEY,readPathState,savePathState,resetPathState,resolveRestore} from "../campus/play/pathway-state.mjs";
import {pathModel} from "../campus/play/pathway.mjs";
const memory=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};
test("resume state round-trips and rejects corrupt or foreign worlds",()=>{
 const s=memory();assert.equal(readPathState(s),null);
 assert.equal(savePathState(s,{world:"python",chapter:"basics",selected:"python-hello"}),true);
 assert.deepEqual(readPathState(s),{version:1,world:"python",chapter:"basics",selected:"python-hello"});
 s.setItem(PATHWAY_KEY,"{bad");assert.equal(readPathState(s),null);
 s.setItem(PATHWAY_KEY,JSON.stringify({version:1,world:"rust",chapter:"x",selected:"y"}));assert.equal(readPathState(s),null);
 s.setItem(PATHWAY_KEY,JSON.stringify({version:2,world:"js",chapter:"x",selected:"y"}));assert.equal(readPathState(s),null);
 assert.equal(savePathState(s,{world:"rust"}),false);
 assert.equal(resetPathState(s),true);assert.equal(readPathState(s),null);
});
test("throwing storage never breaks the parcours",()=>{
 const s={getItem(){throw new Error("blocked")},setItem(){throw new Error("quota")},removeItem(){throw new Error("blocked")}};
 assert.equal(readPathState(s),null);
 assert.equal(savePathState(s,{world:"js"}),false);
 assert.equal(resetPathState(s),false);
});
test("restore is clamped to the current model and never crosses worlds",()=>{
 const model=pathModel([],[],"web"),first=model.groups[0],item=first.items[0];
 assert.equal(resolveRestore(null,model),null);
 assert.equal(resolveRestore({world:"c",chapter:first.id,selected:item.id},model),null);
 assert.deepEqual(resolveRestore({world:"web",chapter:first.id,selected:item.id},model),{world:"web",chapter:first.id,selected:item.id});
 assert.deepEqual(resolveRestore({world:"web",chapter:"gone",selected:item.id},model),{world:"web",chapter:first.id,selected:null});
 assert.deepEqual(resolveRestore({world:"web",chapter:first.id,selected:"gone"},model),{world:"web",chapter:first.id,selected:null});
 assert.equal(resolveRestore({world:"web",chapter:first.id,selected:model.groups[1].items[0].id},model).selected,null);
});
