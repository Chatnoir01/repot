import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const configurations=[
 ["campus/index.html","dark","",["btn-run","btn-test","btn-stop"]],
 ["campus/fondations/index.html","light","../",["compile-run","validate-code","stop-code"]],
 ["campus/labs/index.html","light","../",["run",null,"stop"]]
];
for(const [file,theme,prefix,ids] of configurations)test("shared workspace contract: "+file,()=>{
 const html=readFileSync(file,"utf8");
 assert.ok(html.includes('data-campus-workspace="'+theme+'"'));
 assert.ok(html.includes('href="'+prefix+'workspace-system.css"'));
 for(const panel of ["editor","output",...(ids[1]?["verification"]:[])])assert.equal(html.split('data-workspace-panel="'+panel+'"').length,2);
 for(const [i,role] of ["run","check","stop"].entries()){
  if(ids[i])assert.ok(html.includes('id="'+ids[i]+'" data-workspace-action="'+role+'"'));
 }
});
test("workspace palette meets WCAG AA text contrast for run controls",()=>{
 const luminance=hex=>{const c=hex.match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
 const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const css=readFileSync("campus/workspace-system.css","utf8");
 const shell=readFileSync("campus/product-shell.css","utf8");
 const tokens=Object.fromEntries([...shell.matchAll(/(--campus-[a-z-]+):\s*(#[0-9a-f]{6})\b/g)].map(m=>[m[1],m[2]]));
 for(const theme of ['[data-campus-workspace]','[data-campus-workspace="dark"]']){
  const block=css.split(theme+"{")[1]?.split("}")[0];
  assert.ok(block,"missing theme "+theme);
  const vars=Object.fromEntries([...block.matchAll(/--cw-([a-z-]+):\s*([^;]+);/g)].map(m=>[m[1],m[2].trim()]));
  const color=v=>{const m=v?.match(/^var\((--campus-[a-z-]+),\s*(#[0-9a-f]{6})\)$/);const resolved=m?(tokens[m[1]]||m[2]):v;assert.match(resolved,/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i);return resolved.length===4?resolved.slice(1).split("").map(c=>c+c).join(""):resolved.slice(1);};
  for(const [bg,fg] of [["run","run-text"],["run-hover","run-text"],["secondary","secondary-text"],["stop","stop-text"]]){
   assert.ok(contrast(color(vars[bg]),color(vars[fg]))>=4.5,theme+" "+bg);
  }
 }
});
