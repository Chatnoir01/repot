import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const manifest=JSON.parse(readFileSync("release-manifest.json","utf8"));
for(const name of ["compiler","assembler"]){
 const path="academy-v4/"+name+".wasm",bytes=readFileSync(path);
 const entry=manifest.files.find(x=>x.path===path);
 assert.ok(entry,"Runtime not in release manifest: "+path);
 assert.equal(entry.sha256,createHash("sha256").update(bytes).digest("hex"));
 assert.equal(entry.bytes,bytes.length);
 await WebAssembly.compile(bytes);
}
console.log("PASS packaged C compiler and assembler: present, digests verified, WebAssembly modules compile");
