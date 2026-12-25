import {execFileSync} from "node:child_process";
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,readdirSync,lstatSync,rmSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import {join,dirname,resolve} from "node:path";
import assert from "node:assert/strict";
const root=resolve(import.meta.dirname,".."),out=join(root,".release");
const publicDirs=new Set(["assets","campus","academy-v4","academy","atelier","projets","laboratoire","technologies","a-propos","journal","contact","confidentialite"]);
const rootFiles=new Set(["index.html","404.html","robots.txt","sitemap.xml","favicon.ico",".nojekyll","CNAME"]);
const extensions=/\.(?:html|css|m?js|json|wasm|wat|c|h|svg|png|jpe?g|webp|ico|woff2?|txt|xml|md|glb)$/i;
const tracked=execFileSync("git",["ls-files","-z"],{cwd:root,encoding:"utf8"}).split("\0").filter(Boolean);
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
const manifest=[];
function copy(relative,source=join(root,relative)){
 assert.ok(!relative.startsWith("/")&&!relative.split("/").includes(".."));
 assert.ok(lstatSync(source).isFile()&&!lstatSync(source).isSymbolicLink(),"regular file required: "+source);
 const target=join(out,relative);mkdirSync(dirname(target),{recursive:true});copyFileSync(source,target);
 const bytes=readFileSync(target);manifest.push({path:relative,bytes:bytes.length,sha256:createHash("sha256").update(bytes).digest("hex")});
}
for(const path of tracked){
 if(path.startsWith("campus/universal/quarantine/"))continue;
 const dir=path.split("/")[0];if(rootFiles.has(path)||(publicDirs.has(dir)&&extensions.test(path)))copy(path);
}
const compilerPins={"academy/compiler.wasm":"5852995d1cb03db58e473b4c16a1d7dd50748feca43b9d335ddcb0e166dbfc49","academy/assembler.wasm":"6fa4c8799d55f7af228050ba56a4a7cd9a5280f97f97622d17c709c9a231a1ef","academy-v4/compiler.wasm":"5852995d1cb03db58e473b4c16a1d7dd50748feca43b9d335ddcb0e166dbfc49","academy-v4/assembler.wasm":"6fa4c8799d55f7af228050ba56a4a7cd9a5280f97f97622d17c709c9a231a1ef"};
for(const [path,expected] of Object.entries(compilerPins)){
 assert.ok(existsSync(join(root,path)),"Missing verified C runtime: "+path);
 assert.equal(createHash("sha256").update(readFileSync(join(root,path))).digest("hex"),expected,"C runtime digest mismatch: "+path);
 if(!manifest.some(x=>x.path===path))copy(path);
}
const bundle="campus/labs/editor.bundle.mjs";
assert.ok(existsSync(join(root,bundle)),"Build the editor before packaging");if(!manifest.some(x=>x.path===bundle))copy(bundle);
if(existsSync(join(root,bundle+".LEGAL.txt")))copy(bundle+".LEGAL.txt");
const noxBundle="campus/nox/viewer.bundle.mjs";
assert.ok(existsSync(join(root,noxBundle)),"Build Nox viewer before packaging");if(!manifest.some(x=>x.path===noxBundle))copy(noxBundle);
if(existsSync(join(root,noxBundle+".LEGAL.txt")))copy(noxBundle+".LEGAL.txt");
const lock=JSON.parse(readFileSync(join(root,"editor-build/package-lock.json"),"utf8"));
const notices=[];
for(const [path,pkg] of Object.entries(lock.packages||{})){
 if(!path||pkg.dev===true)continue;
 assert.ok(path.startsWith("node_modules/")&&!path.split("/").includes(".."));
 const base=join(root,"editor-build",path);assert.ok(existsSync(base),"Missing runtime dependency: "+path);
 const files=readdirSync(base).filter(x=>/^(?:license|licence|copying|notice)(?:\.|$)/i.test(x)&&lstatSync(join(base,x)).isFile());
 assert.ok(files.length,"Missing license notice for "+path);
 for(const name of files){const dest="campus/labs/vendor-notices/"+path.replaceAll("/","__")+"/"+name;copy(dest,join(base,name));notices.push({package:path,version:pkg.version,notice:dest});}
}
const noticeIndex="campus/labs/vendor-notices/index.json";
const noticeBytes=Buffer.from(JSON.stringify(notices,null,2));writeFileSync(join(out,noticeIndex),noticeBytes);manifest.push({path:noticeIndex,bytes:noticeBytes.length,sha256:createHash("sha256").update(noticeBytes).digest("hex")});
for(const required of ["index.html","campus/index.html","campus/ui.css","campus/sauvegarde.mjs","campus/sauvegarde-ui.mjs","campus/play/notions.mjs","campus/play/revision.mjs","campus/lecon/autrement.mjs","campus/lecon/epreuves.mjs","campus/lecon/epreuve-ecran.mjs","campus/lecon/explications.mjs","campus/lecon/entrainement-web.mjs","campus/lecon/entrainement.mjs","campus/lecon/index.html","campus/lecon/jeu-etoiles.mjs","campus/lecon/lecon.css","campus/lecon/lecon.mjs","campus/lecon/lecons-donnees.mjs","campus/lecon/lecons-logique.mjs","campus/lecon/missions-code.mjs","academy-v4/pointer-guard.js","campus/lecon/lecons-memoire.mjs","campus/lecon/lecons-structures.mjs","campus/lecon/lecons-suite.mjs","campus/lecon/lecons.mjs","campus/lecon/missions-ecran.mjs","campus/learning-engine/cartes.mjs","campus/learning-engine/fiches-outils.mjs","campus/learning-engine/missions.mjs","campus/learning-engine/retour-missions.mjs","campus/lecon/moteurs.mjs","campus/lecon/outils.mjs","campus/lecon/projets.mjs","campus/labs/index.html","campus/universal/index.html","academy/index.html","academy-v4/index.html","atelier/index.html",bundle,noxBundle,"campus/nox/nox-v35.glb","campus/nox/nox-v35.webp","campus/labs/lucide-LICENSE.txt"])assert.ok(manifest.some(x=>x.path===required),"Missing public file: "+required);
assert.ok(!manifest.some(x=>x.path.startsWith("campus/universal/quarantine/")));
writeFileSync(join(out,"release-manifest.json"),JSON.stringify({version:1,files:manifest.sort((a,b)=>a.path.localeCompare(b.path))},null,2));
console.log("Prepared "+manifest.length+" public files and "+notices.length+" dependency notices (no deployment)");
