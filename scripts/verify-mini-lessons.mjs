import {practiceList} from "../campus/labs/practice.mjs";
import {execFileSync} from "node:child_process";import assert from "node:assert/strict";
const sql="import sqlite3,json,sys\nc=sqlite3.connect(':memory:')\nc.execute('CREATE TABLE stock(nom TEXT, quantite INTEGER)')\nc.executemany('INSERT INTO stock VALUES (?,?)',[('Clavier',12),('Souris',3),('Ecran',0)])\nprint(json.dumps(c.execute(sys.argv[1]).fetchall()))";
const run=(args)=>execFileSync("python3",args,{encoding:"utf8",timeout:5000,maxBuffer:64000});
for(const r of practiceList()){const l=r.learning.lesson;if(r.language==="python")assert.equal(run(["-c",l.code]),l.expected,r.id);else assert.deepEqual(JSON.parse(run(["-c",sql,l.code])),l.expected,r.id);assert.notEqual(l.code,r.starter);assert.notEqual(l.code,r.learning.application.source);}
console.log("PASS "+practiceList().length+" independent teaching examples executed with Python/SQLite");
