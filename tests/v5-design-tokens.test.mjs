import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const css=readFileSync(new URL("../campus/product-shell.css",import.meta.url),"utf8");
const tokens=Object.fromEntries([...css.matchAll(/(--campus-[a-z-]+):\s*(#[0-9a-f]{6})\b/g)].map(m=>[m[1],m[2]]));
function luminance(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);}
test("V5 text tokens meet WCAG AA contrast in specified pairings",()=>{for(const [fg,bg] of [["ink","paper"],["muted","paper"],["ink","surface"],["muted","surface"],["accent","surface"],["accent","soft"],["surface","accent"],["night-ink","night"],["night-muted","night"],["night-muted","night-panel"],["night-accent","night"],["success","surface"],["warning","surface"],["danger","surface"]]){const a=tokens["--campus-"+fg],b=tokens["--campus-"+bg];assert.ok(a&&b,fg+"/"+bg);const l=[luminance(a),luminance(b)].sort((a,b)=>a-b);assert.ok((l[1]+.05)/(l[0]+.05)>=4.5,fg+"/"+bg);}});

test("dark identity primary action and secondary text meet AA",()=>{for(const [a,b] of [["#101214","#79a9ff"],["#bfc6d1","#191c20"],["#79a9ff","#292e35"],["#68d5a0","#191c20"]]){const l=[luminance(a),luminance(b)].sort((a,b)=>a-b);assert.ok((l[1]+.05)/(l[0]+.05)>=4.5);}});
