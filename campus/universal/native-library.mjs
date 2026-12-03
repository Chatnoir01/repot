import {searchDirectory} from "../essentiel/directory.mjs";
export const PAGE_SIZE=12;
export const statuses=Object.freeze(["new","retry","passed","practised","previous"]);
export function filterNative(rows,stateFor,{language="",query="",status=""}={}){
 return searchDirectory(rows,language,query).map(row=>({...row,status:stateFor(row.id)})).filter(row=>!status||row.status===status);
}
export function nativePage(rows,limit=PAGE_SIZE){
 const count=Number.isSafeInteger(limit)&&limit>0?limit:PAGE_SIZE;
 return {rows:rows.slice(0,count),total:rows.length,hasMore:rows.length>count};
}
