// Existing project environments and separately tested experimental labs.
export function destinationFor(id){
 if(["python","sql"].includes(id))return {href:"../labs/index.html?lang="+id,label:"Essayer le laboratoire",experimental:true};
 if(["c","js","web"].includes(id))return {href:"../index.html?track="+id+"#studio",label:id==="web"?"Créer une page":"Pratiquer",experimental:false};
 return null;
}
export function filterReferences(records,{language="",query=""}={}){
 const q=String(query).trim().toLowerCase().slice(0,200);
 return records.filter(x=>x.status==="discovered"&&(!language||x.language===language)&&(!q||(x.title+" "+x.slug).toLowerCase().includes(q)));
}
export function upstreamURL(record){
 const s=record?.source;
 if(!s||!/^https:\/\/github\.com\/exercism\/[a-z0-9-]+$/.test(s.repository)||! /^[a-f0-9]{40}$/.test(s.commit)||!/^exercises\/(practice|concept)\/[a-z0-9][a-z0-9-]{0,99}$/.test(s.path))return null;
 return s.repository+"/tree/"+s.commit+"/"+s.path;
}
