import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("Nox is the shared Campus identity and favicon on all five entry points",()=>{
 const svg=read("campus/nox/brand.svg");
 assert.match(svg,/<svg[^>]+viewBox="0 0 64 64"/);
 assert.doesNotMatch(svg,/<(?:script|image|foreignObject)\b|https?:\/\/(?!www\.w3\.org)/);
 for(const path of ["index.html","labs/index.html","universal/index.html","essentiel/index.html","fondations/index.html"]){
  const html=read("campus/"+path),prefix=path==="index.html"?"":"../";
  assert.ok(html.includes('rel="icon"')&&html.includes('href="'+prefix+'nox/brand.svg"'),path);
  assert.ok(html.includes('src="'+prefix+'nox/brand.svg"'),path);
  assert.doesNotMatch(html,/campus-product-mark[^>]*>&lt;\/&gt;/);
 }
});
test("Atelier metadata names every runnable language",()=>{
 const html=read("campus/labs/index.html");
 assert.match(html,/<title>Atelier Python, SQL et JavaScript · DEV\/LAB<\/title>/);
 assert.match(html,/<meta name="description" content="[^"]*Python[^"]*SQL[^"]*JavaScript[^"]*">/);
 for(const [id,label] of [["python","Python"],["sql","SQL"],["js","JavaScript"]])assert.match(html,new RegExp('id="'+id+'"[^>]*>'+label+'<'));
});
test("exercise choice states are shared across quiz, adventure, formative check",()=>{
 for(const path of ["app","adventure","course-ui"]){
  const js=read("campus/play/"+path+".mjs");
  assert.match(js,/from "\.\/exercise-choice\.mjs"/);
  assert.match(js,/paintChoice\(/);
 }
});
