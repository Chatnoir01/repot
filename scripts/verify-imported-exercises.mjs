import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,copyFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {resolve,dirname,join} from "node:path";
import {tmpdir} from "node:os";
import {spawnSync} from "node:child_process";
import assert from "node:assert/strict";
const root=resolve(import.meta.dirname,"..");
const prefix="campus/universal/quarantine/";
const manifest=JSON.parse(readFileSync(join(root,prefix,"manifest.json"),"utf8"));
const specs={
 python:{id:"python-practice-hello-world",files:["hello_world.py","hello_world_test.py"],starter:"hello_world.py",command:"python3",args:["-m","unittest","hello_world_test.py"],red:/AssertionError: 'Goodbye, Mars!' != 'Hello, World!'/},
 javascript:{id:"js-practice-hello-world",files:["hello-world.js","hello-world.spec.js"],starter:"hello-world.js",command:"node",args:["verify.mjs"],red:/AssertionError/},
 rust:{id:"rust-practice-hello-world",files:["src/lib.rs","Cargo.toml","tests/hello_world.rs"],starter:"src/lib.rs",command:"cargo",args:["test","--offline","--quiet"],red:/assertion .* failed/},
 go:{id:"go-practice-hello-world",files:["hello_world.go","hello_world_test.go"],starter:"hello_world.go",command:"go",args:["test","-count=1","."],red:/HelloWorld\(\) = "Goodbye, Mars!", want "Hello, World!"/}
};
const blob=bytes=>createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
function run(spec,cwd){const r=spawnSync(spec.command,spec.args,{cwd,encoding:"utf8",timeout:120000,maxBuffer:1024*1024,env:{...process.env,GOPROXY:"off",GOSUMDB:"off",GOTOOLCHAIN:"local",CARGO_NET_OFFLINE:"true",PYTHONDONTWRITEBYTECODE:"1"}});if(r.error)throw r.error;assert.equal(r.signal,null);return {status:r.status,output:r.stdout+"\n"+r.stderr};}
assert.equal(manifest.items.length,4,"New imports require explicit review before execution");
const temp=mkdtempSync(join(tmpdir(),"devlab-import-"));
try{
 for(const [track,spec] of Object.entries(specs)){
  const item=manifest.items.find(x=>x.id===spec.id);assert.ok(item);assert.equal(item.track,track);assert.equal(item.status,"quarantine");assert.equal(item.license,"MIT");
  assert.equal(item.noticePath,prefix+"EXERCISM-LICENSE.txt");assert.equal(blob(readFileSync(join(root,item.noticePath))),item.licenseBlob,"License integrity");
  assert.equal(item.files.length,spec.files.length);
  const dir=join(temp,track);mkdirSync(dir);
  for(const name of spec.files){
   const sourcePath="exercises/practice/hello-world/"+name,localPath=prefix+track+"/hello-world/"+name;
   const record=item.files.find(f=>f.sourcePath===sourcePath);assert.ok(record);assert.equal(record.localPath,localPath);
   const from=join(root,localPath),to=join(dir,name);assert.equal(blob(readFileSync(from)),record.blob,"Git blob integrity: "+localPath);mkdirSync(dirname(to),{recursive:true});copyFileSync(from,to);
  }
  if(track==="javascript"){
   // Equivalent native Node assertion; upstream Jest file stays intact.
   writeFileSync(join(dir,"package.json"),'{"type":"module","private":true}');
   writeFileSync(join(dir,"verify.mjs"),'import assert from "node:assert/strict";\nimport {hello} from "./hello-world.js";\nassert.equal(hello(),"Hello, World!");\n');
  }
  if(track==="go")writeFileSync(join(dir,"go.mod"),"module devlab-verification\n\ngo 1.24\n");
  const original=readFileSync(join(dir,spec.starter),"utf8");assert.equal(original.split("Goodbye, Mars!").length,2,"Reviewed starter expected");
  const red=run(spec,dir);assert.notEqual(red.status,0,track+" starter must fail");assert.match(red.output,spec.red,track+" failure must be the expected assertion");
  writeFileSync(join(dir,spec.starter),original.replace("Goodbye, Mars!","Hello, World!"));
  const green=run(spec,dir);assert.equal(green.status,0,track+" corrected solution: "+green.output);
  console.log("PASS "+track+" integrity + red assertion + green correction"+(track==="javascript"?" (Node equivalent, not Jest)":" (original test)"));
 }
}finally{rmSync(temp,{recursive:true,force:true});}
