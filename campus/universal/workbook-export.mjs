import {zipSync,strToU8} from "./vendor/fflate-0.8.2.mjs";
import {upstreamURL} from "./catalog-routing.mjs";

export function createWorkbookZip(record,workbook,draft){
 const files=Object.create(null);
 const bytes=file=>typeof file.text==="string"
  ?strToU8(file.text):Uint8Array.from(atob(file.base64),character=>character.charCodeAt(0));
 for(const [path,file] of Object.entries(workbook.files)){
  const content=Object.hasOwn(draft,path)?strToU8(draft[path]):bytes(file);
  files[path]=path==="gradlew"?[content,{os:3,attrs:0x81ed0000}]:content;
 }
 for(const [name,file] of Object.entries(workbook.documents))files[".docs/"+name]=bytes(file);
 files["LICENSE"]=strToU8(workbook.license+(workbook.files.LICENSE?.text?"\n\n"+workbook.files.LICENSE.text:""));
 files["CAMPUS-SOURCE.txt"]=strToU8(record.title+"\n"+upstreamURL(record)+"\n"+workbook.authors.join(", ")+"\n");
 return zipSync(files,{level:1});
}
