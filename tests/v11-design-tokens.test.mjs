import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const v11=readFileSync(new URL("../campus/design-v11.css",import.meta.url),"utf8");
const shell=readFileSync(new URL("../campus/product-shell.css",import.meta.url),"utf8");
const index=readFileSync(new URL("../campus/index.html",import.meta.url),"utf8");
const smoke=readFileSync(new URL("../scripts/design-smoke.mjs",import.meta.url),"utf8");

function luminance(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);}
function contrast(a,b){const l=[luminance(a),luminance(b)].sort((x,y)=>x-y);return (l[1]+.05)/(l[0]+.05);}

// The V11 token block must stay scoped: sub-pages (essentiel, fondations, labs,
// universal) load product-shell.css but not design-v11.css and must keep V5.
const scoped=v11.match(/body:has\(\.play-home\)\{[\s\S]*?\n\}/)?.[0];
test("V11 tokens are scoped under body:has(.play-home), not redefined at :root",()=>{
  assert.ok(scoped,"V11 token block not found");
  assert.ok(!/:root\s*\{[^}]*--campus-night-code/.test(v11),"V11 must not override V5 at :root");
  assert.ok(/--campus-paper:#f5f3ea/.test(scoped));
  assert.ok(/--campus-night-code:#0d1210/.test(scoped));
  assert.ok(/--campus-night-ink:#f1f5f1/.test(scoped));
  assert.ok(/--campus-accent:#1f5c41/.test(scoped));
  // V5 root values remain untouched for the sub-pages.
  assert.ok(/--campus-paper:#f5f6f8/.test(shell));
  assert.ok(/--campus-night-code:#101214/.test(shell));
});

test("only the shared ui.css comes after design-v11.css on campus/index.html",()=>{
  const sheets=[...index.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m=>m[1]);
  assert.ok(sheets.includes("design-v11.css"),"design-v11.css must be loaded");
  assert.deepEqual(sheets.slice(-2),["design-v11.css","ui.css"],"V11 wins over history, the shared system wins over V11");
  assert.ok(!/<link rel="stylesheet" href="fondations-entry\.css">/.test(index),"dead stylesheet must stay removed");
});

test("design-smoke expectations match the V11 token values (anti-drift)",()=>{
  const hexToRgb=h=>`rgb(${parseInt(h.slice(1,3),16)}, ${parseInt(h.slice(3,5),16)}, ${parseInt(h.slice(5,7),16)})`;
  const code=scoped.match(/--campus-night-code:(#[0-9a-f]{6})/)[1];
  // The terminal ink now comes from the shared system, loaded last.
  const ink=readFileSync(new URL("../campus/ui.css",import.meta.url),"utf8").match(/--n-nuit-encre:(#[0-9a-f]{6})/)[1];
  assert.ok(smoke.includes(`"${hexToRgb(code)}"`),`design-smoke must expect ${hexToRgb(code)}`);
  assert.ok(smoke.includes(`"${hexToRgb(ink)}"`),`design-smoke must expect ${hexToRgb(ink)}`);
});

test("V11 dark palette pairings meet WCAG AA contrast",()=>{
  const get=n=>scoped.match(new RegExp(`--campus-${n}:(#[0-9a-f]{6})`))?.[1];
  for(const [fg,bg] of [["night-ink","night-code"],["night-muted","night"],["night-accent","night"],["ink","paper"],["muted","paper"],["accent","soft"]]){
    const a=get(fg),b=get(bg);
    assert.ok(a&&b,fg+"/"+bg);
    assert.ok(contrast(a,b)>=4.5,`${fg}/${bg} = ${contrast(a,b).toFixed(2)}`);
  }
});

test("V11 self-hosted font files exist",()=>{
  for(const file of v11.matchAll(/url\("(fonts\/[^"]+\.woff2)"\)/g)){
    const path=new URL("../campus/"+file[1],import.meta.url);
    assert.ok(readFileSync(path).length>0,file[1]+" missing or empty");
  }
});
