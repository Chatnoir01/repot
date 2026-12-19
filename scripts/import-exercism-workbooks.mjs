import {createHash} from "node:crypto";
import {mkdir,readFile,readdir,writeFile} from "node:fs/promises";
import {join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {pinnedRecords} from "../campus/universal/exercism-workbench.mjs";

const sourceRoot=process.argv[2];
if(!sourceRoot)throw Error("Usage: node scripts/import-exercism-workbooks.mjs <directory of track checkouts>");
const root=fileURLToPath(new URL("../campus/universal/",import.meta.url));
const snapshot=JSON.parse(await readFile(join(root,"exercism-snapshot.json"),"utf8"));
const tracks=pinnedRecords(snapshot);
const destination=join(root,"workbooks");
const decoder=new TextDecoder("utf-8",{fatal:true});
const ignored=new Set([".docs",".meta"]);
const safePath=path=>path.split("/").every(segment=>segment&&segment!=="."&&segment!==".."&&!/[\\:\u0000-\u001f]/u.test(segment));

async function filesIn(directory,prefix=""){
 const paths=[];
 for(const entry of await readdir(directory,{withFileTypes:true})){
  if(ignored.has(entry.name))continue;
  const path=prefix+entry.name;
  if(!safePath(path))throw Error("Invalid file path "+path);
  if(entry.isDirectory())paths.push(...await filesIn(join(directory,entry.name),path+"/"));
  else if(entry.isFile())paths.push(path);
  else throw Error("Unexpected file type "+path);
 }
 return paths.sort();
}

function fileData(buffer){
 if(buffer.includes(0))return {base64:buffer.toString("base64")};
 try{return {text:decoder.decode(buffer)};}catch{return {base64:buffer.toString("base64")};}
}

await mkdir(destination,{recursive:true});
for(const track of snapshot.sources){
 const checkout=resolve(sourceRoot,track.track);
 const license=await readFile(join(checkout,"LICENSE"),"utf8");
 if(!license.includes("Permission is hereby granted"))throw Error("Missing MIT license for "+track.track);
 const pack={version:1,track:track.track,commit:track.commit,license,files:{},exercises:{}};
 const add=async filename=>{
  const data=await readFile(filename);
  const digest=createHash("sha256").update(data).digest("hex");
  pack.files[digest]??=fileData(data);
  return digest;
 };
 for(const record of tracks.get(track.track)){
  const folder=join(checkout,record.source.path);
  const metadata=JSON.parse(await readFile(join(folder,".meta","config.json"),"utf8"));
  const documents={};
  for(const name of (await readdir(join(folder,".docs"))).sort()){
   if(!name.endsWith(".md"))continue;
   documents[name]=await add(join(folder,".docs",name));
  }
  const starter=metadata.files.solution;
  const tests=metadata.files.test;
  const files={};
  for(const path of await filesIn(folder))files[path]=await add(join(folder,path));
  if(!Object.keys(documents).some(name=>name.startsWith("instructions."))||
      !starter.length||!tests.length||[...starter,...tests].some(path=>!Object.hasOwn(files,path))){
   throw Error("Incomplete exercise "+record.id);
  }
  const answers={};
  for(const path of metadata.files.example??[]){
   if(!safePath(path)||!path.startsWith(".meta/"))continue;
   try{answers[path.slice(6)]=await add(join(folder,path));}
   catch(error){if(error.code!=="ENOENT")throw error;}
  }
  pack.exercises[record.id]={documents,files,starter,tests,answers,authors:[...new Set([...(metadata.authors??[]),...(metadata.contributors??[])])]};
 }
 const json=JSON.stringify(pack)+"\n";
 await writeFile(join(destination,track.track+".json"),json);
 console.log(track.track,Object.keys(pack.exercises).length,Buffer.byteLength(json));
}
