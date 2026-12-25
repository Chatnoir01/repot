import test from "node:test";import assert from "node:assert/strict";import {readFileSync,readdirSync} from "node:fs";
test("the C engine is in the repository, and every publication compares it to GCC first",()=>{
 const dir=".github/workflows/",tous=readdirSync(dir).map(f=>[f,readFileSync(dir+f,"utf8")]);
 for(const [f,yml] of tous)assert.doesNotMatch(yml,/compiler\.wasm|download-c-compiler/,f);
 for(const [f,suite] of [["pages.yml","actions/deploy-pages"],["browser-labs.yml","scripts/package-public-site.mjs"],["academy-c-checks.yml","scripts/verify-actual-c-compiler.mjs"]]){const yml=tous.find(x=>x[0]===f)[1],i=yml.indexOf("run: node scripts/compare-gcc.mjs\n");assert.ok(i>0&&i<yml.lastIndexOf(suite),f);assert.doesNotMatch(yml,/--si-present/);}
});
