import {applicationList} from "../campus/learning-engine/universal-applications.mjs";import {mkdtempSync,writeFileSync,rmSync} from "node:fs";import {tmpdir} from "node:os";import {join} from "node:path";import {execFileSync} from "node:child_process";import assert from "node:assert/strict";
const dir=mkdtempSync(join(tmpdir(),"devlab-apps-"));const run=(exe,args)=>execFileSync(exe,args,{encoding:"utf8",timeout:5000,maxBuffer:64000});let executed=0,compiled=0;
try{for(const a of applicationList()){
 if(a.language==="c"){const src=join(dir,"demo.c"),out=join(dir,"demo");writeFileSync(src,a.source);run("gcc",["-std=c89","-pedantic-errors",src,"-o",out]);compiled++;const actual=run(out,[]);if(a.expected!==undefined)assert.equal(actual,a.expected,a.id);executed++;}
 else if(a.language==="python"){assert.equal(run("python3",["-c",a.source]),a.expected,a.id);executed++;}
 else if(a.language==="js"){assert.equal(run(process.execPath,["-e",a.source]),a.expected,a.id);executed++;}
 else if(a.language==="sql"){const py="import sqlite3,json,sys\nc=sqlite3.connect(':memory:')\nc.execute('CREATE TABLE stock(nom TEXT, quantite INTEGER)')\nc.executemany('INSERT INTO stock VALUES (?,?)',[('Clavier',12),('Souris',3),('Ecran',0)])\nprint(json.dumps(c.execute(sys.argv[1]).fetchall()))";assert.deepEqual(JSON.parse(run("python3",["-c",py,a.source])),a.expected,a.id);executed++;}
}assert.equal(compiled,22);assert.equal(executed,33);console.log("PASS 33 native executions, including 22 C89 builds; four HTML examples are manual references");}finally{rmSync(dir,{recursive:true,force:true});}
