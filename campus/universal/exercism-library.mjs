import {workbookHref} from "./exercism-workbench.mjs";
import {language} from "./languages.mjs";
import {upstreamURL} from "./catalog-routing.mjs";

export const REFERENCE_PAGE_SIZE=20;
const normalize=value=>value.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[-_]+/g," ");

export function indexReferences(records,localBySource){
 const counts=new Map();
 return records.flatMap(record=>{
  const href=upstreamURL(record);
  if(!record||typeof record.title!=="string"||typeof record.slug!=="string"||record.status!=="discovered"||!href||!language(record.language))return [];
  const number=(counts.get(record.language)||0)+1;
  counts.set(record.language,number);
  return [{...record,number,href,localId:localBySource.get(href)||null,search:normalize(record.title+" "+record.slug)}];
 });
}

export function referenceGroups(index,{language="",query="",kind="",access=""}={}){
 const words=normalize(query).trim().split(/\s+/).filter(Boolean);
 const result=new Map();
 for(const item of index){
  if(language&&item.language!==language||kind&&item.kind!==kind)continue;
  if(access==="local"&&!item.localId||access==="external"&&item.localId)continue;
  if(words.some(word=>!item.search.includes(word)))continue;
  if(!result.has(item.language))result.set(item.language,[]);
  result.get(item.language).push(item);
 }
 return result;
}

export function referenceActions(record){
 if(!record?.id&&!record?.localId)return [];
 const workbook=record.id?[{label:"Ouvrir l’atelier",href:workbookHref(record.id)}]:[];
 if(!record.localId)return workbook;
 const id=encodeURIComponent(record.localId);
 return [
  {label:"Apprendre avec Campus",href:"../index.html?lesson="+id+"&mode=learn#play-arena"},
  {label:"Pratiquer ici",href:"../labs/index.html?exercise="+id},
  ...workbook
 ];
}

const filterParams={language:"refLang",query:"refQuery",kind:"refKind",access:"refAccess"};

export function referenceFiltersFromURL(url){
 return Object.fromEntries(Object.entries(filterParams).map(([field,key])=>[field,url.searchParams.get(key)?.slice(0,200)||""]));
}

export function referenceFilterURL(url,filters){
 const next=new URL(url);
 for(const [field,key] of Object.entries(filterParams)){
  const value=filters[field]?.trim();
  if(value)next.searchParams.set(key,value);
  else next.searchParams.delete(key);
 }
 next.hash="external-collection";
 return next;
}
