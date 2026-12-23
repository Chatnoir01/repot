import test from "node:test";import assert from "node:assert/strict";import {existsSync,readFileSync} from "node:fs";
const {exigences,etats}=JSON.parse(readFileSync("campus/exigences.json","utf8"));
test("no requirement of the mission disappears from the register",()=>assert.deepEqual(exigences.map(e=>e.id),Array.from({length:43},(_,i)=>i+1)));
test("every claim points to real files, and every gap is stated",()=>{
 for(const e of exigences){
  assert.ok(Object.hasOwn(etats,e.etat),"état inconnu : "+e.id);for(const f of e.preuves)assert.ok(existsSync(f),e.id+" cite un fichier absent : "+f);
  if(e.etat==="tenu")assert.ok(e.preuves.length&&!e.reste,"tenu sans preuve, ou avec un reste : "+e.id);
  if(["partiel","a-faire"].includes(e.etat))assert.ok(e.reste,"manque non dit : "+e.id);
  if(e.etat==="partiel")assert.ok(e.preuves.length,"partiel sans preuve : "+e.id);
 }
});
