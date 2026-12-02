import {language} from "./languages.mjs";
const slugPattern=/^[a-z0-9][a-z0-9-]{0,99}$/;
const uuidPattern=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
export function discoverTrack(config,{track,languageId,commit}){
 if(!slugPattern.test(track)||!language(languageId)||!/^([a-f0-9]{40})$/.test(commit))throw new Error("Invalid source identity");
 if(!config?.exercises||!Array.isArray(config.exercises.practice)||!Array.isArray(config.exercises.concept))throw new Error("Invalid track configuration");
 const seen=new Set(),records=[],excluded=[];
 for(const kind of ["practice","concept"]){
  if(config.exercises[kind].length>10000)throw new Error("Too many entries");
  for(const x of config.exercises[kind]){
   if(!x||typeof x.slug!=="string"||!slugPattern.test(x.slug)||typeof x.uuid!=="string"||!uuidPattern.test(x.uuid)||typeof x.name!=="string"||!x.name.trim()||x.name.length>200){excluded.push({kind,reason:"invalid-metadata"});continue;}
   if(x.status!=null&&x.status!=="active"){excluded.push({kind,slug:x.slug,reason:"non-active-status"});continue;}
   const id=languageId+"-"+kind+"-"+x.slug;
   if(seen.has(id)){excluded.push({kind,slug:x.slug,reason:"duplicate"});continue;}seen.add(id);
   records.push({id,language:languageId,kind,slug:x.slug,title:x.name,uuid:x.uuid,status:"discovered",source:{repository:"https://github.com/exercism/"+track,commit,path:"exercises/"+kind+"/"+x.slug},difficulty:Number.isInteger(x.difficulty)&&x.difficulty>=1&&x.difficulty<=10?x.difficulty:null});
  }
 }
 return {records,excluded};
}
