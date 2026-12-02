import {readFile,writeFile,rename} from "node:fs/promises";
import {discoverTrack} from "../campus/universal/exercism-discovery.mjs";
const destination=new URL("../campus/universal/exercism-snapshot.json",import.meta.url);
const existing=JSON.parse(await readFile(destination,"utf8"));
const result={version:1,sources:[],records:[]};
for(const {track,languageId,commit} of existing.sources){
 if(typeof track!=="string"||!/^[a-z0-9][a-z0-9-]{0,99}$/.test(track)||typeof commit!=="string"||! /^[a-f0-9]{40}$/.test(commit))throw Error("Invalid source pin");
 const response=await fetch("https://raw.githubusercontent.com/exercism/"+track+"/"+commit+"/config.json",{redirect:"error",signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw Error(track+": HTTP "+response.status);
 const reader=response.body.getReader(),chunks=[];let total=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>2*1024*1024)throw Error("Config exceeds size limit");chunks.push(value);}}finally{await reader.cancel();}
 const config=JSON.parse(Buffer.concat(chunks).toString("utf8"));
 const {records,excluded}=discoverTrack(config,{track,languageId,commit});
 result.sources.push({track,languageId,commit,discovered:records.length,excluded:excluded.length,excludedReasons:excluded.reduce((a,x)=>(a[x.reason]=(a[x.reason]||0)+1,a),{})});
 result.records.push(...records);
}
if(new Set(result.records.map(x=>x.id)).size!==result.records.length)throw Error("Duplicate exercise IDs");
const output=JSON.stringify(result);
if(process.argv.includes("--write")){const temporary=new URL(destination.href+".tmp");await writeFile(temporary,output,{flag:"wx"});await rename(temporary,destination);}else if(output!==JSON.stringify(existing)){throw Error("Snapshot differs from pinned sources");}
console.log("Verified "+result.records.length+" references across "+result.sources.length+" tracks");
