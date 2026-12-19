import {upstreamURL} from "./catalog-routing.mjs";

export function pinnedRecords(snapshot){
 if(snapshot?.version!==1||!Array.isArray(snapshot.records)||!Array.isArray(snapshot.sources))throw Error("Catalogue invalide.");
 const groups=new Map(snapshot.sources.map(({track})=>[track,[]]));
 const seen=new Set();
 for(const record of snapshot.records){
  const href=upstreamURL(record);
  const track=record.source?.repository.split("/").at(-1);
  if(!href||!groups.has(track)||seen.has(record.id))throw Error("Exercice invalide.");
  groups.get(track).push(record);
  seen.add(record.id);
 }
 return groups;
}

export function workbookHref(id){
 return "./workbook.html?exercise="+encodeURIComponent(id);
}

export function workbookData(pack,record){
 const template=pack?.exercises?.[record.id];
 if(pack?.version!==1||pack.commit!==record.source.commit||pack.track!==record.source.repository.split("/").at(-1)||!template)throw Error("Fiche indisponible.");
 const contents=keys=>Object.fromEntries(Object.entries(keys).map(([name,key])=>{
  const file=pack.files[key];
  if(!file)throw Error("Fichier indisponible.");
  return [name,file];
 }));
 return {...template,license:pack.license,documents:contents(template.documents),files:contents(template.files),answers:contents(template.answers)};
}

export function mergeDraft(workbook,draft){
 return Object.fromEntries(workbook.starter.filter(path=>typeof workbook.files[path].text==="string").map(path=>[
  path,typeof draft?.[path]==="string"?draft[path]:workbook.files[path].text
 ]));
}
