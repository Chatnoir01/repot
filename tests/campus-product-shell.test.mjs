import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
const paths=["campus/index.html","campus/essentiel/index.html","campus/universal/index.html","campus/labs/index.html","campus/fondations/index.html","campus/cours.html"];
const nav=["Apprendre","Pratiquer","Studio","Progression"],menu=["Cours guidés","Toutes les notions","Bibliothèque","Atelier Python, SQL, JavaScript","Fondations C","Projets"];
for(const file of paths) test("Campus shared product navigation: "+file,()=>{
 const html=readFileSync(file,"utf8");
 const header=html.match(/<header class="campus-product-header">[\s\S]*?<\/header>/)?.[0];
 assert.ok(header,"shared header is required");
 assert.match(header,/aria-label="Navigation du Campus"/);assert.match(header,/<summary>Explorer<\/summary>/);
 // Four spaces everywhere, in the same order; everything else stays one tap away in Explorer.
 const texts=html=>[...html.matchAll(/<a [^>]*>(?:<svg[\s\S]*?<\/svg>)?(?:<span>)?([^<]+)/g)].map(m=>m[1]);
 assert.deepEqual(texts(header.match(/<nav [\s\S]*?<\/nav>/)[0]),nav);assert.deepEqual(texts(header.match(/<div class="campus-explore-menu">[\s\S]*?<\/div>/)[0]),menu);
 const main=file==="campus/index.html",prefix=file.split("/").length>2?"../":"";
 assert.equal([...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].at(-1)[1],prefix+"ui.css","the shared system wins the cascade");
 assert.ok(html.includes('href="'+prefix+'product-shell.css"'));
 assert.ok(header.includes('href="'+(main?'#campus-home':prefix+'index.html#campus-home')+'"'));
 for(const match of header.matchAll(/href="([^"]+)"/g)){
  const [path,fragment]=match[1].split("#");
  const target=path?resolve(dirname(file),path):resolve(file);
  assert.ok(existsSync(target),"missing target: "+match[1]);
  if(fragment) assert.ok(readFileSync(target,"utf8").includes('id="'+fragment+'"'),"missing fragment: "+fragment);
 }
 assert.equal((header.match(/aria-current=/g)||[]).length,1);
});

test("main product links retain the active document and query parameters",()=>{
 const html=readFileSync("campus/index.html","utf8");const header=html.match(/<header class="campus-product-header">[\s\S]*?<\/header>/)[0];const current=new URL("https://example.test/campus/index.html?project=js-cart#studio");
 for(const hash of ["#campus-home","#studio","#project-library"]){assert.ok(header.includes('href="'+hash+'"'),hash);const next=new URL(hash,current);assert.equal(next.pathname,current.pathname);assert.equal(next.search,current.search);}
});
