import {runLab} from "../labs/sandbox.mjs";
import {pythonTestProgram} from "./workbook-python.mjs";
import {language} from "./languages.mjs";
import {upstreamURL} from "./catalog-routing.mjs";
import {pinnedRecords,workbookHref,workbookData,mergeDraft} from "./exercism-workbench.mjs";
import {renderExerciseText} from "./workbook-text.mjs";
import {practiceList} from "../labs/practice.mjs";

const $=id=>document.getElementById(id);
const commands={
 python:"python -m pip install pytest\npython -m pytest",
 javascript:"corepack pnpm install\ncorepack pnpm test",
 rust:"cargo test -- --include-ignored",
 go:"go test ./...",
 csharp:"dotnet test",
 java:"./gradlew test    # Windows : .\\gradlew.bat test",
 cpp:"cmake -S . -B build\ncmake --build build\nctest --test-dir build --output-on-failure",
 typescript:"corepack yarn install\ncorepack yarn test",
 kotlin:"./gradlew test    # Windows : .\\gradlew.bat test",
 elixir:"mix test --include pending",
 bash:"bats ."
};

function node(tag,text){return Object.assign(document.createElement(tag),{textContent:text});}
async function json(url){
 const response=await fetch(url);
 if(!response.ok)throw Error("Fichier indisponible.");
 return response.json();
}

function showReading(workbook,base){
 const docs=workbook.documents;
 for(const name of ["introduction.md","instructions.md","instructions.append.md"]){
  if(docs[name]?.text)renderExerciseText($("instructions"),docs[name].text,base);
 }
 for(const name of ["hints.md","hints.append.md"]){
  if(!docs[name]?.text)continue;
  renderExerciseText($("help"),docs[name].text,base);
  $("help-panel").hidden=false;
 }
 for(const [path,file] of Object.entries(workbook.answers)){
  if(typeof file.text!=="string")continue;
  $("answers").append(node("h3",path),node("pre",file.text));
  $("answer-panel").hidden=false;
 }
}

function downloadWorkbook(record,workbook,draft){
 return import("./workbook-export.mjs").then(({createWorkbookZip})=>{
  const url=URL.createObjectURL(new Blob([createWorkbookZip(record,workbook,draft)],{type:"application/zip"}));
  const link=node("a","");
  link.href=url;
  link.download=record.id+".zip";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
 });
}

function setupEditor(record,workbook){
 const editor=$("editor"),picker=$("file"),key="campus.exercism.draft."+record.id;
 let draft;
 try{draft=JSON.parse(localStorage.getItem(key));}catch{draft=null;}
 draft=mergeDraft(workbook,draft);
 const paths=[...new Set([...workbook.starter,...workbook.tests,...Object.keys(workbook.files)])];
 for(const path of paths){
  const suffix=Object.hasOwn(draft,path)?"":workbook.tests.includes(path)?" · test":" · lecture seule";
  const option=node("option",path+suffix);
  option.value=path;
  picker.append(option);
 }
 function showFile(){
  const path=picker.value;
  editor.readOnly=!Object.hasOwn(draft,path);
  editor.value=draft[path]??workbook.files[path].text??"Fichier binaire inclus dans le ZIP.";
  $("reset").hidden=editor.readOnly;
 }
 function save(){
  try{
   localStorage.setItem(key,JSON.stringify(draft));
   $("draft").textContent="Brouillon enregistré sur cet appareil.";
  }catch{
   $("draft").textContent="Stockage local indisponible. Exporte le ZIP pour garder ton code.";
  }
 }
 picker.addEventListener("change",showFile);
 editor.addEventListener("input",()=>{if(!editor.readOnly){draft[picker.value]=editor.value;save();}});
 $("reset").addEventListener("click",()=>{
  draft[picker.value]=workbook.files[picker.value].text;
  showFile();
  save();
  editor.focus();
 });
 $("export").addEventListener("click",async()=>{
  $("export").disabled=true;
  try{await downloadWorkbook(record,workbook,draft);}
  catch{$("draft").textContent="Le ZIP n’a pas pu être créé. Réessaie.";}
  finally{$("export").disabled=false;}
 });
 showFile();
 return draft;
}

async function start(){
 const id=new URL(location.href).searchParams.get("exercise");
 if(!id)throw Error("Choisis un exercice dans la bibliothèque.");
 const snapshot=await json("./exercism-snapshot.json");
 const groups=pinnedRecords(snapshot);
 const record=snapshot.records.find(row=>row.id===id);
 if(!record)throw Error("Cet exercice est introuvable.");
 const track=record.source.repository.split("/").at(-1);
 const rows=groups.get(track),position=rows.indexOf(record);
 const workbook=workbookData(await json("./workbooks/"+track+".json"),record);
 $("title").textContent=record.title;
 $("track").textContent=(language(record.language)?.name??track)+" · "+(position+1)+" sur "+rows.length;
 $("library").href="./index.html?refLang="+encodeURIComponent(record.language)+"#external-collection";
 $("upstream").href=upstreamURL(record);
 $("track-help").href="https://exercism.org/docs/tracks/"+track;
 $("license").textContent=workbook.license;
 $("authors").textContent=workbook.authors.length?"Contributions Exercism · "+workbook.authors.join(", "):"Communauté Exercism";
 $("command").textContent=track==="ruby"?"ruby "+workbook.tests[0]:commands[track];
 $("mode").textContent="Les tests officiels se lancent dans le terminal avec le dossier exporté.";
 for(const [name,row] of [["previous",rows[position-1]],["next",rows[position+1]]]){
  if(!row)continue;
  $(name).textContent=name==="previous"?"← "+row.title:row.title+" →";
  $(name).href=workbookHref(row.id);
  $(name).hidden=false;
 }
 const guided=practiceList().find(e=>e.source&&upstreamURL(e)===upstreamURL(record));
 if(guided){
  $("guided").href="../index.html?lesson="+encodeURIComponent(guided.id)+"&mode=learn#play-arena";
  $("guided").hidden=false;
 }
 showReading(workbook,upstreamURL(record)+"/.docs/");
 const draft=setupEditor(record,workbook);
 if(track==="python"&&pythonTestProgram(workbook,draft))setupPythonTests(workbook,draft);
 document.title=record.title+" · Atelier Exercism · Campus DEV/LAB";
 $("status").hidden=true;
 $("workbook").hidden=false;
}

start().catch(error=>{$("status").textContent=error.message||"Impossible d’ouvrir cet exercice.";});
function setupPythonTests(workbook,draft){
 const run=$("run"),stop=$("stop"),output=$("result");
 let active;
 $("mode").textContent="Lance les tests Python officiels ici. Le premier lancement charge le moteur Python.";
 run.hidden=false;
 stop.addEventListener("click",()=>active?.abort());
 run.addEventListener("click",async()=>{
  run.disabled=true;
  stop.hidden=false;
  output.hidden=false;
  output.textContent="Chargement de Python et de pytest…";
  active=new AbortController();
  try{
   const result=await runLab($("runtime"),"python-tests",pythonTestProgram(workbook,draft),{
    signal:active.signal,onPhase:()=>{output.textContent="Tests en cours…";}
   });
   output.textContent=[result.ok?"Tests réussis.":"Tests non validés.",result.output||result.error].filter(Boolean).join("\n\n");
  }catch{
   output.textContent="Moteur indisponible. Tu peux lancer les tests avec le ZIP.";
  }finally{
   active=null;
   run.disabled=false;
   stop.hidden=true;
  }
 });
}
