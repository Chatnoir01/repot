import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
// Le compilateur n'est pas dans le dépôt : un contrôle qui compile avant son téléchargement échoue seulement en ligne.
test("checks that compile real C run after the compiler download",()=>{
 const yml=readFileSync(".github/workflows/browser-labs.yml","utf8"),telechargement=yml.indexOf("download-c-compiler");assert.ok(telechargement>0);
 for(const s of ["scripts/lecon-smoke.mjs","scripts/entrainement-smoke.mjs","scripts/projets-smoke.mjs","scripts/c-challenge-smoke.mjs"])assert.ok(yml.indexOf("run: node "+s)>telechargement,s);
});
