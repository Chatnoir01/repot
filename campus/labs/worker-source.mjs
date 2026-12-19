export const workerSource=`"use strict";
const PY="https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
const SQL="https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/";
self.onmessage=async({data})=>{
 let output="",truncated=false;
 const emit=(s)=>{s=String(s)+"\\n";const remaining=12000-output.length;if(s.length>remaining)truncated=true;output+=s.slice(0,Math.max(0,remaining));};
 try{
  if(typeof data.code!=="string"||data.code.length>(data.language==="python-tests"?256000:16000))throw Error("Code trop long");
  if(data.language==="python"||data.language==="python-tests"){
   importScripts(PY+"pyodide.js");
   const py=await loadPyodide({indexURL:PY,stdout:emit,stderr:emit,stdin:()=>null});
   if(data.language==="python-tests")await py.loadPackage("pytest");
   self.postMessage({kind:"running"});
   const value=await py.runPythonAsync(data.code);if(value&&typeof value.destroy==="function")value.destroy();
   self.postMessage({kind:"done",ok:true,output,truncated});
  }else if(data.language==="sql"){
   importScripts(SQL+"sql-wasm.js");
   const engine=await initSqlJs({locateFile:name=>SQL+name}),db=new engine.Database();
   self.postMessage({kind:"running"});
   const tables=[];
   try{
    db.run("CREATE TABLE stock (nom TEXT, quantite INTEGER); INSERT INTO stock VALUES ('Clavier',12),('Souris',3),('Ecran',0);");
    let statements=0,rows=0;
    for(const stmt of db.iterateStatements(data.code)){
     if(++statements>25)throw Error("Maximum 25 instructions SQL.");
     const columns=stmt.getColumnNames();const values=[];
     if(columns.length>40)throw Error("Maximum 40 colonnes.");
     while(stmt.step()){
      if(++rows>200)throw Error("Maximum 200 lignes de résultat.");
      values.push(stmt.get().map(v=>v instanceof Uint8Array?"[BLOB "+v.length+" octets]":typeof v==="string"?v.slice(0,500):v));
     }
     if(columns.length)tables.push({columns:columns.map(x=>x.slice(0,120)),values});
    }
   }finally{db.close();}
   self.postMessage({kind:"done",ok:true,output:"",tables});
  }else if(data.language==="javascript"){
   self.postMessage({kind:"running"});
   const format=value=>{
    if(typeof value==="string")return value;
    if(value===null)return "null";
    if(value===undefined)return "undefined";
    if(typeof value==="number"||typeof value==="boolean"||typeof value==="bigint")return String(value);
    try{return JSON.stringify(value);}catch{return String(value);}
   };
   const log=(...args)=>emit(args.map(format).join(" "));
   new Function("console",'"use strict";\\n'+data.code)({log,info:log,warn:log,error:log});
   self.postMessage({kind:"done",ok:true,output,truncated});
  }else throw Error("Langage non disponible");
 }catch(e){self.postMessage({kind:"done",ok:false,output,error:String(e?.message||e).slice(0,4000),truncated});}
};`;
