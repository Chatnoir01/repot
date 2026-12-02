import {courseSources} from "../campus/essentiel/course-sources.mjs";
import {mkdir,writeFile,rename,rm} from "node:fs/promises";
import {resolve,dirname,join} from "node:path";
import {createHash} from "node:crypto";
import {fileURLToPath} from "node:url";
const root=resolve(dirname(fileURLToPath(import.meta.url)),".."),out=resolve(root,"../devlab-course-cache"),max=40*1024*1024;
await mkdir(out,{recursive:true});const manifest=[];let failures=0;
for(const s of courseSources()){
 const target=join(out,s.id+".pdf"),temp=target+".part";
 try{const response=await fetch(s.pdf,{signal:AbortSignal.timeout(90000),redirect:"follow"});
 if(!response.ok||new URL(response.url).protocol!=="https:"||!response.body)throw Error("HTTP "+response.status);
 if(Number(response.headers.get("content-length")||0)>max)throw Error("PDF trop volumineux");
 const chunks=[];let total=0;for await(const chunk of response.body){total+=chunk.length;if(total>max)throw Error("PDF trop volumineux");chunks.push(chunk);}
 const bytes=Buffer.concat(chunks,total);if(bytes.subarray(0,5).toString()!=="%PDF-")throw Error("Réponse non PDF");
 await writeFile(temp,bytes);await rename(temp,target);manifest.push({id:s.id,file:s.id+".pdf",source:s.pdf,finalURL:response.url,bytes:total,sha256:createHash("sha256").update(bytes).digest("hex"),license:s.license,policy:s.policy});console.log("OK "+s.id+" "+total+" octets");
 }catch(error){failures++;await rm(temp,{force:true});console.error("ÉCHEC "+s.id+" : "+error.message);}
}
await writeFile(join(out,"manifest.json"),JSON.stringify({downloadedAt:new Date().toISOString(),items:manifest},null,2)+"\n");console.log("Références téléchargées : "+manifest.length+"/"+courseSources().length+" · "+out);if(failures)process.exitCode=1;