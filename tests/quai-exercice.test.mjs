import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
test("exercise feedback and its action share one dock in every exercise engine",()=>{
 assert.match(readFileSync("campus/index.html","utf8"),/<div class="quai-exercice"><p class="play-feedback" id="play-feedback"[\s\S]*?id="play-check"/);
 for(const f of ["campus/play/adventure.mjs","campus/play/learning-flow.mjs"])assert.match(readFileSync(f,"utf8"),/quai-exercice/,f);
});
