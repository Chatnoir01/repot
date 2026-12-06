import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
const paths=["campus/index.html","campus/essentiel/index.html","campus/universal/index.html","campus/labs/index.html","campus/fondations/index.html"];
const labels=["Accueil","Apprendre","Studio","Progression","Aventures","Cours","Bibliothèque","Atelier","Projets"];
for(const file of paths) test("Campus shared product navigation: "+file,()=>{
 const html=readFileSync(file,"utf8");
 const header=html.match(/<header class="campus-product-header">[\s\S]*?<\/header>/)?.[0];
 assert.ok(header,"shared header is required");
 assert.match(header,/aria-label="Navigation du Campus"/);assert.match(header,file==="campus/index.html"?/<summary>Ressources<\/summary>/:/<summary>Explorer<\/summary>/);
 for(const label of labels){const name=file==="campus/index.html"&&label==="Aventures"?"Pratiquer":label;assert.ok(header.includes(">"+name+"</a>")||header.includes(">"+name+"</span></a>"),name);}
 const prefix=file==="campus/index.html"?"":"../";
 assert.ok(html.includes('href="'+prefix+'product-shell.css"'));
 assert.ok(header.includes('href="'+(prefix?prefix+'index.html#campus-home':'#campus-home')+'"'));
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
