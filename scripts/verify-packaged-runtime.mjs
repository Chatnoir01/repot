import {resolve} from "node:path";import vm from "node:vm";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const manifest=JSON.parse(readFileSync("release-manifest.json","utf8"));
// Le compilateur livré doit compiler et exécuter un vrai programme, chargé comme le fait le worker de chaque page.
for(const dir of ["academy","academy-v4"]){
 const contexte=vm.createContext({WebAssembly,TextEncoder,TextDecoder,performance}),fichiers=[];
 contexte.self={addEventListener(){}};contexte.importScripts=(...l)=>{for(const f of l){const chemin=resolve(dir,f);fichiers.push(chemin);vm.runInContext(readFileSync(chemin,"utf8"),contexte,{filename:chemin});}};
 vm.runInContext(readFileSync(dir+"/compile-worker.js","utf8"),contexte);assert.equal(fichiers.length,4);
 const C=vm.runInContext("CampusC",contexte),r=await C.executer(C.compiler('#include <stdio.h>\nstruct P{int a;double b;};int main(void){struct P p={1,2.5};int t[2]={3,4},*q=t;printf("%d %.1f %d\\n",p.a,p.b,*(q+1));return 0;}'));
 assert.equal(r.stdout,"1 2.5 4\n",dir);
}
for(const path of ["campus/nox/nox-v35.glb","campus/nox/nox-v35.webp","campus/nox/viewer.bundle.mjs","campus/nox/viewer.bundle.mjs.LEGAL.txt","campus/labs/vendor-notices/node_modules__three/LICENSE"]){assert.ok(manifest.files.some(x=>x.path===path),"Missing Nox runtime asset: "+path);}
for(const entry of manifest.files){
 const bytes=readFileSync(entry.path);assert.equal(entry.bytes,bytes.length);assert.equal(entry.sha256,createHash("sha256").update(bytes).digest("hex"),entry.path);
}
console.log("PASS packaged C runtimes and all manifest file digests");
