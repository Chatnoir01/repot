import {activityOrder,levels,prerequisitesFor} from "../learning-engine/activity-levels.mjs";
import {searchDirectory} from "../essentiel/directory.mjs";
export const PAGE_SIZE=12;
export const statuses=Object.freeze(["new","retry","passed","practised","previous"]);
export function filterNative(rows,stateFor,{language="",query="",status="",level="",skill="",mode=""}={}){
 return searchDirectory(rows,language,query).map(row=>({...row,status:stateFor(row.id)})).filter(row=>(!status||row.status===status)&&(!level||row.level===level)&&(!skill||row.skill===skill)&&(!mode||row.modes?.includes(mode)));
}
export function nativePage(rows,limit=PAGE_SIZE){
 const count=Number.isSafeInteger(limit)&&limit>0?limit:PAGE_SIZE;
 return {rows:rows.slice(0,count),total:rows.length,hasMore:rows.length>count};
}

// Discover all language entry points first; group the rest by editorial difficulty.
export function orderNative(rows){
 const rank=new Map(levels.map((l,i)=>[l.id,i]));
 return [...rows].sort((a,b)=>(rank.get(a.level)??99)-(rank.get(b.level)??99)||Number(Boolean(prerequisitesFor(a.id).length))-Number(Boolean(prerequisitesFor(b.id).length))||activityOrder(a,b));
}
