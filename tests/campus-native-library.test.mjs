import test from "node:test";
import assert from "node:assert/strict";
import {directory} from "../campus/essentiel/directory.mjs";
import {activities} from "../campus/learning-engine/orchestrator.mjs";
import {filterNative,nativePage,PAGE_SIZE} from "../campus/universal/native-library.mjs";
const rows=directory();
test("native library contains every canonical activity exactly once",()=>{
 const items=filterNative(rows,()=> "new");
 assert.deepEqual(new Set(items.map(x=>x.id)),new Set(activities().map(x=>x.id)));
 assert.equal(items.length,new Set(items.map(x=>x.id)).size);
 assert.equal(new Set(items.map(x=>x.language)).size,5);
 assert.ok(items.every(x=>typeof x.href==="string"&&x.href.startsWith("../")));
});
test("native filters combine language, query and observed state",()=>{
 const items=[{id:"a",language:"c",title:"Boucles répétées"},{id:"b",language:"js",title:"Boucles répétées"},{id:"c",language:"c",title:"Boucles répétées"}];
 const result=filterNative(items,id=>id==="c"?"passed":"retry",{language:"c",query:"BOUCLES repetees",status:"retry"});
 assert.deepEqual(result.map(x=>x.id),["a"]);
});
test("native pagination preserves total and never adds synthetic rows",()=>{
 const first=nativePage(rows),all=nativePage(rows,rows.length);
 assert.equal(first.rows.length,Math.min(PAGE_SIZE,rows.length));
 assert.equal(first.total,rows.length);
 assert.equal(first.hasMore,rows.length>PAGE_SIZE);
 assert.equal(all.hasMore,false);
 assert.equal(nativePage([]).total,0);
});
