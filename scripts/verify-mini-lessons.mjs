import {practiceList} from "../campus/labs/practice.mjs";
import {execFileSync} from "node:child_process";import assert from "node:assert/strict";
const sql="import sqlite3,json,sys\nc=sqlite3.connect(':memory:')\nc.execute('CREATE TABLE stock(nom TEXT, quantite INTEGER)')\nc.executemany('INSERT INTO stock VALUES (?,?)',[('Clavier',12),('Souris',3),('Ecran',0)])\nprint(json.dumps(c.execute(sys.argv[1]).fetchall()))";
const normalize=(text)=>text.replace(/\r\n/g,"\n");
const run=(bin,args)=>normalize(execFileSync(bin,args,{encoding:"utf8",timeout:5000,maxBuffer:64000}));
const counts={python:0,sql:0,js:0};
for(const r of practiceList()){const l=r.learning.lesson;
 if(r.language==="sql"){counts.sql++;assert.deepEqual(JSON.parse(run("python3",["-c",sql,l.code])),l.expected,r.id);}
 else if(r.language==="python"){counts.python++;assert.equal(run("python3",["-c",l.code]),l.expected,r.id);}
 else if(r.language==="js"){counts.js++;assert.equal(run(process.execPath,["-e",l.code]),l.expected,r.id);}
 else throw new Error("Langage non verifie : "+r.language+" ("+r.id+")");
 assert.notEqual(l.code,r.starter);assert.notEqual(l.code,r.learning.application.source);}
const summary=Object.entries(counts).map(([k,v])=>`${v} ${k}`).join(", ");
console.log("PASS "+practiceList().length+" independent teaching examples executed ("+summary+")");
