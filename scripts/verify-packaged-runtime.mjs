import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const manifest=JSON.parse(readFileSync("release-manifest.json","utf8"));
for(const dir of ["academy","academy-v4"])for(const name of ["compiler","assembler"]){
 const path=dir+"/"+name+".wasm",bytes=readFileSync(path);
 const entry=manifest.files.find(x=>x.path===path);
 assert.ok(entry,"Runtime not in release manifest: "+path);
 assert.equal(entry.sha256,createHash("sha256").update(bytes).digest("hex"));
 assert.equal(entry.bytes,bytes.length);
 await WebAssembly.compile(bytes);
}
for(const entry of manifest.files){
 const bytes=readFileSync(entry.path);assert.equal(entry.bytes,bytes.length);assert.equal(entry.sha256,createHash("sha256").update(bytes).digest("hex"),entry.path);
}
console.log("PASS packaged C runtimes and all manifest file digests");
